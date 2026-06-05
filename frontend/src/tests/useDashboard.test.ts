import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDashboard } from '../hooks/useDashboard';

// jsdom's localStorage in vitest doesn't implement the full Storage API,
// so we provide a simple in-memory mock.
const store: Record<string, string> = {};
const localStorageMock = {
  getItem: (key: string) => store[key] ?? null,
  setItem: (key: string, value: string) => { store[key] = value; },
  removeItem: (key: string) => { delete store[key]; },
  clear: () => { Object.keys(store).forEach((k) => delete store[k]); },
};
vi.stubGlobal('localStorage', localStorageMock);

describe('useDashboard', () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  it('starts empty when localStorage is blank', () => {
    const { result } = renderHook(() => useDashboard());
    expect(result.current.cityIds).toEqual([]);
  });

  it('loads persisted city IDs from localStorage', () => {
    localStorage.setItem('dashboard-cities', JSON.stringify([3, 5]));
    const { result } = renderHook(() => useDashboard());
    expect(result.current.cityIds).toEqual([3, 5]);
  });

  it('addCity appends a city ID and persists', () => {
    const { result } = renderHook(() => useDashboard());
    act(() => result.current.addCity(1));
    expect(result.current.cityIds).toEqual([1]);
    expect(JSON.parse(localStorage.getItem('dashboard-cities') ?? '[]')).toEqual([1]);
  });

  it('addCity is idempotent — does not duplicate existing cities', () => {
    const { result } = renderHook(() => useDashboard());
    act(() => result.current.addCity(2));
    act(() => result.current.addCity(2));
    expect(result.current.cityIds).toEqual([2]);
  });

  it('removeCity removes the specified city and persists', () => {
    localStorage.setItem('dashboard-cities', JSON.stringify([1, 2, 3]));
    const { result } = renderHook(() => useDashboard());
    act(() => result.current.removeCity(2));
    expect(result.current.cityIds).toEqual([1, 3]);
    expect(JSON.parse(localStorage.getItem('dashboard-cities') ?? '[]')).toEqual([1, 3]);
  });

  it('removeCity is a no-op for an ID that was never added', () => {
    localStorage.setItem('dashboard-cities', JSON.stringify([1]));
    const { result } = renderHook(() => useDashboard());
    act(() => result.current.removeCity(99));
    expect(result.current.cityIds).toEqual([1]);
  });

  it('reorderCities replaces the list order and persists', () => {
    localStorage.setItem('dashboard-cities', JSON.stringify([1, 2, 3]));
    const { result } = renderHook(() => useDashboard());
    act(() => result.current.reorderCities([3, 1, 2]));
    expect(result.current.cityIds).toEqual([3, 1, 2]);
    expect(JSON.parse(localStorage.getItem('dashboard-cities') ?? '[]')).toEqual([3, 1, 2]);
  });

  it('gracefully handles corrupt localStorage data', () => {
    localStorage.setItem('dashboard-cities', 'not-json{{{');
    const { result } = renderHook(() => useDashboard());
    expect(result.current.cityIds).toEqual([]);
  });
});
