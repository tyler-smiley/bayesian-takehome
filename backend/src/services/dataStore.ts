import { config } from '../config';
import { fetchCurrent, fetchHistorical } from './openMeteoClient';
import { RawDataPoint } from '../types';

/**
 * OpenMeteoDataStore wraps the Open-Meteo client behind the data-access
 * interface that weather.ts depends on. Caching lives in weather.ts.
 */
export class OpenMeteoDataStore {
  async fetchCurrentRaw(cityId: number): Promise<RawDataPoint> {
    const coords = config.CITY_COORDINATES[cityId];
    if (!coords) throw new Error(`Unknown cityId: ${cityId}`);
    return fetchCurrent(coords.latitude, coords.longitude);
  }

  async readBatch(cityId: number, startDate?: string, endDate?: string): Promise<RawDataPoint[]> {
    const coords = config.CITY_COORDINATES[cityId];
    if (!coords) throw new Error(`Unknown cityId: ${cityId}`);
    return fetchHistorical(coords.latitude, coords.longitude, startDate, endDate);
  }

  readStations(): Array<{ id: number; name: string }> {
    return Object.entries(config.CITY_COORDINATES).map(([id, city]) => ({
      id: Number(id),
      name: city.name,
    }));
  }
}

export const dataStore = new OpenMeteoDataStore();
