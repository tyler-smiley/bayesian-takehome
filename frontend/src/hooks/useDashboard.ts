import { useState, useCallback } from 'react';

const STORAGE_KEY = 'dashboard-cities';

function loadCities(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as number[];
    }
  } catch {
    // ignore
  }
  return [];
}

function saveCities(ids: number[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export function useDashboard() {
  const [cityIds, setCityIds] = useState<number[]>(loadCities);

  const addCity = useCallback((id: number) => {
    setCityIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      saveCities(next);
      return next;
    });
  }, []);

  const removeCity = useCallback((id: number) => {
    setCityIds((prev) => {
      const next = prev.filter((c) => c !== id);
      saveCities(next);
      return next;
    });
  }, []);

  const reorderCities = useCallback((newOrder: number[]) => {
    setCityIds(newOrder);
    saveCities(newOrder);
  }, []);

  return { cityIds, addCity, removeCity, reorderCities };
}
