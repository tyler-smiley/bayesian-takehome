import { useEffect, useState } from 'react';
import { useDashboard } from './hooks/useDashboard';
import { TemperatureContext } from './hooks/useTemperature';
import { WindContext } from './hooks/useWind';
import { Dashboard } from './components/Dashboard';
import { AddCityModal } from './components/AddCityModal';
import type { Station, TemperatureUnit, WindUnit } from './types';
import { fetchStations } from './api/client';

function toFahrenheit(c: number): number {
  return (c * 9) / 5 + 32;
}

function toMph(kmh: number): number {
  return kmh * 0.621371;
}

export default function App() {
  const { cityIds, addCity, removeCity, reorderCities } = useDashboard();
  const [showModal, setShowModal] = useState(false);
  const [stations, setStations] = useState<Station[]>([]);
  const [unit, setUnit] = useState<TemperatureUnit>(
    () => (localStorage.getItem('temperature-unit') as TemperatureUnit) ?? 'C'
  );
  const [windUnit, setWindUnit] = useState<WindUnit>(
    () => (localStorage.getItem('wind-unit') as WindUnit) ?? 'kmh'
  );

  useEffect(() => {
    fetchStations().then(setStations).catch(console.error);
  }, []);

  const tempContext = {
    unit,
    convert: unit === 'F' ? toFahrenheit : (c: number) => c,
    label: unit === 'F' ? '°F' : '°C',
  };

  const windContext = {
    unit: windUnit,
    convert: windUnit === 'mph' ? toMph : (k: number) => k,
    label: windUnit === 'mph' ? 'mph' : 'km/h',
  };

  return (
    <TemperatureContext.Provider value={tempContext}>
    <WindContext.Provider value={windContext}>
      <div className="min-h-screen bg-slate-100">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🌤</span>
              <h1 className="text-lg font-bold text-slate-800 tracking-tight">
                Weather Dashboard
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setWindUnit((u) => {
                  const next = u === 'kmh' ? 'mph' : 'kmh';
                  localStorage.setItem('wind-unit', next);
                  return next;
                })}
                className="px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                title="Toggle wind speed unit"
              >
                💨 {windUnit === 'kmh' ? 'km/h' : 'mph'}
              </button>
              <button
                onClick={() => setUnit((u) => {
                  const next = u === 'C' ? 'F' : 'C';
                  localStorage.setItem('temperature-unit', next);
                  return next;
                })}
                className="px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                title="Toggle temperature unit"
              >
                🌡 °{unit === 'C' ? 'C' : 'F'}
              </button>
              <button
                onClick={() => setShowModal(true)}
                className="px-3 py-1.5 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                + Add City
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 py-6">
          <Dashboard
            cityIds={cityIds}
            stations={stations}
            onRemove={removeCity}
            onReorder={reorderCities}
          />
        </main>

        {showModal && (
          <AddCityModal
            addedCityIds={cityIds}
            onAdd={addCity}
            onClose={() => setShowModal(false)}
          />
        )}
      </div>
    </WindContext.Provider>
    </TemperatureContext.Provider>
  );
}
