import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useCurrentWeather } from '../hooks/useCurrentWeather';
import { useHistoricalWeather } from '../hooks/useHistoricalWeather';
import { useTemperature } from '../hooks/useTemperature';
import { useWind } from '../hooks/useWind';
import { WeatherChart } from './WeatherChart';

const WMO_CODES: Record<number, string> = {
  0: 'Clear', 1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Icy Fog',
  51: 'Light Drizzle', 53: 'Moderate Drizzle', 55: 'Dense Drizzle',
  61: 'Slight Rain', 63: 'Moderate Rain', 65: 'Heavy Rain',
  71: 'Slight Snow', 73: 'Moderate Snow', 75: 'Heavy Snow',
  80: 'Slight Showers', 81: 'Moderate Showers', 82: 'Violent Showers',
  95: 'Thunderstorm', 96: 'Thunderstorm w/ Hail', 99: 'Thunderstorm w/ Heavy Hail',
};

interface Props {
  cityId: number;
  cityName: string;
  onRemove: (id: number) => void;
}

function Skeleton() {
  return (
    <div className="animate-pulse flex gap-6 p-6">
      <div className="flex-shrink-0 space-y-3 w-36">
        <div className="h-4 bg-slate-200 rounded w-3/4" />
        <div className="h-10 bg-slate-200 rounded w-1/2" />
        <div className="h-3 bg-slate-200 rounded w-full" />
        <div className="h-3 bg-slate-200 rounded w-2/3" />
      </div>
      <div className="flex-1 bg-slate-100 rounded h-[180px]" />
    </div>
  );
}

export function CityCard({ cityId, cityName, onRemove }: Props) {
  const { data: current, loading: cLoading, error: cError } = useCurrentWeather(cityId);
  const { data: historical, loading: hLoading, error: hError } = useHistoricalWeather(cityId);
  const { convert, label } = useTemperature();
  const { convert: convertWind, label: windLabel } = useWind();

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: cityId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const loading = cLoading || hLoading;
  const error = cError || hError;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 bg-slate-50">
        <button
          {...attributes}
          {...listeners}
          className="text-slate-400 hover:text-slate-600 cursor-grab active:cursor-grabbing p-1 rounded"
          title="Drag to reorder"
          aria-label="Drag to reorder"
        >
          ⠿
        </button>
        <span className="text-sm font-semibold text-slate-700">{cityName}</span>
        <button
          onClick={() => onRemove(cityId)}
          className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded text-sm"
          title="Remove city"
          aria-label={`Remove ${cityName}`}
        >
          ✕
        </button>
      </div>

      {loading && <Skeleton />}

      {!loading && error && (
        <div className="p-6 flex items-start gap-3">
          <span className="text-2xl leading-none">⚠️</span>
          <div>
            <p className="text-sm font-medium text-slate-700">
              Weather data for {cityName} could not be loaded.
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {error.includes('500') ? 'The weather service returned an error (500).' : error}
              {' '}Please refresh to try again.
            </p>
          </div>
        </div>
      )}

      {!loading && !error && current && (
        <div className="flex gap-0 divide-x divide-slate-100">
          <div className="flex-shrink-0 w-44 p-5 flex flex-col justify-center">
            <p className="text-4xl font-bold text-slate-800 leading-none">
              {convert(current.temperature).toFixed(1)}
              <span className="text-xl font-normal text-slate-500 ml-1">{label}</span>
            </p>
            <p className="text-sm text-slate-500 mt-2">
              {WMO_CODES[current.condition] ?? 'Unknown'}
            </p>
            <div className="mt-3 space-y-1 text-xs text-slate-500">
              <p>💧 {current.humidity}% humidity</p>
              <p>💨 {convertWind(current.windspeed).toFixed(1)} {windLabel} wind</p>
              <p>🌧 {current.precipitation} mm precip</p>
            </div>
          </div>
          <div className="flex-1 p-3">
            {historical.length > 0 ? (
              <WeatherChart data={historical} />
            ) : (
              <div className="h-[180px] flex items-center justify-center text-sm text-slate-400">
                No historical data
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
