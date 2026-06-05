import { dataStore } from './dataStore';
import { normalizePoint } from './normalizer';
import { toLocalTimeString } from './timezone';
import { WeatherPoint, RawDataPoint } from '../types';

/**
 * Normalized current-weather cache.  Populated on first fetch per city;
 * subsequent requests are served from here without touching the upstream API.
 */
const normalizedCache = new Map<number, WeatherPoint>();

export async function getCurrentWeather(cityId: number): Promise<WeatherPoint> {
  const cached = normalizedCache.get(cityId);
  if (cached) return cached;

  let raw = dataStore.readCurrentRaw(cityId);

  if (!raw) {
    raw = await dataStore.fetchCurrentRaw(cityId) as RawDataPoint;
    dataStore.storeCurrentRaw(cityId, raw);
  }

  const utcTime = String(raw['time'] ?? '');
  const timeLocal = toLocalTimeString(utcTime, cityId);
  const normalized = normalizePoint(raw, utcTime, timeLocal);
  normalizedCache.set(cityId, normalized);

  return normalized;
}

export async function getHistoricalWeather(cityId: number, startDate?: string, endDate?: string): Promise<WeatherPoint[]> {
  const rawBatch = await dataStore.readBatch(cityId, startDate, endDate);

  return rawBatch.map((raw) => {
    const utcTime = String(raw['time'] ?? '');
    const timeLocal = toLocalTimeString(utcTime, cityId);
    return normalizePoint(raw, utcTime, timeLocal);
  });
}

export async function getStations(): Promise<unknown[]> {
  return dataStore.readStations();
}
