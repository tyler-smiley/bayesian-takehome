export interface Station {
  id: number;
  name: string;
}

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
}

export type TemperatureUnit = 'C' | 'F';
export type WindUnit = 'kmh' | 'mph';
