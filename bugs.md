# Bug Log

## Current Weather Shows Future Forecast Temperature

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
