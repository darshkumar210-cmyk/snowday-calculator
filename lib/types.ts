export type UnitSystem = "imperial" | "metric";

export type SchoolSetting = "urban" | "suburban" | "rural";
export type SchoolType = "public" | "private" | "boarding";

export type SchoolProfile = {
  setting: SchoolSetting;
  schoolType: SchoolType;
};

export type Place = {
  id: string;
  name: string;
  admin1?: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  postcode?: string;
  label: string;
};

export type Forecast = {
  latitude: number;
  longitude: number;
  timezone: string;
  timezoneAbbreviation: string;
  utcOffsetSeconds: number;
  elevation: number;
  fetchedAt: string;
  today: string;
  hourly: {
    time: string[];
    temperature: number[];
    apparentTemperature: number[];
    precipitationProbability: number[];
    precipitation: number[];
    snowfall: number[];
    windGusts: number[];
  };
  daily: {
    time: string[];
    weatherCode: number[];
    temperatureMax: number[];
    temperatureMin: number[];
    snowfallSum: number[];
    precipitationSum: number[];
    precipitationProbabilityMax: number[];
    windGustsMax: number[];
  };
};

export type FactorKey = "snow" | "wind" | "cold" | "profile";
export type FactorTone = "positive" | "negative" | "neutral";

export type ScoreFactor = {
  key: FactorKey;
  label: string;
  impact: number;
  detail: string;
  tone: FactorTone;
};

export type VerdictTone = "high" | "medium" | "low";
export type ConfidenceLevel = "High" | "Medium" | "Low";

export type DailyPrediction = {
  date: string;
  leadDays: number;
  probability: number;
  verdict: string;
  tone: VerdictTone;
  summary: string;
  confidence: ConfidenceLevel;
  confidenceDetail: string;
  snowTotalCm: number;
  overnightSnowCm: number;
  morningSnowCm: number;
  lateSnowCm: number;
  minTempC: number;
  minApparentC: number;
  maxGustKmh: number;
  morningGustKmh: number;
  precipChance: number;
  weatherCode: number;
  factors: ScoreFactor[];
};
