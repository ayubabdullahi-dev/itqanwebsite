import { cacheLife } from "next/cache";
import type { NextRequest } from "next/server";

/**
 * Current weather for the hero sky.
 *
 * The visitor's browser calls this route (only after they opt in and allow
 * location), and this server calls Open-Meteo. The visitor's IP address
 * therefore never reaches a third party, and coordinates arrive already
 * rounded to ~10 km.
 *
 * Licensing: Open-Meteo's free API is for non-commercial use. For a company
 * site, buy an Open-Meteo plan and set OPEN_METEO_API_KEY; this route then
 * switches to the commercial endpoint automatically.
 */

export type WeatherCondition = "clear" | "cloudy" | "rain" | "storm" | "snow";

export type HeroWeather = {
  condition: WeatherCondition;
  isDay: boolean;
  temperature: number;
};

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const lat = toCoordinate(params.get("lat"), 90);
  const lon = toCoordinate(params.get("lon"), 180);

  if (lat === null || lon === null) {
    return Response.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  try {
    return Response.json(await getWeather(lat, lon));
  } catch {
    return Response.json({ error: "Weather unavailable" }, { status: 502 });
  }
}

/** Parses a coordinate, rejects out-of-range values, rounds to 0.1° (~10 km). */
function toCoordinate(value: string | null, limit: number): number | null {
  if (value === null || value.trim() === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || Math.abs(n) > limit) return null;
  return Math.round(n * 10) / 10;
}

/** Cached per rounded location, so nearby visitors share one upstream call. */
async function getWeather(lat: number, lon: number): Promise<HeroWeather> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 600, expire: 3600 });

  const apiKey = process.env.OPEN_METEO_API_KEY;
  const url = new URL(
    "/v1/forecast",
    apiKey ? "https://customer-api.open-meteo.com" : "https://api.open-meteo.com"
  );
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lon));
  url.searchParams.set(
    "current",
    "weather_code,is_day,temperature_2m,precipitation,cloud_cover"
  );
  if (apiKey) url.searchParams.set("apikey", apiKey);

  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Open-Meteo responded ${res.status}`);

  const data = (await res.json()) as {
    current?: {
      weather_code?: number;
      is_day?: number;
      temperature_2m?: number;
      precipitation?: number;
      cloud_cover?: number;
    };
  };
  const current = data.current;
  if (
    typeof current?.weather_code !== "number" ||
    typeof current.temperature_2m !== "number"
  ) {
    throw new Error("Unexpected Open-Meteo response");
  }

  return {
    condition: toCondition(
      current.weather_code,
      current.precipitation ?? 0,
      current.cloud_cover ?? 0
    ),
    isDay: current.is_day === 1,
    temperature: Math.round(current.temperature_2m),
  };
}

/**
 * Precipitation (mm in the current 15-minute interval) needed before we draw
 * rain or snow. Weather models often report "light drizzle" with only a trace
 * (e.g. 0.03 mm) that nobody outside would notice; that reads as cloudy.
 */
const MIN_PRECIPITATION_MM = 0.1;

/**
 * Maps the WMO weather code (used by Open-Meteo) to the hero's five skies,
 * checked against the actual precipitation amount and cloud cover.
 */
function toCondition(
  code: number,
  precipitation: number,
  cloudCover: number
): WeatherCondition {
  const wet = precipitation >= MIN_PRECIPITATION_MM;
  if (code >= 95) return "storm"; // thunderstorm
  const snowCode = (code >= 71 && code <= 77) || code === 85 || code === 86;
  if (snowCode && wet) return "snow";
  const rainCode = (code >= 51 && code <= 67) || (code >= 80 && code <= 82);
  if (rainCode && wet) return "rain";
  // A trace of drizzle under heavy cloud is still just a cloudy sky.
  if (snowCode || rainCode || code >= 3 || cloudCover >= 60) return "cloudy";
  return "clear";
}
