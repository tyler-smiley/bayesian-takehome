import { useState, useEffect } from 'react';
import type { WeatherPoint } from '../types';
import { fetchHistorical } from '../api/client';

interface State {
  data: WeatherPoint[];
  loading: boolean;
  error: string | null;
}

export function useHistoricalWeather(cityId: number): State {
  const [state, setState] = useState<State>({ data: [], loading: true, error: null });

  useEffect(() => {
    let cancelled = false;
    setState({ data: [], loading: true, error: null });

    fetchHistorical(cityId)
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setState({ data: [], loading: false, error: (err as Error).message });
      });

    return () => { cancelled = true; };
  }, [cityId]);

  return state;
}
