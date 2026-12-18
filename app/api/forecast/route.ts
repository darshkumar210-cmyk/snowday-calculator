import { fetchForecast, FORECAST_CACHE_SECONDS } from "@/lib/weather";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawLat = searchParams.get("lat");
  const rawLon = searchParams.get("lon");
  const latitude = rawLat === null ? Number.NaN : Number(rawLat);
  const longitude = rawLon === null ? Number.NaN : Number(rawLon);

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

  try {
    const forecast = await fetchForecast(latitude, longitude);
    return Response.json(forecast, {
      headers: {
        "Cache-Control": `public, s-maxage=${FORECAST_CACHE_SECONDS}, stale-while-revalidate=1800`,
      },
    });
  } catch (error) {
    console.error("Forecast API error:", error);
    return Response.json(
      { error: "The live forecast is unavailable right now. Please try again." },
      { status: 502 },
    );
  }
}
