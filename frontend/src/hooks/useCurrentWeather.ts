import { useState, useEffect } from 'react';
import type { WeatherPoint } from '../types';
import { fetchCurrent } from '../api/client';

interface State {
  data: WeatherPoint | null;
  loading: boolean;
  error: string | null;
}

export function useCurrentWeather(cityId: number): State {
  const [state, setState] = useState<State>({ data: null, loading: true, error: null });

  useEffect(() => {
    let cancelled = false;
    setState({ data: null, loading: true, error: null });

    fetchCurrent(cityId)
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setState({ data: null, loading: false, error: (err as Error).message });
      });

    return () => { cancelled = true; };
  }, [cityId]);

  return state;
}
