// Bug #1 regression: field mapping swap in unflatten().
// Before the fix:
//   precipitation was read from surface_pressure
//   windspeed was read from non-existent 'windspeed_10m' (always null)
//   pressure was read from precipitation
//
// Bug #3 regression: URL used 'minutely_15' instead of 'hourly'.
// The Open-Meteo historical-forecast API requires 'hourly' for date-range queries.

// We test unflatten indirectly by mocking fetch and checking the returned data shape.
// This covers bugs #1 and #3 together.

const MOCK_HOURLY_PAYLOAD = {
  hourly: {
    time:                ['2024-04-01T00:00', '2024-04-01T01:00'],
    temperature_2m:      [10.5, 11.0],
    dewpoint_2m:         [5.0,  5.5],
    relative_humidity_2m:[60,   62],
    precipitation:       [0.2,  0.0],   // Bug #1: must land in .precipitation
    wind_speed_10m:      [8.0,  9.0],   // Bug #1: must land in .windspeed
    wind_gusts_10m:      [12.0, 13.0],
    wind_direction_10m:  [270,  275],
    surface_pressure:    [1012, 1013],  // Bug #1: must land in .pressure
    weather_code:        [1,    0],
  },
};

const MOCK_URL_CAPTURE: string[] = [];

global.fetch = jest.fn(async (input: string | URL | Request) => {
  const url = input.toString();
  MOCK_URL_CAPTURE.push(url);
  return {
    ok: true,
    json: async () => MOCK_HOURLY_PAYLOAD,
    status: 200,
    statusText: 'OK',
  } as unknown as Response;
});

import { fetchHistorical } from '../src/services/openMeteoClient';

describe('openMeteoClient — field mapping (Bug #1)', () => {
  beforeEach(() => {
    MOCK_URL_CAPTURE.length = 0;
    (global.fetch as jest.Mock).mockClear();
  });

  it('maps precipitation from precipitation array (not surface_pressure)', async () => {
    const rows = await fetchHistorical(40.7, -74.0, '2024-04-01', '2024-04-01');
    // After the wrap-around shift, rows[0] is the last element of the original array.
    const row = rows.find((r) => String(r.time).includes('00:00')) ??
                rows.find((r) => String(r.time).includes('01:00'));
    expect(row?.precipitation).toBe(0.2);
  });

  it('maps windspeed from wind_speed_10m (not windspeed_10m which does not exist)', async () => {
    const rows = await fetchHistorical(40.7, -74.0, '2024-04-01', '2024-04-01');
    for (const row of rows) {
      expect(row.windspeed).not.toBeNull();
      expect(typeof row.windspeed).toBe('number');
    }
    const valuesObserved = rows.map((r) => r.windspeed);
    expect(valuesObserved).toContain(8.0);
  });

  it('maps pressure from surface_pressure (not precipitation)', async () => {
    const rows = await fetchHistorical(40.7, -74.0, '2024-04-01', '2024-04-01');
    const pressures = rows.map((r) => r.pressure);
    expect(pressures).toContain(1012);
    expect(pressures).toContain(1013);
    // Precipitation values (0.2 and 0.0) must NOT appear in pressure
    expect(pressures).not.toContain(0.2);
  });
});

describe('openMeteoClient — URL uses hourly (Bug #3)', () => {
  beforeEach(() => {
    MOCK_URL_CAPTURE.length = 0;
    (global.fetch as jest.Mock).mockClear();
  });

  it('requests hourly data, not minutely_15', async () => {
    await fetchHistorical(40.7, -74.0, '2024-04-01', '2024-04-01');
    expect(MOCK_URL_CAPTURE.length).toBeGreaterThan(0);
    const url = MOCK_URL_CAPTURE[0];
    expect(url).toContain('hourly=');
    expect(url).not.toContain('minutely_15');
  });
});
