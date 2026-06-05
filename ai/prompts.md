# AI Prompts & Process Log

This documents the key prompts and decisions made with Claude Code (claude-sonnet-4-6) during this take-home exercise.

---

## Session 1 — Planning

**Tool used:** Claude Code (claude.ai/code) — `/plan` mode

**Prompt:**
> Plan the implementation of the weather dashboard frontend. Read the backend source code thoroughly, identify any bugs, then design the frontend architecture. Include a CLAUDE.md improvement section.

**What Claude did:**
- Spawned two parallel Explore sub-agents to read all backend source files
- Identified all three backend bugs by cross-referencing `openMeteoClient.ts` field names against the `OpenMeteoEntry` interface
- Proposed: Vite + React + TypeScript + Tailwind CSS + Recharts + @dnd-kit
- Planned component hierarchy: `App → Dashboard → CityCard → WeatherChart`
- Planned `useDashboard` hook with localStorage persistence
- Planned `TemperatureContext` for the C/F stretch goal

**Plan file:** See `~/.claude/plans/fizzy-pondering-beaver.md`

---

## Session 2 — Implementation

**Tool used:** Claude Code — execute mode (after plan approval)

### Step 1: Backend bug fixes
- Applied all three fixes in `openMeteoClient.ts` and `normalizer.ts`
- Ran `tsc --noEmit` to confirm no type regressions

### Step 2: Frontend scaffold
- `npm create vite@latest frontend -- --template react-ts`
- Installed: `recharts`, `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
- Installed: `tailwindcss@4`, `@tailwindcss/vite` (Tailwind v4 uses a Vite plugin instead of a PostCSS config)
- Configured `vite.config.ts` with `proxy: { '/api': 'http://localhost:3001' }`
- Discovered Vite 8 / rolldown requires explicit `import type` for TypeScript interface imports — fixed all affected files

### Step 3: Core components
Built in this order:
1. `types.ts` — shared interfaces
2. `api/client.ts` — thin fetch wrapper
3. `hooks/useDashboard.ts` — city list + localStorage
4. `hooks/useCurrentWeather.ts` / `useHistoricalWeather.ts` — per-city data fetching
5. `hooks/useTemperature.ts` — C/F context
6. `components/WeatherChart.tsx` — Recharts LineChart with custom tooltip
7. `components/CityCard.tsx` — weather card with drag handle, loading skeleton, error state
8. `components/AddCityModal.tsx` — station picker with keyboard/backdrop dismiss
9. `components/Dashboard.tsx` — DnD sortable list
10. `App.tsx` — root with temperature context provider

### Step 4: Testing
- Backend: Jest tests in `backend/tests/` covering all three bug regressions
- Frontend: Vitest tests in `frontend/src/tests/` for `useDashboard` (localStorage persistence) and `api/client` (fetch mocking)

### Key decisions during implementation
- **Vite 8 `import type` requirement:** rolldown (Vite 8's bundler) strictly validates that type-only exports aren't imported as values. Fixed by converting all interface/type imports to `import type { ... }`.
- **localStorage mock in vitest:** jsdom's `localStorage` in vitest 4 doesn't implement the full `Storage` interface. Solved with a simple in-memory mock via `vi.stubGlobal`.
- **Data granularity:** After fixing bug #3 (`hourly` instead of `minutely_15`), the backend returns hourly data. With the 100-item cap, this covers ~4 days of hourly data + the most-recent point (placed first by the backend's wrap-around logic). The chart correctly renders what the API returns.

---

## Configuration

- **Model:** claude-sonnet-4-6
- **Mode:** Interactive (claude.ai/code desktop app)
- **Features used:** Plan mode, parallel sub-agents (Explore type), TaskCreate/TaskUpdate for progress tracking, `/run` skill for live app verification with Playwright screenshot
