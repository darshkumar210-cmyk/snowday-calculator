import type { Place } from "./types";

const US_STATE_ABBREVIATIONS: Record<string, string> = {
  Alabama: "AL",
  Alaska: "AK",
  Arizona: "AZ",
  Arkansas: "AR",
  California: "CA",
  Colorado: "CO",
  Connecticut: "CT",
  Delaware: "DE",
  "District of Columbia": "DC",
  Florida: "FL",
  Georgia: "GA",
  Hawaii: "HI",
  Idaho: "ID",
  Illinois: "IL",
  Indiana: "IN",
  Iowa: "IA",
  Kansas: "KS",
  Kentucky: "KY",
  Louisiana: "LA",
  Maine: "ME",
  Maryland: "MD",
  Massachusetts: "MA",
  Michigan: "MI",
  Minnesota: "MN",
  Mississippi: "MS",
  Missouri: "MO",
  Montana: "MT",
  Nebraska: "NE",
  Nevada: "NV",
  "New Hampshire": "NH",
  "New Jersey": "NJ",
  "New Mexico": "NM",
  "New York": "NY",
  "North Carolina": "NC",
  "North Dakota": "ND",
  Ohio: "OH",
  Oklahoma: "OK",
  Oregon: "OR",
  Pennsylvania: "PA",
  "Rhode Island": "RI",
  "South Carolina": "SC",
  "South Dakota": "SD",
  Tennessee: "TN",
  Texas: "TX",
  Utah: "UT",
  Vermont: "VT",
  Virginia: "VA",
  Washington: "WA",
  "West Virginia": "WV",
  Wisconsin: "WI",
  Wyoming: "WY",
};

function toPlace(input: {
  id: string;
  name: string;
  admin1?: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  postcode?: string;
}): Place {
  const countryCode = input.countryCode.toUpperCase();
  const admin1 = input.admin1?.trim() || undefined;
  let label = input.name;

  if (countryCode === "US" && admin1) {
    label = `${input.name}, ${US_STATE_ABBREVIATIONS[admin1] ?? admin1}`;
  } else if (countryCode !== "US") {
    const region =
      admin1 && admin1.toLowerCase() !== input.name.toLowerCase()
        ? admin1
        : undefined;
    label = [input.name, region, input.country || undefined]
      .filter(Boolean)
      .join(", ");
  }

  return {
    id: input.id,
    name: input.name,
    admin1,
    country: input.country,
    countryCode,
    latitude: input.latitude,
    longitude: input.longitude,
    timezone: input.timezone,
    postcode: input.postcode,
    label,
  };
}

export function makePlace(input: Parameters<typeof toPlace>[0]): Place {
  return toPlace(input);
}

export const POPULAR_PLACES: Place[] = [
  makePlace({
    id: "popular-presque-isle-me",
    name: "Presque Isle",
    admin1: "Maine",
    country: "United States",
    countryCode: "US",
    latitude: 46.6812,
    longitude: -68.0159,
    timezone: "America/New_York",
    postcode: "04769",
  }),
  makePlace({
    id: "popular-new-york-ny",
    name: "New York",
    admin1: "New York",
    country: "United States",
    countryCode: "US",
    latitude: 40.7128,
    longitude: -74.006,
    timezone: "America/New_York",
  }),
  makePlace({
    id: "popular-boston-ma",
    name: "Boston",
    admin1: "Massachusetts",
    country: "United States",
    countryCode: "US",
    latitude: 42.3601,
    longitude: -71.0589,
    timezone: "America/New_York",
  }),
  makePlace({
    id: "popular-chicago-il",
    name: "Chicago",
    admin1: "Illinois",
    country: "United States",
    countryCode: "US",
    latitude: 41.8781,
    longitude: -87.6298,
    timezone: "America/Chicago",
  }),
  makePlace({
    id: "popular-minneapolis-mn",
    name: "Minneapolis",
    admin1: "Minnesota",
    country: "United States",
    countryCode: "US",
    latitude: 44.9778,
    longitude: -93.265,
    timezone: "America/Chicago",
  }),
  makePlace({
    id: "popular-denver-co",
    name: "Denver",
    admin1: "Colorado",
    country: "United States",
    countryCode: "US",
    latitude: 39.7392,
    longitude: -104.9903,
    timezone: "America/Denver",
  }),
  makePlace({
    id: "popular-buffalo-ny",
    name: "Buffalo",
    admin1: "New York",
    country: "United States",
    countryCode: "US",
    latitude: 42.8864,
    longitude: -78.8784,
    timezone: "America/New_York",
  }),
  makePlace({
    id: "popular-anchorage-ak",
    name: "Anchorage",
    admin1: "Alaska",
    country: "United States",
    countryCode: "US",
    latitude: 61.2181,
    longitude: -149.9003,
    timezone: "America/Anchorage",
  }),
];

export const DEFAULT_PLACE: Place = POPULAR_PLACES[0];
