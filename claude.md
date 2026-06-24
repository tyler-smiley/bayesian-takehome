# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Commands

### Backend (`cd backend`)
```bash
npm run dev        # run dev server on :3001 (ts-node, no compile step)
npm test           # jest test suite (10 tests)
npm run build      # tsc compile to dist/
```

### Frontend (`cd frontend`)
```bash
npm run dev        # Vite dev server on :5173 with API proxy to :3001
npm test           # vitest run (13 tests, jsdom environment)
npm run test:watch # vitest watch mode
npm run lint       # eslint
npm run build      # tsc + vite build
```

Both servers must be running for the full app: backend first, then frontend. The Vite dev server proxies all `/api/*` requests to `http://localhost:3001`.

## Architecture

### Backend

Express + TypeScript server; no environment variables required — all config lives in `src/config.ts` (port, cache TTL, date window, city coordinates).

Data flow for a weather request:
```
route handler → weather.ts → dataStore.ts → openMeteoClient.ts → Open-Meteo API
                           ↓
                     normalizer.ts → WeatherPoint
```

- **`openMeteoClient.ts`** — fetches from the Open-Meteo historical-forecast API. Converts columnar array responses into row-shaped `RawDataPoint[]`. Includes 3-second timeout and one automatic retry on 5xx or network error.
- **`dataStore.ts`** (`OpenMeteoDataStore`) — in-memory LRU cache (max 64 entries) for raw current-weather reads. Historical data is not cached — every request re-fetches.
- **`weather.ts`** — second cache layer: a `normalizedCache` Map holds fully-normalized `WeatherPoint` objects; current weather is served from here after the first fetch.
- **`normalizer.ts`** — schema-driven field normalizer. Maps WMO integer codes (`condition` field) to strings; coerces all numeric fields. Unknown condition codes default to `0`.
- **`middleware/responseLimit.ts`** — intercepts `res.json()` and truncates any array payload to `config.MAX_RESPONSE_ITEMS` (100) before serialization.

The historical window is a rolling 14-day period ending today, computed at server startup in `config.ts`. The `/api/current/:cityId` endpoint fetches the last day of this window and returns the row with the latest timestamp (not a live forecast).

### Frontend

Vite + React 19 + TypeScript, styled with Tailwind CSS v4.

**State ownership:**
- `useDashboard` — ordered list of city IDs, persisted to `localStorage["dashboard-cities"]`
- `TemperatureContext` (provided in `App.tsx`) — active unit (`'C'` | `'F'`), a `convert(celsius)` function, and a display label; persisted to `localStorage["temperature-unit"]`
- Per-card data — each `CityCard` manages its own fetches via `useCurrentWeather` and `useHistoricalWeather`; cards load in parallel and failures are isolated

**Frontend API client (`src/api/client.ts`)** — thin wrapper over `fetch`, calls relative paths (`/api/...`); throws on non-OK responses.

**Key libraries:**
- `@dnd-kit` — drag-and-drop reordering (handle on the left of each card)
- `recharts` — 14-day temperature `LineChart` with a custom tooltip in `WeatherChart`

### Types

Both sides share the same conceptual shape. Backend `types.ts` defines `RawDataPoint` (raw API fields) and `WeatherPoint` (normalized, with `time`, `time_local`, `condition` as integer). Frontend `types.ts` mirrors `WeatherPoint` and adds `Station` and `TemperatureUnit`.
