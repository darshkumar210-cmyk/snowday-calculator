import type { Forecast } from "./types";

const FORECAST_ENDPOINT = "https://api.open-meteo.com/v1/forecast";

export const FORECAST_CACHE_SECONDS = 900;

function numberArray(
  value: unknown,
  field: string,
  minLength: number,
): number[] {
  if (!Array.isArray(value) || value.length < minLength) {
    throw new Error(`Forecast data is missing "${field}".`);
  }
  return value.map((item) =>
    typeof item === "number" && Number.isFinite(item) ? item : 0,
  );
}

function stringArray(
  value: unknown,
  field: string,
  minLength: number,
): string[] {
  if (
    !Array.isArray(value) ||
    value.length < minLength ||
    value.some((item) => typeof item !== "string")
  ) {
    throw new Error(`Forecast data is missing "${field}".`);
  }
  return value as string[];
}

function finiteNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export async function fetchForecast(
  latitude: number,
  longitude: number,
): Promise<Forecast> {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error("Invalid coordinates.");
  }

  const params = new URLSearchParams({
    latitude: latitude.toFixed(4),
    longitude: longitude.toFixed(4),
    hourly: [
      "temperature_2m",
      "apparent_temperature",
      "precipitation_probability",
      "precipitation",
      "snowfall",
      "wind_gusts_10m",
    ].join(","),
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "snowfall_sum",
      "precipitation_sum",
      "precipitation_probability_max",
      "wind_gusts_10m_max",
    ].join(","),
    timezone: "auto",
    forecast_days: "8",
    past_days: "1",
    temperature_unit: "celsius",
    wind_speed_unit: "kmh",
    precipitation_unit: "mm",
  });

  const url = `${FORECAST_ENDPOINT}?${params.toString()}`;
  const request = () =>
    fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(9000),
      next: { revalidate: FORECAST_CACHE_SECONDS },
    });

  let response = await request();
  // Open-Meteo can briefly rate-limit bursts; one short retry keeps the
  // calculator reliable without hiding real outages.
  if (response.status === 429 || response.status >= 500) {
    await new Promise<void>((resolve) => setTimeout(resolve, 600));
    response = await request();
  }

  if (!response.ok) {
    let reason = "";
    try {
      const payload = (await response.json()) as { reason?: string };
      reason = payload.reason ? `: ${payload.reason}` : "";
    } catch {
      reason = "";
    }
    throw new Error(`Open-Meteo request failed (${response.status})${reason}`);
  }

  const data = (await response.json()) as {
    latitude?: unknown;
    longitude?: unknown;
    timezone?: unknown;
    timezone_abbreviation?: unknown;
    utc_offset_seconds?: unknown;
    elevation?: unknown;
    hourly?: Record<string, unknown>;
    daily?: Record<string, unknown>;
  };

  const hourly = data.hourly ?? {};
  const daily = data.daily ?? {};
  const hourCount = Math.max(192, 24 * 8);
  const dayCount = 8;

  const hourlyTime = stringArray(hourly.time, "hourly.time", hourCount);
  const dailyTime = stringArray(daily.time, "daily.time", dayCount);
  const utcOffsetSeconds = finiteNumber(data.utc_offset_seconds);

  const today = new Date(Date.now() + utcOffsetSeconds * 1000)
    .toISOString()
    .slice(0, 10);

  return {
    latitude: finiteNumber(data.latitude, latitude),
    longitude: finiteNumber(data.longitude, longitude),
    timezone:
      typeof data.timezone === "string" ? data.timezone : "auto",
    timezoneAbbreviation:
      typeof data.timezone_abbreviation === "string"
        ? data.timezone_abbreviation
        : "local",
    utcOffsetSeconds,
    elevation: finiteNumber(data.elevation),
    fetchedAt: new Date().toISOString(),
    today,
    hourly: {
      time: hourlyTime,
      temperature: numberArray(
        hourly.temperature_2m,
        "hourly.temperature_2m",
        hourCount,
      ),
      apparentTemperature: numberArray(
        hourly.apparent_temperature,
        "hourly.apparent_temperature",
        hourCount,
      ),
      precipitationProbability: numberArray(
        hourly.precipitation_probability,
        "hourly.precipitation_probability",
        hourCount,
      ),
      precipitation: numberArray(
        hourly.precipitation,
        "hourly.precipitation",
        hourCount,
      ),
      snowfall: numberArray(hourly.snowfall, "hourly.snowfall", hourCount),
      windGusts: numberArray(
        hourly.wind_gusts_10m,
        "hourly.wind_gusts_10m",
        hourCount,
      ),
    },
    daily: {
      time: dailyTime,
      weatherCode: numberArray(
        daily.weather_code,
        "daily.weather_code",
        dayCount,
      ),
      temperatureMax: numberArray(
        daily.temperature_2m_max,
        "daily.temperature_2m_max",
        dayCount,
      ),
      temperatureMin: numberArray(
        daily.temperature_2m_min,
        "daily.temperature_2m_min",
        dayCount,
      ),
      snowfallSum: numberArray(
        daily.snowfall_sum,
        "daily.snowfall_sum",
        dayCount,
      ),
      precipitationSum: numberArray(
        daily.precipitation_sum,
        "daily.precipitation_sum",
        dayCount,
      ),
      precipitationProbabilityMax: numberArray(
        daily.precipitation_probability_max,
        "daily.precipitation_probability_max",
        dayCount,
      ),
      windGustsMax: numberArray(
        daily.wind_gusts_10m_max,
        "daily.wind_gusts_10m_max",
        dayCount,
      ),
    },
  };
}
