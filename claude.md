# Instructions 

## Weather Dashboard
You have been given a backend API server for an internal weather dashboard.
Your job is to build the frontend that brings it to life.
We expect you to use AI tools during this exercise. We will discuss your AI-native
workflow in the interview. Please document your AI-assisted process — commit or
comment on your prompts, plans, tool configurations (e.g., MCP servers, Figma
integrations, RFC generators), and any AI-generated artifacts to the repo alongside your
code so we can review how you work.
The provided wireframe is a starting point, not a constraint. Design modifications and
enhancements are welcome.
The backend is functional but contains bugs. Part of the exercise is identifying and
addressing them. You are not told what the bugs are, how many there are, or where to
look.

## User Stories
As a user, I should be able to:
● Add new cities to the dashboard
● Re-arrange the order the cities are displayed in
● Remove a city from the dashboard
● Close the page, but maintain my setup when I return
● See historical data shown in a chart
● See the details for a given timepoint in the historical data when hovering or
clicking

## Wireframe
[see wireframe.png in this repo]

## Design
We don't expect elaborate or highly polished visual design, but we do expect a
well-structured, usable interface. Design enhancements beyond the wireframe are
welcome and will be considered positively. Using a component library (e.g., shadcn,
Radix, Chakra) or a utility framework (e.g., Tailwind) to produce a clean, functional UI is
encouraged. The interface should handle loading, error, and empty states gracefully.

## Constraints
● TypeScript and React. Any libraries on top of that are your choice.
● Use git for version control. Make the initial setup commit separate so we can
focus on your code.
● Keep your commits clean. We will read your commit history.
● Use AI tools. Document your AI-assisted process in the repo (e.g., in an ai/
directory): commit prompts, plans, tool configurations, and any AI-generated
artifacts. Chat logs are not required.

## Stretch Goal
If you have time after completing the core user stories: add a toggle that switches all
temperatures between Celsius and Fahrenheit across the entire dashboard. This is
optional — we will discuss the approach in the interview whether or not you implement
it.

## Backend API
The backend runs locally at http://localhost:3001. Start it with npm start in the
backend/ directory. The backend proxies a third-party weather API — reading the
backend code is part of the exercise.

### GET /api/stations
Returns the list of available cities:

[
    { "id": 1,
{ "id": 2,
...
]
"name": "New York, NY" },
"name": "Baltimore, MD" },
GET /api/current/:cityId
Returns current weather for the given city. Data shape:
None
{
"time": "2020-04-15 23:00:00"
,
"time_local": "2020-04-15 19:00"
"temperature": 12.2,
"dewpoint": 7.9,
"humidity": 75,
"precipitation": 0.1,
"windspeed": 9.3,
"peakgust": 16.7,
"winddirection": 270,
"pressure": 1016,
"condition": 4
,
}
We do not expect you to display all fields.
GET /api/historical/:cityId
Returns an array of historical weather data points. Each point has the same shape as
above.
Optional query parameters:
● start
date — start of the date range in ISO 8601 format (YYYY-MM-DD). Defaults
_
to the server's pinned start date.
● end
date — end of the date range in ISO 8601 format (YYYY-MM-DD). Defaults to
_
the server's pinned end date.
Example: GET /api/historical/1?start
date=2024-04-05&end
_
_
date=2024-04-10

## Delivery
Invite us to a private GitHub repo, or send a zip including the .git directory.

## What We Are Looking For
● A working frontend that implements the user stories
● Tests that validate your implementation and any issues you discover
● Evidence of investigating and addressing backend bugs
● Clean commit history showing your process, including AI usage
● AI prompts and plans committed to the repo
Time guidance: You have about two hours. We suggest roughly: 20 minutes on setup
and exploration, 60 minutes on implementation and testing, 40 minutes on bug
investigation and polish. These are guidelines, not requirements — spend it on what
matters most to you.

---

## Development

### Running the project

```bash
# Backend (port 3001)
cd backend && npm install && npm start

# Frontend (port 5173)
cd frontend && npm install && npm run dev
```

### Tests

```bash
cd backend && npm test     # Jest — 10 tests covering all 3 bug regressions
cd frontend && npm test    # Vitest — 13 tests (useDashboard + API client)
```

### Architecture

The backend proxies the [Open-Meteo historical-forecast API](https://open-meteo.com/) with a pinned date range (2024-04-01 to 2024-04-15) so responses are deterministic. Cities 1–8 are fixed in `backend/src/config.ts`.

The frontend is Vite + React + TypeScript + Tailwind CSS v4. Key files:
- `frontend/src/hooks/useDashboard.ts` — city list state + localStorage persistence
- `frontend/src/components/CityCard.tsx` — per-city weather card with chart
- `frontend/src/components/WeatherChart.tsx` — Recharts LineChart with custom tooltip
- `frontend/src/hooks/useTemperature.ts` — C/F toggle context

### Known backend bugs (fixed)

See `ai/bugs.md` for full details. Three bugs were fixed:
1. `openMeteoClient.ts`: `precipitation`/`pressure` field swap + `windspeed` wrong key name
2. `normalizer.ts`: `humidity` incorrectly typed as `enum` (WMO codes) instead of `number`
3. `openMeteoClient.ts`: URL used `minutely_15` param instead of `hourly`