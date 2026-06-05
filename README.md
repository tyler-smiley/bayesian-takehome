# Weather Dashboard

A weather dashboard built as a take-home assessment for Bayesian Health. It shows current conditions and a 14-day historical temperature chart for any combination of 8 US cities, with drag-to-reorder, persistence across page loads, and a °C/°F toggle + wind speed toggle.

---

## Getting Started

You'll need **Node.js 18+** and two terminal windows.

### 1. Start the backend

```bash
cd backend
npm install
npm start
```

The API server starts at `http://localhost:3001`.

### 2. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Features

- **Add cities** — pick from 8 US cities via the "+ Add City" button
- **Remove cities** — click the × on any card
- **Reorder** — drag cards by the ⠿ handle on the left
- **Persistence** — your city list, order, and °C/°F preference all survive page reloads (stored in `localStorage`)
- **Historical chart** — 14-day temperature trend with a hover tooltip showing temperature, humidity, wind, precipitation, and conditions
- **°C / °F toggle** — switches all temperatures across the entire dashboard (persists)
- **mph / km/h toggle** — switches all wind speeds across the entire dashboard (persists)

---

## Running Tests

### Backend

```bash
cd backend
npm test
```

10 tests covering the three backend bugs that were identified and fixed (see [Bug Fixes](#bug-fixes) below).

### Frontend

```bash
cd frontend
npm test
```

13 tests covering the `useDashboard` hook (localStorage persistence) and the API client (fetch error handling).

---

## Architecture

### Backend (`backend/`)

An Express + TypeScript server that proxies the [Open-Meteo historical-forecast API](https://open-meteo.com/). It exposes three endpoints:

| Endpoint | Description |
|---|---|
| `GET /api/stations` | List of the 8 supported cities |
| `GET /api/current/:cityId` | Most recent weather observation for a city |
| `GET /api/historical/:cityId` | Hourly data for the past 14 days |

Data flows through a normalizer that validates fields and maps WMO weather codes to human-readable strings. Responses are capped at 100 items by middleware.

### Frontend (`frontend/`)

A Vite + React 19 + TypeScript single-page app styled with Tailwind CSS v4.

**Key libraries:**
- **Recharts** — historical temperature line chart with a custom tooltip
- **@dnd-kit** — drag-and-drop reordering

**State model:**

- `useDashboard` — owns the ordered list of city IDs; reads/writes `localStorage["dashboard-cities"]`
- `TemperatureContext` — provides the active unit (°C/°F) and a `convert()` function to every component that displays a temperature; preference persisted to `localStorage["temperature-unit"]`
- Each `CityCard` independently manages its own data fetching via `useCurrentWeather` and `useHistoricalWeather` hooks, so cards load in parallel and failures are isolated per city

**Component tree:**
```
App (TemperatureContext.Provider)
├── Header — title, °C/°F toggle, "+ Add City" button
├── Dashboard (DndContext + SortableContext)
│   └── CityCard × N
│       ├── Current weather panel (temp, condition, humidity, wind, precip)
│       └── WeatherChart (14-day Recharts LineChart)
└── AddCityModal (when open)
```

---

## Bug Fixes

Three bugs were found in the backend by reading the source before writing any frontend code. See [`ai/bugs.md`](ai/bugs.md) for the full before/after details.

| # | File | Bug |
|---|---|---|
| 1 | `openMeteoClient.ts` | `precipitation` and `pressure` fields were swapped; `windspeed` referenced a non-existent key and was always `null` |
| 2 | `normalizer.ts` | `humidity` was typed as an enum of WMO weather codes instead of a plain number, so all humidity readings returned `0` |
| 3 | `openMeteoClient.ts` | The API URL used `minutely_15` as the query param; the historical-forecast endpoint requires `hourly` |

---

## AI Usage

This project was built with [Claude Code](https://claude.ai/code). Prompts, the implementation plan, and bug analysis are documented in the [`ai/`](ai/) directory.
