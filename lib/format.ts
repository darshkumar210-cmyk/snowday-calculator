import type { UnitSystem } from "./types";

export function parseISODate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

function dateFormatter(options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" });
}

export function formatWeekdayShort(date: string): string {
  return dateFormatter({ weekday: "short" }).format(parseISODate(date));
}

export function formatWeekdayLong(date: string): string {
  return dateFormatter({ weekday: "long" }).format(parseISODate(date));
}

export function formatMonthDay(date: string): string {
  return dateFormatter({ month: "short", day: "numeric" }).format(
    parseISODate(date),
  );
}

export function formatDateLong(date: string): string {
  return dateFormatter({
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(parseISODate(date));
}

export function formatChipDay(date: string, leadDays: number): string {
  if (leadDays === 0) return "Today";
  return formatWeekdayShort(date);
}

export function formatOutlookLabel(date: string, leadDays: number): string {
  if (leadDays === 0) return "Today's outlook";
  if (leadDays === 1) return "Tomorrow's outlook";
  return `${formatWeekdayLong(date)}'s outlook`;
}

export function formatFetchedTime(
  fetchedAt: string,
  utcOffsetSeconds: number,
): string {
  const shifted = new Date(
    new Date(fetchedAt).getTime() + utcOffsetSeconds * 1000,
  );
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(shifted);
}

function normalizeZero(value: number): number {
  return Object.is(value, -0) ? 0 : value;
}

export function formatSnow(cm: number, units: UnitSystem): string {
  if (!Number.isFinite(cm) || cm < 0.05) {
    return units === "imperial" ? "0 in" : "0 cm";
  }
  if (units === "imperial") {
    const inches = cm / 2.54;
    if (inches < 0.1) return "<0.1 in";
    return `${inches.toFixed(1)} in`;
  }
  if (cm < 0.1) return "<0.1 cm";
  return `${cm.toFixed(1)} cm`;
}

export function formatTemp(celsius: number, units: UnitSystem): string {
  const value =
    units === "imperial" ? (celsius * 9) / 5 + 32 : celsius;
  return `${normalizeZero(Math.round(value))}°${units === "imperial" ? "F" : "C"}`;
}

export function formatWind(kmh: number, units: UnitSystem): string {
  const value = units === "imperial" ? kmh * 0.621371 : kmh;
  return `${normalizeZero(Math.round(value))} ${units === "imperial" ? "mph" : "km/h"}`;
}

export type WeatherKind =
  | "clear"
  | "partly"
  | "cloudy"
  | "fog"
  | "rain"
  | "snow"
  | "thunder";

export function weatherForCode(code: number): {
  label: string;
  kind: WeatherKind;
} {
  if (code === 0) return { label: "Clear sky", kind: "clear" };
  if (code === 1 || code === 2) return { label: "Partly cloudy", kind: "partly" };
  if (code === 3) return { label: "Overcast", kind: "cloudy" };
  if (code === 45 || code === 48) return { label: "Fog", kind: "fog" };
  if (code >= 51 && code <= 57) return { label: "Drizzle", kind: "rain" };
  if (code >= 61 && code <= 67) return { label: "Rain", kind: "rain" };
  if (code >= 71 && code <= 77) return { label: "Snow", kind: "snow" };
  if (code >= 80 && code <= 82) return { label: "Rain showers", kind: "rain" };
  if (code === 85 || code === 86) return { label: "Snow showers", kind: "snow" };
  if (code >= 95) return { label: "Thunderstorms", kind: "thunder" };
  return { label: "Mixed skies", kind: "cloudy" };
}
