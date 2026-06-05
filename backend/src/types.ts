/**
 * WeatherPoint is the normalized shape returned by all weather endpoints.
 * All numeric fields are guaranteed to be numbers after normalization,
 * except where noted.
 */
export interface WeatherPoint {
  time: string;
  time_local: string;
  temperature: number;
  dewpoint: number;
  humidity: number;
  precipitation: number;
  windspeed: number;
  peakgust: number;
  winddirection: number;
  pressure: number;
  condition: number;
  _normalizedAt: number;
}

/** Raw shape as it comes off disk before normalization. */
export interface RawDataPoint {
  time?: unknown;
  temperature?: unknown;
  dewpoint?: unknown;
  humidity?: unknown;
  precipitation?: unknown;
  windspeed?: unknown;
  peakgust?: unknown;
  winddirection?: unknown;
  pressure?: unknown;
  condition?: unknown;
  [key: string]: unknown;
}

export interface StationInfo {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;
}

export type FieldType = 'number' | 'enum' | 'string' | 'timestamp';

export interface FieldSchema {
  type: FieldType;
  default: unknown;
  codes?: Record<number, string>;
}

export interface NormalizerSchema {
  [field: string]: FieldSchema;
}
