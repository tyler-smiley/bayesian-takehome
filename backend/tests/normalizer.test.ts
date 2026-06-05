import { normalizePoint } from '../src/services/normalizer';

// Bug #2 regression: humidity must be treated as a number (0-100%), not an enum.
// Before the fix, humidity: { type: 'enum', codes: WMO_CODES } caused any valid
// humidity value (e.g. 75) to be discarded if it wasn't in the WMO codes map,
// returning 0 for every observation.
describe('normalizePoint — humidity', () => {
  it('passes humidity through as a number', () => {
    const raw = {
      time: '2024-04-01T00:00:00',
      temperature: 10,
      dewpoint: 5,
      humidity: 75,
      precipitation: 0,
      windspeed: 9,
      peakgust: 12,
      winddirection: 270,
      pressure: 1013,
      condition: 1,
    };
    const point = normalizePoint(raw, raw.time, '2024-04-01 00:00');
    expect(point.humidity).toBe(75);
  });

  it('defaults humidity to 0 when missing', () => {
    const raw = {
      time: '2024-04-01T00:00:00',
      temperature: 10,
      dewpoint: 5,
      precipitation: 0,
      windspeed: 9,
      peakgust: 12,
      winddirection: 270,
      pressure: 1013,
      condition: 0,
    };
    const point = normalizePoint(raw as Parameters<typeof normalizePoint>[0], raw.time, '2024-04-01 00:00');
    expect(point.humidity).toBe(0);
  });

  it('does not map humidity values through the WMO code table', () => {
    // Before the fix, humidity=63 would map to "Moderate Rain" (code 63 in WMO table)
    // and return the code number 63. Now it returns the raw number directly.
    const raw = {
      time: '2024-04-01T00:00:00',
      temperature: 15,
      dewpoint: 8,
      humidity: 63,
      precipitation: 0,
      windspeed: 5,
      peakgust: 8,
      winddirection: 90,
      pressure: 1010,
      condition: 0,
    };
    const point = normalizePoint(raw, raw.time, '2024-04-01 00:00');
    expect(point.humidity).toBe(63);
    // condition field should still map WMO codes
    expect(point.condition).toBe(0);
  });
});

describe('normalizePoint — condition field', () => {
  it('normalizes known WMO weather codes', () => {
    const raw = {
      time: '2024-04-01T00:00:00',
      temperature: 10,
      dewpoint: 5,
      humidity: 50,
      precipitation: 0,
      windspeed: 5,
      peakgust: 8,
      winddirection: 180,
      pressure: 1012,
      condition: 95,
    };
    const point = normalizePoint(raw, raw.time, '2024-04-01 00:00');
    expect(point.condition).toBe(95);
  });

  it('defaults condition to 0 for unknown WMO codes', () => {
    const raw = {
      time: '2024-04-01T00:00:00',
      temperature: 10,
      dewpoint: 5,
      humidity: 50,
      precipitation: 0,
      windspeed: 5,
      peakgust: 8,
      winddirection: 180,
      pressure: 1012,
      condition: 999,
    };
    const point = normalizePoint(raw, raw.time, '2024-04-01 00:00');
    expect(point.condition).toBe(0);
  });
});

describe('normalizePoint — numeric fields', () => {
  it('normalizes all numeric weather fields correctly', () => {
    const raw = {
      time: '2024-04-01T00:00:00',
      temperature: 12.2,
      dewpoint: 7.9,
      humidity: 75,
      precipitation: 0.1,
      windspeed: 9.3,
      peakgust: 16.7,
      winddirection: 270,
      pressure: 1016,
      condition: 4,
    };
    const point = normalizePoint(raw, raw.time, '2024-04-01 00:00');
    expect(point.temperature).toBe(12.2);
    expect(point.dewpoint).toBe(7.9);
    expect(point.humidity).toBe(75);
    expect(point.precipitation).toBe(0.1);
    expect(point.windspeed).toBe(9.3);
    expect(point.peakgust).toBe(16.7);
    expect(point.winddirection).toBe(270);
    expect(point.pressure).toBe(1016);
  });
});
