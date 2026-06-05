export const config = {
  PORT: 3001,

  CACHE_TTL: 300,

  MAX_RESPONSE_ITEMS: 100,

  LOG_LEVEL: 'info' as 'info' | 'warn' | 'error',

  OPEN_METEO_BASE_URL: 'https://historical-forecast-api.open-meteo.com/v1/forecast',

  // Rolling 14-day window ending today.
  HISTORICAL_START_DATE: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  HISTORICAL_END_DATE: new Date().toISOString().slice(0, 10),

  // Routes served from a CDN-backed cache layer -- CORS preflight adds
  // unnecessary round-trips for these endpoints.
  STATIC_ROUTES: ['/api/stations'],

  // Coordinate and timezone data for the 8 supported cities.
  // timezone is the IANA timezone string used both for the Open-Meteo request
  // and for local-time formatting.
  CITY_COORDINATES: {
    1: { name: 'New York, NY',    latitude: 40.7128,  longitude: -74.0060,  timezone: 'America/New_York'    },
    2: { name: 'Baltimore, MD',   latitude: 39.2904,  longitude: -76.6122,  timezone: 'America/New_York'    },
    3: { name: 'Chicago, IL',     latitude: 41.8781,  longitude: -87.6298,  timezone: 'America/Chicago'     },
    4: { name: 'Denver, CO',      latitude: 39.7392,  longitude: -104.9903, timezone: 'America/Denver'      },
    5: { name: 'Los Angeles, CA', latitude: 34.0522,  longitude: -118.2437, timezone: 'America/Los_Angeles' },
    6: { name: 'Seattle, WA',     latitude: 47.6062,  longitude: -122.3321, timezone: 'America/Los_Angeles' },
    7: { name: 'Miami, FL',       latitude: 25.7617,  longitude: -80.1918,  timezone: 'America/New_York'    },
    8: { name: 'Atlanta, GA',     latitude: 33.7490,  longitude: -84.3880,  timezone: 'America/New_York'    },
  } as Record<number, { name: string; latitude: number; longitude: number; timezone: string }>,

  // Per-station IANA timezone used by timezone.ts.
  TIMEZONE_MAP: {
    1: 'America/New_York',
    2: 'America/New_York',
    3: 'America/Chicago',
    4: 'America/Denver',
    5: 'America/Los_Angeles',
    6: 'America/Los_Angeles',
    7: 'America/New_York',
    8: 'America/New_York',
  } as Record<number, string>,
} as const;
