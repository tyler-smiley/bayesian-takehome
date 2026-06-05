import { createContext, useContext } from 'react';
import type { TemperatureUnit } from '../types';

export interface TemperatureContextValue {
  unit: TemperatureUnit;
  convert: (celsius: number) => number;
  label: string;
}

export const TemperatureContext = createContext<TemperatureContextValue>({
  unit: 'C',
  convert: (c) => c,
  label: '°C',
});

export function useTemperature(): TemperatureContextValue {
  return useContext(TemperatureContext);
}
