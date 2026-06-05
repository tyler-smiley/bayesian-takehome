# Backend Bug Report

Three bugs were found in the backend by reading the source code top-to-bottom before writing any frontend code.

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

## How bugs were found

All three bugs were identified by reading `openMeteoClient.ts` and `normalizer.ts` side-by-side with the Open-Meteo API documentation and the `OpenMeteoEntry` interface defined in the same file. The field names in `unflatten()` were visually compared against the `OpenMeteoEntry` interface (which correctly declares `wind_speed_10m`, `surface_pressure`, `precipitation`) — the mismatches were immediately apparent.
