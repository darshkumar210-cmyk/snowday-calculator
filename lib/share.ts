import { makePlace } from "./places";
import type {
  Place,
  SchoolProfile,
  SchoolSetting,
  SchoolType,
  UnitSystem,
} from "./types";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const SETTINGS: SchoolSetting[] = ["urban", "suburban", "rural"];
const SCHOOL_TYPES: SchoolType[] = ["public", "private", "boarding"];

function cleanText(value: string | null, maxLength: number): string {
  return (value ?? "").trim().slice(0, maxLength);
}

export function buildShareParams(
  place: Place,
  date: string | null | undefined,
  profile: SchoolProfile,
  units: UnitSystem,
): URLSearchParams {
  const params = new URLSearchParams();
  params.set("lat", place.latitude.toFixed(4));
  params.set("lon", place.longitude.toFixed(4));
  params.set("name", place.name.slice(0, 80));
  if (place.admin1) params.set("region", place.admin1.slice(0, 80));
  if (place.country) params.set("country", place.country.slice(0, 80));
  if (place.countryCode) {
    params.set("cc", place.countryCode.slice(0, 2).toUpperCase());
  }
  if (date && DATE_PATTERN.test(date)) params.set("date", date);
  params.set("setting", profile.setting);
  params.set("type", profile.schoolType);
  params.set("units", units);
  return params;
}

export function parseShareParams(search: string): {
  place: Place | null;
  date: string | null;
  profile: SchoolProfile | null;
  units: UnitSystem | null;
} {
  const params = new URLSearchParams(search);
  const rawDate = params.get("date");
  const date = rawDate && DATE_PATTERN.test(rawDate) ? rawDate : null;

  const setting = params.get("setting");
  const schoolType = params.get("type");
  const profile =
    SETTINGS.includes(setting as SchoolSetting) &&
    SCHOOL_TYPES.includes(schoolType as SchoolType)
      ? {
          setting: setting as SchoolSetting,
          schoolType: schoolType as SchoolType,
        }
      : null;

  const rawUnits = params.get("units");
  const units =
    rawUnits === "imperial" || rawUnits === "metric" ? rawUnits : null;

  const rawLat = params.get("lat");
  const rawLon = params.get("lon");
  if (rawLat === null || rawLon === null) {
    return { place: null, date, profile, units };
  }

  const latitude = Number(rawLat);
  const longitude = Number(rawLon);
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return { place: null, date, profile, units };
  }

  const name = cleanText(params.get("name"), 80) || "Shared location";
  const region = cleanText(params.get("region"), 80);
  const country = cleanText(params.get("country"), 80);
  const countryCode = cleanText(params.get("cc"), 2).toUpperCase();

  return {
    place: makePlace({
      id: `shared-${latitude.toFixed(4)}-${longitude.toFixed(4)}`,
      name,
      admin1: region || undefined,
      country,
      countryCode,
      latitude,
      longitude,
    }),
    date,
    profile,
    units,
  };
}

export function buildShareUrl(
  place: Place,
  date: string | null | undefined,
  profile: SchoolProfile,
  units: UnitSystem,
  includeCalculatorAnchor = true,
): string {
  const query = buildShareParams(place, date, profile, units).toString();
  const base =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}`
      : "https://snowdaycalculator.app/";
  return `${base}?${query}${includeCalculatorAnchor ? "#calculator" : ""}`;
}
