import { createContext, useContext } from 'react';
import type { WindUnit } from '../types';

export interface WindContextValue {
  unit: WindUnit;
  convert: (kmh: number) => number;
  label: string;
}

export const WindContext = createContext<WindContextValue>({
  unit: 'kmh',
  convert: (k) => k,
  label: 'km/h',
});

export function useWind(): WindContextValue {
  return useContext(WindContext);
}
