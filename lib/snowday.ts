import { formatSnow, formatTemp, formatWind } from "./format";
import type {
  ConfidenceLevel,
  DailyPrediction,
  FactorTone,
  Forecast,
  SchoolProfile,
  ScoreFactor,
  UnitSystem,
  VerdictTone,
} from "./types";

/**
 * Snow-day probability model, v1.0.
 *
 * The score is built in log-odds space so each signal can be inspected and
 * explained. Every factor below adds to (or subtracts from) the final logit.
 */
export const MODEL_BASE_LOGIT = -4.4;
export const SNOW_CURVE_A = 2.24;
export const SNOW_CURVE_B = 1.2;
export const MAX_SELECTABLE_DAYS = 7;

const SETTING_LOGIT = { urban: -0.55, suburban: 0, rural: 0.55 } as const;
const TYPE_LOGIT = { public: 0, private: 0.2, boarding: -0.35 } as const;
const SETTING_LABEL = {
  urban: "Urban",
  suburban: "Suburban",
  rural: "Rural",
} as const;
const TYPE_LABEL = {
  public: "Public",
  private: "Private",
  boarding: "Boarding",
} as const;

type Range = [from: number, to: number];

function clampRange(length: number, start: number, endExclusive: number): Range {
  const from = Math.max(0, Math.min(length, start));
  const to = Math.max(from, Math.min(length, endExclusive));
  return [from, to];
}

function sumRange(values: number[], start: number, endExclusive: number): number {
  const [from, to] = clampRange(values.length, start, endExclusive);
  let total = 0;
  for (let i = from; i < to; i += 1) total += values[i] ?? 0;
  return total;
}

function maxRange(values: number[], start: number, endExclusive: number): number {
  const [from, to] = clampRange(values.length, start, endExclusive);
  if (from >= to) return 0;
  let max = -Infinity;
  for (let i = from; i < to; i += 1) {
    const value = values[i] ?? 0;
    if (value > max) max = value;
  }
  return max;
}

function minRange(values: number[], start: number, endExclusive: number): number {
  const [from, to] = clampRange(values.length, start, endExclusive);
  if (from >= to) return 0;
  let min = Infinity;
  for (let i = from; i < to; i += 1) {
    const value = values[i] ?? 0;
    if (value < min) min = value;
  }
  return min;
}

/** Snow that falls near or below freezing sticks; wet snow at 2°C+ does not. */
export function snowEfficiency(minTempC: number): number {
  if (minTempC <= -8) return 1.06;
  if (minTempC <= -3) return 1;
  if (minTempC <= -0.5) return 0.93;
  if (minTempC <= 1) return 0.82;
  if (minTempC <= 2.5) return 0.62;
  return 0.35;
}

export function windLogit(gustKmh: number): number {
  if (gustKmh >= 90) return 1.25;
  if (gustKmh >= 75) return 0.9;
  if (gustKmh >= 60) return 0.6;
  if (gustKmh >= 45) return 0.25;
  return 0;
}

export function coldLogit(feelsLikeC: number): number {
  if (feelsLikeC <= -40) return 1;
  if (feelsLikeC <= -32) return 0.75;
  if (feelsLikeC <= -25) return 0.5;
  if (feelsLikeC <= -18) return 0.3;
  return 0;
}

function verdictFor(probability: number): {
  verdict: string;
  tone: VerdictTone;
} {
  if (probability >= 85) {
    return { verdict: "Snow day very likely", tone: "high" };
  }
  if (probability >= 60) {
    return { verdict: "Snow day likely", tone: "high" };
  }
  if (probability >= 40) {
    return { verdict: "Snow day possible", tone: "medium" };
  }
  if (probability >= 20) {
    return { verdict: "Snow day unlikely", tone: "low" };
  }
  return { verdict: "Snow day very unlikely", tone: "low" };
}

function factorTone(impact: number): FactorTone {
  if (impact >= 0.1) return "positive";
  if (impact <= -0.1) return "negative";
  return "neutral";
}

function confidenceFor(leadDays: number): {
  level: ConfidenceLevel;
  detail: string;
} {
  if (leadDays <= 1) {
    return {
      level: "High",
      detail:
        leadDays === 0
          ? "High confidence: today's forecast is short-range and well locked in."
          : "High confidence: inside 48 hours, timing and totals are usually dependable.",
    };
  }
  if (leadDays <= 3) {
    return {
      level: "Medium",
      detail: `Medium confidence: ${leadDays} days out, timing and totals can still shift.`,
    };
  }
  return {
    level: "Low",
    detail: `Low confidence: ${leadDays} days out, so treat this as a trend and check back.`,
  };
}

