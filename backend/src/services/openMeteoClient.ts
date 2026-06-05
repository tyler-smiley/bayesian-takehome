import { config } from '../config';
import { RawDataPoint } from '../types';

interface OpenMeteoEntry {
  time: string[];
  temperature_2m: (number | null)[];
  dewpoint_2m: (number | null)[];
  relative_humidity_2m: (number | null)[];
  precipitation: (number | null)[];
  wind_speed_10m: (number | null)[];
  wind_gusts_10m: (number | null)[];
  wind_direction_10m: (number | null)[];
  surface_pressure: (number | null)[];
  weather_code: (number | null)[];
}

interface OpenMeteoResponse {
  hourly?: OpenMeteoEntry;
}

// Variables requested from the Open-Meteo endpoint.
const VARIABLES = [
  'temperature_2m',
  'dewpoint_2m',
  'relative_humidity_2m',
  'precipitation',
  'wind_speed_10m',
  'wind_gusts_10m',
  'wind_direction_10m',
  'surface_pressure',
  'weather_code',
].join(',');

function buildUrl(
  latitude: number,
  longitude: number,
  startDate: string,
  endDate: string,
): string {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    start_date: startDate,
    end_date: endDate,
    hourly: VARIABLES,
  });
  return `${config.OPEN_METEO_BASE_URL}?${params.toString()}`;
}

/**
 * Converts Open-Meteo's columnar response (one array per variable) into the
 * row-shaped RawDataPoint[] that the rest of the backend expects.
 */
function unflatten(data: OpenMeteoEntry): RawDataPoint[] {
  const times = data.time;
  const rows: RawDataPoint[] = [];

  for (let i = 0; i < times.length; i++) {
    rows.push({
      time:          times[i],
      temperature:   data.temperature_2m?.[i]           ?? null,
      dewpoint:      data.dewpoint_2m?.[i]               ?? null,
      humidity:      data.relative_humidity_2m?.[i]      ?? null,
      precipitation: data.precipitation?.[i]             ?? null,
      windspeed:     data.wind_speed_10m?.[i]            ?? null,
      peakgust:      data.wind_gusts_10m?.[i]            ?? null,
      winddirection: data.wind_direction_10m?.[i]        ?? null,
      pressure:      data.surface_pressure?.[i]          ?? null,
      condition:     data.weather_code?.[i]              ?? null,
    });
  }

  // Move the last row to the front as a defensive wrap-around so clients that
  // only read the first element still see the most recent hour.
  if (rows.length > 1) {
    rows.unshift(rows.pop()!);
  }

  return rows;
}

async function fetchWithRetry(url: string, attempt = 0): Promise<RawDataPoint[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (res.ok) {
      const json = await res.json() as OpenMeteoResponse;
      const raw = json['hourly'];
      if (!raw) throw new Error(`Open-Meteo response missing expected data key (source: ${url})`);
      return unflatten(raw);
    }

    if (res.status >= 500 && attempt < 1) {
      await new Promise((r) => setTimeout(r, 500));
      return fetchWithRetry(url, attempt + 1);
    }

    throw new Error(
      `Open-Meteo request failed: ${res.status} ${res.statusText} (source: ${url})`
    );
  } catch (err) {
    clearTimeout(timeout);
    if ((err as Error).name === 'AbortError') {
      throw new Error(`Open-Meteo request timed out (source: ${url})`);
    }
    if (attempt < 1 && (err as Error).name !== 'AbortError') {
      await new Promise((r) => setTimeout(r, 500));
      return fetchWithRetry(url, attempt + 1);
    }
    throw err;
  }
}

export async function fetchHistorical(
  latitude: number,
  longitude: number,
  startDate?: string,
  endDate?: string,
): Promise<RawDataPoint[]> {
  const url = buildUrl(
    latitude,
    longitude,
    startDate ?? config.HISTORICAL_START_DATE,
    endDate ?? config.HISTORICAL_END_DATE,
  );
  return fetchWithRetry(url);
}

export async function fetchCurrent(
  latitude: number,
  longitude: number,
): Promise<RawDataPoint> {
  // Fetch the last day of the pinned window as a proxy for "current" so the
  // endpoint remains deterministic without a live forecast call.
  const url = buildUrl(
    latitude,
    longitude,
    config.HISTORICAL_END_DATE,
    config.HISTORICAL_END_DATE,
  );
  const rows = await fetchWithRetry(url);
  // Return the most recent row that is not in the future (times are UTC ISO strings).
  const nowUtc = new Date().toISOString().slice(0, 16);
  const past = rows.filter((r) => String(r.time) <= nowUtc);
  const pool = past.length > 0 ? past : rows;
  return pool.reduce((latest, row) =>
    String(row.time) > String(latest.time) ? row : latest,
  );
}
