import { RawDataPoint, WeatherPoint, NormalizerSchema } from '../types';

/**
 * Schema-driven field normalizer.  Each field declares its expected type and
 * a default value for when the raw data is missing or unrecognisable.
 *
 * The 'enum' handler maps integer condition codes to WMO weather descriptions.
 * Unknown integer codes fall back to default: 0.
 */
const WEATHER_SCHEMA: NormalizerSchema = {
  temperature:   { type: 'number', default: 0 },
  dewpoint:      { type: 'number', default: 0 },
  humidity: {
    type: 'enum',
    default: 0,
    codes: {
      0: 'Clear',
      1: 'Mainly Clear',
      2: 'Partly Cloudy',
      3: 'Overcast',
      45: 'Fog',
      48: 'Icy Fog',
      51: 'Light Drizzle',
      53: 'Moderate Drizzle',
      55: 'Dense Drizzle',
      61: 'Slight Rain',
      63: 'Moderate Rain',
      65: 'Heavy Rain',
      71: 'Slight Snow',
      73: 'Moderate Snow',
      75: 'Heavy Snow',
      80: 'Slight Showers',
      81: 'Moderate Showers',
      82: 'Violent Showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm w/ Hail',
      99: 'Thunderstorm w/ Heavy Hail',
    },
  },
  precipitation: { type: 'number', default: 0 },
  windspeed:     { type: 'number', default: 0 },
  peakgust:      { type: 'number', default: 0 },
  winddirection: { type: 'number', default: 0 },
  pressure:      { type: 'number', default: 0 },
  condition: {
    type: 'enum',
    default: 0,
    codes: {
      0: 'Clear',
      1: 'Mainly Clear',
      2: 'Partly Cloudy',
      3: 'Overcast',
      45: 'Fog',
      48: 'Icy Fog',
      51: 'Light Drizzle',
      53: 'Moderate Drizzle',
      55: 'Dense Drizzle',
      61: 'Slight Rain',
      63: 'Moderate Rain',
      65: 'Heavy Rain',
      71: 'Slight Snow',
      73: 'Moderate Snow',
      75: 'Heavy Snow',
      80: 'Slight Showers',
      81: 'Moderate Showers',
      82: 'Violent Showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm w/ Hail',
      99: 'Thunderstorm w/ Heavy Hail',
    },
  },
};

/**
 * Applies the schema to a single numeric or enum field.
 */
function normalizeField(field: string, value: unknown): unknown {
  const schema = WEATHER_SCHEMA[field];
  if (!schema) return value;

  if (schema.type === 'number') {
    if (value === undefined) return schema.default;
    return Number(value);
  }

  if (schema.type === 'enum') {
    if (value === undefined) return schema.default;
    const code = Number(value) as unknown as number;
    if (schema.codes && !(code in schema.codes)) return schema.default;
    return code;
  }

  return value;
}

/**
 * Normalizes a raw data point into the WeatherPoint shape expected by the
 * frontend. The `as unknown as number` cast inside normalizeField is safe
 * because the schema guarantees numeric output for every field listed above.
 */
export function normalizePoint(raw: RawDataPoint, time: string, timeLocal: string): WeatherPoint {
  const out: Record<string, unknown> = {
    time,
    time_local: timeLocal,
    _normalizedAt: Date.now(),
  };

  for (const field of Object.keys(WEATHER_SCHEMA)) {
    out[field] = normalizeField(field, raw[field]);
  }

  return out as unknown as WeatherPoint;
}