function describeSnowFactor(input: {
  snowTotalCm: number;
  overnightSnowCm: number;
  morningSnowCm: number;
  lateSnowCm: number;
  efficiency: number;
  units: UnitSystem;
}): string {
  const {
    snowTotalCm,
    overnightSnowCm,
    morningSnowCm,
    lateSnowCm,
    efficiency,
    units,
  } = input;

  if (snowTotalCm < 0.15) {
    return "No accumulating snow is forecast from the evening before through the afternoon.";
  }

  if (overnightSnowCm + morningSnowCm < 0.15 && lateSnowCm >= 0.15) {
    return `Snow holds off until the afternoon (${formatSnow(lateSnowCm, units)}), when it matters far less.`;
  }

  const parts: string[] = [];
  if (overnightSnowCm >= 0.05) {
    parts.push(`${formatSnow(overnightSnowCm, units)} overnight`);
  }
  if (morningSnowCm >= 0.05) {
    parts.push(`${formatSnow(morningSnowCm, units)} during the morning`);
  }

  if (parts.length === 0) {
    const when =
      lateSnowCm >= 0.05 ? "mainly in the afternoon" : "in light bursts";
    return `Light snow (${formatSnow(snowTotalCm, units)}) is forecast ${when}, which rarely changes the school-day call.`;
  }

  let text = `${parts.join(" and ")}.`;
  if (efficiency >= 1.04) text += " Powder-dry snow piles up fast.";
  else if (efficiency <= 0.85) text += " Mild surface temperatures cut its impact.";
  if (morningSnowCm >= 2.5 && efficiency >= 0.8) {
    text += " It lands right in the commute.";
  }
  return text;
}

function buildSummary(input: {
  probability: number;
  snowTotalCm: number;
  overnightSnowCm: number;
  morningSnowCm: number;
  lateSnowCm: number;
  snowImpact: number;
  windImpact: number;
  windGustKmh: number;
  coldImpact: number;
  iceImpact: number;
  feelsLikeC: number;
  profileImpact: number;
  units: UnitSystem;
}): string {
  const {
    probability,
    snowTotalCm,
    overnightSnowCm,
    morningSnowCm,
    lateSnowCm,
    snowImpact,
    windImpact,
    windGustKmh,
    coldImpact,
    iceImpact,
    feelsLikeC,
    profileImpact,
    units,
  } = input;

  const opener =
    probability >= 85
      ? "A snow day is very likely."
      : probability >= 60
        ? "A snow day is likely."
        : probability >= 40
          ? "This one is on the bubble."
          : probability >= 20
            ? "A snow day looks unlikely."
            : "Plan on school being open.";

  const drivers: { weight: number; text: string }[] = [];

  if (snowTotalCm >= 0.25) {
    let line = `${formatSnow(snowTotalCm, units)} of snow is forecast for the impact window`;
    if (morningSnowCm >= 0.5) {
      line += `, including ${formatSnow(morningSnowCm, units)} during the morning commute`;
    }
    line += ".";
    if (probability < 40) {
      const wakingSnow = overnightSnowCm + morningSnowCm;
      if (wakingSnow < 0.2 && lateSnowCm > 0) {
        line +=
          " It arrives mainly in the afternoon, when it has less effect on the school-day call.";
      } else if (snowImpact < 2.4) {
        line += " That is usually light enough for road crews to handle.";
      } else {
        line +=
          " Even so, the timing and totals may not be enough to disrupt the school day.";
      }
    }
    drivers.push({ weight: snowImpact + 0.15, text: line });
  }

  if (windImpact >= 0.25) {
    drivers.push({
      weight: windImpact,
      text: `${formatWind(windGustKmh, units)} gusts could make bus routes and travel hazardous.`,
    });
  }

  if (coldImpact >= 0.3) {
    if (iceImpact > 0) {
      drivers.push({
        weight: coldImpact,
        text: `Ice is the wild card: mixed precipitation and near-freezing air could slick the roads, with feels-like lows near ${formatTemp(feelsLikeC, units)}.`,
      });
    } else {
      drivers.push({
        weight: coldImpact,
        text: `Feels-like temperatures near ${formatTemp(feelsLikeC, units)} at sunrise are cold enough to matter on their own.`,
      });
    }
  }

  if (drivers.length > 0) {
    drivers.sort((a, b) => b.weight - a.weight);
    let tail = "";
    if (
      probability >= 35 &&
      probability <= 65 &&
      Math.abs(profileImpact) >= 0.5
    ) {
      tail =
        profileImpact > 0
          ? " Your school profile pushes the odds a little higher."
          : " Your school profile pulls the odds a little lower.";
    }
    return `${opener} ${drivers[0].text}${tail}`;
  }

  if (Math.abs(profileImpact) >= 0.5) {
    const direction =
      profileImpact > 0
        ? "pushes the odds up a little"
        : "pulls the odds down a little";
    return `${opener} Your school profile ${direction}, but the forecast itself is quiet.`;
  }

  return `${opener} No meaningful snow, wind, or cold risk shows up in the forecast.`;
}

