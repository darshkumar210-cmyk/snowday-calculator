import { makePlace } from "@/lib/places";
import type { Place } from "@/lib/types";

export const runtime = "nodejs";

const PLACES_CACHE_SECONDS = 86400;

type OpenMeteoGeoResult = {
  id?: number;
  name?: string;
  latitude?: number;
  longitude?: number;
  country_code?: string;
  country?: string;
  admin1?: string;
  timezone?: string;
  postcode?: string;
};

type ZippopotamResponse = {
  country?: string;
  "country abbreviation"?: string;
  "post code"?: string;
  places?: {
    "place name"?: string;
    longitude?: string;
    latitude?: string;
    state?: string;
    "state abbreviation"?: string;
  }[];
};

type ReverseGeoResponse = {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
  countryCode?: string;
  postcode?: string;
};

function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": `public, s-maxage=${PLACES_CACHE_SECONDS}, stale-while-revalidate=604800`,
    },
  });
}

async function reverseGeocode(
  latitude: number,
  longitude: number,
): Promise<Place> {
  try {
    const params = new URLSearchParams({
      latitude: latitude.toFixed(4),
      longitude: longitude.toFixed(4),
      localityLanguage: "en",
    });
    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?${params.toString()}`,
      {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(6000),
        next: { revalidate: PLACES_CACHE_SECONDS },
      },
    );
    if (response.ok) {
      const data = (await response.json()) as ReverseGeoResponse;
      const name = data.city || data.locality || "Your location";
      return makePlace({
        id: "current-location",
        name,
        admin1: data.principalSubdivision,
        country: data.countryName ?? "",
        countryCode: data.countryCode ?? "",
        latitude,
        longitude,
        postcode: data.postcode,
      });
    }
  } catch {
    // Fall through to a simple coordinate label.
  }

  return makePlace({
    id: "current-location",
    name: "Your location",
    country: "",
    countryCode: "",
    latitude,
    longitude,
  });
}

async function lookupZip(zip: string): Promise<Place | null> {
  try {
    const response = await fetch(`https://api.zippopotam.us/us/${zip}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(6000),
      next: { revalidate: PLACES_CACHE_SECONDS },
    });
    if (!response.ok) return null;
    const data = (await response.json()) as ZippopotamResponse;
    const match = data.places?.[0];
    if (!match) return null;
    const latitude = Number(match.latitude);
    const longitude = Number(match.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

    return makePlace({
      id: `zip-${zip}`,
      name: match["place name"] ?? zip,
      admin1: match.state,
      country: data.country ?? "United States",
      countryCode: data["country abbreviation"] ?? "US",
      latitude,
      longitude,
      postcode: data["post code"] ?? zip,
    });
  } catch {
    return null;
  }
}

async function searchPlaces(query: string): Promise<Place[]> {
  const params = new URLSearchParams({
    name: query,
    count: "6",
    language: "en",
    format: "json",
  });
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`,
    {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(7000),
      next: { revalidate: PLACES_CACHE_SECONDS },
    },
  );
  if (!response.ok) {
    throw new Error(`Geocoding request failed (${response.status})`);
  }

  const data = (await response.json()) as { results?: OpenMeteoGeoResult[] };
  const results = Array.isArray(data.results) ? data.results : [];

  const seen = new Set<string>();
  const places: Place[] = [];
  for (const result of results) {
    const name = result.name?.trim();
    const latitude = result.latitude;
    const longitude = result.longitude;
    if (
      !name ||
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude)
    ) {
      continue;
    }

    const key = `${name.toLowerCase()}|${result.admin1 ?? ""}|${result.country_code ?? ""}|${latitude.toFixed(2)}|${longitude.toFixed(2)}`;
    if (seen.has(key)) continue;
    seen.add(key);

    places.push(
      makePlace({
        id: `geo-${result.id ?? key}`,
        name,
        admin1: result.admin1,
        country: result.country ?? "",
        countryCode: result.country_code ?? "",
        latitude,
        longitude,
        timezone: result.timezone,
      }),
    );
    if (places.length >= 6) break;
  }
  return places;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawLat = searchParams.get("lat");
  const rawLon = searchParams.get("lon");

  if (rawLat !== null && rawLon !== null) {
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
      return Response.json(
        { error: "Provide valid latitude and longitude values." },
        { status: 400 },
      );
    }
    const place = await reverseGeocode(latitude, longitude);
    return jsonResponse({ places: [place] });
  }

  const query = (searchParams.get("q") ?? "").trim().slice(0, 80);
  if (query.length < 1) {
    return Response.json(
      { error: "Enter a city, town, or 5-digit US ZIP code." },
      { status: 400 },
    );
  }

  try {
    const zipMatch = query.match(/^(\d{5})(?:-\d{4})?$/);
    if (zipMatch) {
      const zipPlace = await lookupZip(zipMatch[1]);
      if (zipPlace) return jsonResponse({ places: [zipPlace] });
      const fallbackQuery = zipMatch[1];
      const places = await searchPlaces(fallbackQuery);
      return jsonResponse({ places });
    }

    const places = await searchPlaces(query);
    return jsonResponse({ places });
  } catch (error) {
    console.error("Places API error:", error);
    return Response.json(
      { error: "Place search is unavailable right now. Please try again." },
      { status: 502 },
    );
  }
}
