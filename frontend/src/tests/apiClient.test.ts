import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchStations, fetchCurrent, fetchHistorical } from '../api/client';

const mockStation = { id: 1, name: 'New York, NY' };
const mockWeatherPoint = {
  time: '2024-04-15 18:00:00',
  time_local: '2024-04-15 14:00',
  temperature: 18.5,
  dewpoint: 10.0,
  humidity: 55,
  precipitation: 0,
  windspeed: 12,
  peakgust: 18,
  winddirection: 220,
  pressure: 1014,
  condition: 1,
};

function mockFetch(payload: unknown, ok = true, status = 200) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({
    ok,
    status,
    json: () => Promise.resolve(payload),
  }));
}

describe('fetchStations', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('fetches /api/stations and returns the array', async () => {
    mockFetch([mockStation]);
    const result = await fetchStations();
    expect(result).toEqual([mockStation]);
    expect(vi.mocked(fetch)).toHaveBeenCalledWith('/api/stations');
  });

  it('throws when the server responds with an error status', async () => {
    mockFetch(null, false, 500);
    await expect(fetchStations()).rejects.toThrow('API error 500');
  });
});

describe('fetchCurrent', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('fetches /api/current/:id and returns weather point', async () => {
    mockFetch(mockWeatherPoint);
    const result = await fetchCurrent(1);
    expect(result).toEqual(mockWeatherPoint);
    expect(vi.mocked(fetch)).toHaveBeenCalledWith('/api/current/1');
  });

  it('throws for a 404 response', async () => {
    mockFetch({ error: 'City not found' }, false, 404);
    await expect(fetchCurrent(99)).rejects.toThrow('API error 404');
  });
});

describe('fetchHistorical', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('fetches /api/historical/:id and returns an array', async () => {
    mockFetch([mockWeatherPoint]);
    const result = await fetchHistorical(1);
    expect(result).toEqual([mockWeatherPoint]);
    expect(vi.mocked(fetch)).toHaveBeenCalledWith('/api/historical/1');
  });
});