function predictDay(
  forecast: Forecast,
  dayIndex: number,
  leadDays: number,
  profile: SchoolProfile,
  units: UnitSystem,
): DailyPrediction {
  const hourly = forecast.hourly;
  const daily = forecast.daily;
  const date = daily.time[dayIndex];
  const locatedStart = hourly.time.indexOf(`${date}T00:00`);
  const base = locatedStart >= 0 ? locatedStart : dayIndex * 24;

  const prevEveningSnowCm = sumRange(hourly.snowfall, base - 6, base);
  const nightSnowCm = sumRange(hourly.snowfall, base, base + 6);
  const morningSnowCm = sumRange(hourly.snowfall, base + 6, base + 12);
  const lateSnowCm = sumRange(hourly.snowfall, base + 12, base + 16);

  const overnightSnowCm = prevEveningSnowCm + nightSnowCm;
  const snowTotalCm = overnightSnowCm + morningSnowCm + lateSnowCm;

  // Evening snow gets a 0.9 weight, overnight and morning snow 1.0,
  // and afternoon snow only 0.3 because the school-day call is usually made.
  const weightedSnow =
    0.9 * prevEveningSnowCm +
    nightSnowCm +
    morningSnowCm +
    0.3 * lateSnowCm;

  const minTempC = minRange(hourly.temperature, base + 4, base + 11);
  const minApparentC = minRange(
    hourly.apparentTemperature,
    base + 4,
    base + 11,
  );
  const maxGustKmh = maxRange(hourly.windGusts, base + 5, base + 16);
  const precipChance = Math.min(
    100,
    Math.max(0, Math.round(maxRange(hourly.precipitationProbability, base - 6, base + 16))),
  );

  const precipTotalMm = sumRange(hourly.precipitation, base - 6, base + 16);
  const liquidMm = Math.max(0, precipTotalMm - snowTotalCm * 0.9);

  const efficiency = snowEfficiency(minTempC);
  const effectiveSnow = weightedSnow * efficiency;

  let timingBonus = 0;
  if (efficiency >= 0.8) {
    if (morningSnowCm >= 2.5) timingBonus = 0.35;
    else if (morningSnowCm >= 1) timingBonus = 0.15;
  } else if (efficiency >= 0.6 && morningSnowCm >= 2.5) {
    timingBonus = 0.15;
  }

  const snowImpact =
    effectiveSnow > 0.02
      ? SNOW_CURVE_A * Math.log(1 + effectiveSnow / SNOW_CURVE_B) + timingBonus
      : 0;

  const windImpact = windLogit(maxGustKmh);
  const coldOnlyImpact = coldLogit(minApparentC);

  const iceRisk =
    liquidMm >= 0.6 &&
    minApparentC <= 0.5 &&
    (precipChance >= 30 || liquidMm >= 1.5);
  const iceImpact = iceRisk ? 0.55 : 0;
  const coldImpact = coldOnlyImpact + iceImpact;

  const profileImpact =
    SETTING_LOGIT[profile.setting] + TYPE_LOGIT[profile.schoolType];

  const logit =
    MODEL_BASE_LOGIT + snowImpact + windImpact + coldImpact + profileImpact;
  const rawProbability = 100 / (1 + Math.exp(-logit));
  const probability = Math.min(99, Math.max(1, Math.round(rawProbability)));

  const { verdict, tone } = verdictFor(probability);
  const { level: confidence, detail: confidenceDetail } =
    confidenceFor(leadDays);

  const snowDetail = describeSnowFactor({
    snowTotalCm,
    overnightSnowCm,
    morningSnowCm,
    lateSnowCm,
    efficiency,
    units,
  });

  const windDetail =
    windImpact > 0
      ? `${formatWind(maxGustKmh, units)} gusts during the commute ${
          snowTotalCm >= 0.25
            ? "add blowing-snow risk."
            : "could make bus travel difficult."
        }`
      : `${formatWind(maxGustKmh, units)} peak gusts are below the trouble zone.`;

  let coldDetail: string;
  if (iceImpact > 0 && coldOnlyImpact > 0) {
    coldDetail = `An icy mix is possible, with feels-like lows near ${formatTemp(minApparentC, units)}.`;
  } else if (iceImpact > 0) {
    coldDetail = `Near-freezing precipitation could ice the roads. Feels-like low: ${formatTemp(minApparentC, units)}.`;
  } else if (coldOnlyImpact > 0) {
    coldDetail = `Feels-like temperatures near ${formatTemp(minApparentC, units)} at sunrise can matter on their own.`;
  } else {
    coldDetail = `Feels-like low near ${formatTemp(minApparentC, units)}. Not cold enough to change the call on its own.`;
  }

  let profileDetail: string;
  if (profileImpact > 0.05) {
    profileDetail = `${SETTING_LABEL[profile.setting]} setting, ${TYPE_LABEL[profile.schoolType].toLowerCase()} school: local habits push the odds higher.`;
  } else if (profileImpact < -0.05) {
    profileDetail = `${SETTING_LABEL[profile.setting]} setting, ${TYPE_LABEL[profile.schoolType].toLowerCase()} school: local habits pull the odds lower.`;
  } else {
    profileDetail =
      "Suburban public schools set the baseline for this model.";
  }

  const factors: ScoreFactor[] = [
    {
      key: "snow",
      label: "Snow timing",
      impact: snowImpact,
      detail: snowDetail,
      tone: factorTone(snowImpact),
    },
    {
      key: "wind",
      label: "Wind & gusts",
      impact: windImpact,
      detail: windDetail,
      tone: factorTone(windImpact),
    },
    {
      key: "cold",
      label: "Cold & ice",
      impact: coldImpact,
      detail: coldDetail,
      tone: factorTone(coldImpact),
    },
    {
      key: "profile",
      label: "School profile",
      impact: profileImpact,
      detail: profileDetail,
      tone: factorTone(profileImpact),
    },
  ];

  const summary = buildSummary({
    probability,
    snowTotalCm,
    overnightSnowCm,
    morningSnowCm,
    lateSnowCm,
    snowImpact,
    windImpact,
    windGustKmh: maxGustKmh,
    coldImpact,
    iceImpact,
    feelsLikeC: minApparentC,
    profileImpact,
    units,
  });

  return {
    date,
    leadDays,
    probability,
    verdict,
    tone,
    summary,
    confidence,
    confidenceDetail,
    snowTotalCm,
    overnightSnowCm,
    morningSnowCm,
    lateSnowCm,
    minTempC,
    minApparentC,
    maxGustKmh,
    morningGustKmh: maxGustKmh,
    precipChance,
    weatherCode: daily.weatherCode[dayIndex] ?? 0,
    factors,
  };
}

export function predictAllDays(
  forecast: Forecast,
  profile: SchoolProfile,
  units: UnitSystem,
): DailyPrediction[] {
  const dailyCount = forecast.daily.time.length;
  let startIndex = forecast.daily.time.findIndex(
    (date) => date >= forecast.today,
  );
  if (startIndex < 0) {
    startIndex = Math.min(1, Math.max(0, dailyCount - 1));
  }

  const endIndex = Math.min(dailyCount, startIndex + MAX_SELECTABLE_DAYS);
  const predictions: DailyPrediction[] = [];
  for (let dayIndex = startIndex; dayIndex < endIndex; dayIndex += 1) {
    predictions.push(
      predictDay(
        forecast,
        dayIndex,
        dayIndex - startIndex,
        profile,
        units,
      ),
    );
  }
  return predictions;
}

/** Lead with today when it is a real contender; otherwise lead with tomorrow. */
export function pickDefaultLead(predictions: DailyPrediction[]): number {
  if (predictions.length === 0) return 0;
  const today = predictions.find((item) => item.leadDays === 0);
  if (today && today.probability >= 40) return 0;
  const tomorrow = predictions.find((item) => item.leadDays === 1);
  return tomorrow ? tomorrow.leadDays : predictions[0].leadDays;
}
