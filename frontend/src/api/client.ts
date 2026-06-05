import type { Station, WeatherPoint } from '../types';

async function request<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

export function fetchStations(): Promise<Station[]> {
  return request<Station[]>('/api/stations');
}

export function fetchCurrent(cityId: number): Promise<WeatherPoint> {
  return request<WeatherPoint>(`/api/current/${cityId}`);
}

export function fetchHistorical(cityId: number): Promise<WeatherPoint[]> {
  return request<WeatherPoint[]>(`/api/historical/${cityId}`);
}
