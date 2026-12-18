import { makePlace } from "./places";
import type {
  Place,
  SchoolProfile,
  SchoolSetting,
  SchoolType,
  UnitSystem,
} from "./types";

export type SavedState = {
  place: Place;
  profile: SchoolProfile;
  unitPreference: UnitSystem | null;
};

const STORAGE_KEY = "snowday:v1";
const SETTINGS: SchoolSetting[] = ["urban", "suburban", "rural"];
const SCHOOL_TYPES: SchoolType[] = ["public", "private", "boarding"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function text(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function parsePlace(value: unknown): Place | null {
  if (!isRecord(value)) return null;

  const name = text(value.name, 80);
  const latitude =
    typeof value.latitude === "number" && Number.isFinite(value.latitude)
      ? value.latitude
      : Number.NaN;
  const longitude =
    typeof value.longitude === "number" && Number.isFinite(value.longitude)
      ? value.longitude
      : Number.NaN;

  if (
    !name ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return makePlace({
    id:
      text(value.id, 80) ||
      `saved-${latitude.toFixed(4)}-${longitude.toFixed(4)}`,
    name,
    admin1: text(value.admin1, 80) || undefined,
    country: text(value.country, 80),
    countryCode: text(value.countryCode, 2).toUpperCase(),
    latitude,
    longitude,
    timezone: text(value.timezone, 64) || undefined,
    postcode: text(value.postcode, 16) || undefined,
  });
}

export function loadSavedState(): SavedState | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const data: unknown = JSON.parse(raw);
    if (!isRecord(data)) return null;

    const place = parsePlace(data.place);
    if (!place) return null;

    const profile = isRecord(data.profile) ? data.profile : {};
    const setting = SETTINGS.includes(profile.setting as SchoolSetting)
      ? (profile.setting as SchoolSetting)
      : "suburban";
    const schoolType = SCHOOL_TYPES.includes(profile.schoolType as SchoolType)
      ? (profile.schoolType as SchoolType)
      : "public";
    const unitPreference =
      data.unitPreference === "imperial" || data.unitPreference === "metric"
        ? data.unitPreference
        : null;

    return { place, profile: { setting, schoolType }, unitPreference };
  } catch {
    // Blocked storage or bad JSON should never break the calculator.
    return null;
  }
}

export function saveState(state: SavedState): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private browsing or a full quota should not interrupt the forecast.
  }
}
