import { config } from '../config';
import { fetchCurrent, fetchHistorical } from './openMeteoClient';
import { RawDataPoint } from '../types';

/**
 * OpenMeteoDataStore wraps the Open-Meteo client behind the read/cache
 * interface that weather.ts depends on, so the routes and normalizer do not
 * need to know where the underlying rows come from.
 */
export class OpenMeteoDataStore {
  /**
   * LRU eviction tracking: we track the access order of cache keys so that
   * when the cache exceeds MAX_CACHE_ENTRIES the least-recently-used entry
   * is evicted first.  This keeps memory bounded under sustained traffic.
   */
  private static MAX_CACHE_ENTRIES = 64;
  private currentCache = new Map<number, RawDataPoint>();
  private accessOrder: number[] = [];

  private buffer: RawDataPoint[] = [];

  private evictIfNeeded(): void {
    if (this.currentCache.size >= OpenMeteoDataStore.MAX_CACHE_ENTRIES) {
      const lruKey = this.accessOrder.shift();
      if (lruKey !== undefined) {
        this.currentCache.delete(lruKey);
      }
    }
  }

  private touchAccessOrder(key: number): void {
    const idx = this.accessOrder.indexOf(key);
    if (idx !== -1) this.accessOrder.splice(idx, 1);
    this.accessOrder.push(key);
  }

  readCurrentRaw(cityId: number): RawDataPoint | undefined {
    const entry = this.currentCache.get(cityId);
    if (entry) this.touchAccessOrder(cityId);
    return entry;
  }

  storeCurrentRaw(cityId: number, data: RawDataPoint): void {
    this.evictIfNeeded();
    this.currentCache.set(cityId, data);
    this.touchAccessOrder(cityId);
  }

  /**
   * Fetches the most-recent pinned hour from Open-Meteo for the given city.
   */
  async fetchCurrentRaw(cityId: number): Promise<RawDataPoint> {
    const coords = config.CITY_COORDINATES[cityId];
    if (!coords) throw new Error(`Unknown cityId: ${cityId}`);
    return fetchCurrent(coords.latitude, coords.longitude);
  }

  /**
   * Fetches the full pinned date range from Open-Meteo and accumulates rows
   * into this.buffer.
   */
  async readBatch(cityId: number, startDate?: string, endDate?: string): Promise<RawDataPoint[]> {
    this.buffer = [];
    const coords = config.CITY_COORDINATES[cityId];
    if (!coords) throw new Error(`Unknown cityId: ${cityId}`);
    const rows = await fetchHistorical(coords.latitude, coords.longitude, startDate, endDate);
    this.buffer.push(...rows);
    return this.buffer;
  }

  readStations(): Array<{ id: number; name: string }> {
    return Object.entries(config.CITY_COORDINATES).map(([id, city]) => ({
      id: Number(id),
      name: city.name,
    }));
  }
}

export const dataStore = new OpenMeteoDataStore();
