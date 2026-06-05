# Backend Bug Report

Five bugs were found in the backend. Three were identified by reading the source code before writing any frontend code; two more were discovered later through observed UI behavior.

---

## Bug 1 — Field swap in `openMeteoClient.ts` (field mapping)

**File:** `backend/src/services/openMeteoClient.ts`, `unflatten()` function  
**Severity:** High — every API response returned wrong values for `precipitation`, `windspeed`, and `pressure`

### Before (wrong)
```ts
precipitation: data.surface_pressure?.[i] ?? null,   // reads pressure instead of precip
windspeed:     (data as unknown as Record<string, (number | null)[]>)['windspeed_10m']?.[i] ?? null, // key doesn't exist → always null
pressure:      data.precipitation?.[i] ?? null,       // reads precip instead of pressure
```

### After (fixed)
```ts
precipitation: data.precipitation?.[i]  ?? null,
windspeed:     data.wind_speed_10m?.[i] ?? null,
pressure:      data.surface_pressure?.[i] ?? null,
```

**Root cause:** `precipitation` and `pressure` were swapped relative to the Open-Meteo response shape; `windspeed` used a camelCase key (`windspeed_10m`) that doesn't match the snake_case Open-Meteo field (`wind_speed_10m`), so it always resolved to `null`.

---

## Bug 2 — Wrong schema type for `humidity` in `normalizer.ts`

**File:** `backend/src/services/normalizer.ts`, `WEATHER_SCHEMA`  
**Severity:** High — humidity was always returned as `0` for any real observation

### Before (wrong)
```ts
humidity: {
  type: 'enum',
  default: 0,
  codes: { 0: 'Clear', 1: 'Mainly Clear', 2: 'Partly Cloudy', ... }, // WMO codes, not humidity levels
},
```

The `enum` handler discards the value if it's not in `codes`. A real humidity value like `75` is not a valid WMO code, so the normalizer returned `0`.

### After (fixed)
```ts
humidity: { type: 'number', default: 0 },
```

**Root cause:** The `humidity` field was given the same WMO enum schema as `condition`. Humidity is a plain percentage (0–100), not a weather condition code.

---

## Bug 3 — Wrong API parameter (`minutely_15` instead of `hourly`)

**File:** `backend/src/services/openMeteoClient.ts`, `buildUrl()`  
**Severity:** High — the API request was malformed; the Open-Meteo historical-forecast endpoint does not serve `minutely_15` data for date-range queries

### Before (wrong)
```ts
const params = new URLSearchParams({
  ...
  minutely_15: VARIABLES,   // wrong key; historical endpoint uses 'hourly'
});
// ...
const raw = minutely15 ? json['minutely_15'] : json['hourly'];
```

### After (fixed)
```ts
const params = new URLSearchParams({
  ...
  hourly: VARIABLES,
});
// ...
const raw = json['hourly'];
```

**Root cause:** The `buildUrl` function was using `minutely_15` as the query param key, which is only valid for the Open-Meteo forecast API. The historical-forecast endpoint (`historical-forecast-api.open-meteo.com`) only supports `hourly`. The `OpenMeteoResponse` interface also declared a `minutely_15` key that was never populated.

---

## Bug 4 — Shared mutable buffer causes all historical charts to show the same data

**File:** `backend/src/services/dataStore.ts`, `readBatch()`  
**Severity:** High — every city's historical chart displayed identical data (whichever city's response resolved last)  
**Discovered:** During manual UI testing after the frontend was complete

### Before (wrong)
```ts
private buffer: RawDataPoint[] = [];

async readBatch(cityId: number, ...): Promise<RawDataPoint[]> {
  this.buffer = [];                              // clears shared instance state
  const rows = await fetchHistorical(...);
  this.buffer.push(...rows);
  return this.buffer;                            // returns shared reference
}
```

### After (fixed)
```ts
async readBatch(cityId: number, ...): Promise<RawDataPoint[]> {
  const coords = config.CITY_COORDINATES[cityId];
  if (!coords) throw new Error(`Unknown cityId: ${cityId}`);
  return fetchHistorical(coords.latitude, coords.longitude, startDate, endDate);
}
```

**Root cause:** `buffer` was an instance variable on the singleton `dataStore`. Because the frontend loads all city cards in parallel, multiple `readBatch` calls raced: each call reset `this.buffer = []` at the start, so whichever city's `fetchHistorical` resolved last would overwrite every other city's data before `return this.buffer` ran. The buffer served no purpose and was removed entirely.

## Bug 5 - Current Weather Shows Future Forecast Temperature

**Fixed in:** `backend/src/services/openMeteoClient.ts` — `fetchCurrent()`

**Symptom:** The current weather panel displayed a temperature significantly higher than the actual current temperature. For example, Denver showed 91.2°F when the real temperature was ~74°F.

**Root cause:** `fetchCurrent` fetched all 24 hourly rows for today and selected the row with the **latest** timestamp (23:00 UTC = late evening local time). Since the Open-Meteo historical-forecast API returns forecast data for future hours of the current day, this meant the "current" reading was actually a forecast 6–8 hours into the future — the projected afternoon/evening high rather than the present temperature.

**Fix:** Filter rows to only those with a UTC timestamp ≤ now, then pick the most recent among that set. This gives the latest *actual* past reading instead of a future forecast.

```typescript
// Before
return rows.reduce((latest, row) =>
  String(row.time) > String(latest.time) ? row : latest,
);

// After
const nowUtc = new Date().toISOString().slice(0, 16);
const past = rows.filter((r) => String(r.time) <= nowUtc);
const pool = past.length > 0 ? past : rows;
return pool.reduce((latest, row) =>
  String(row.time) > String(latest.time) ? row : latest,
);
```

---

## How bugs were found

Bugs 1–3 were identified by reading `openMeteoClient.ts` and `normalizer.ts` side-by-side with the Open-Meteo API documentation and the `OpenMeteoEntry` interface defined in the same file. The field names in `unflatten()` were visually compared against the `OpenMeteoEntry` interface (which correctly declares `wind_speed_10m`, `surface_pressure`, `precipitation`) — the mismatches were immediately apparent.

Bug 4 was found through manual UI testing: all city cards displayed identical historical charts, which pointed to a shared-state race condition. Reading `dataStore.ts` revealed the mutable `buffer` field as the culprit.
