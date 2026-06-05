import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import type { TooltipProps } from 'recharts';
import type { WeatherPoint } from '../types';
import { useTemperature } from '../hooks/useTemperature';

interface Props {
  data: WeatherPoint[];
}

const WMO_CODES: Record<number, string> = {
  0: 'Clear', 1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Icy Fog',
  51: 'Light Drizzle', 53: 'Moderate Drizzle', 55: 'Dense Drizzle',
  61: 'Slight Rain', 63: 'Moderate Rain', 65: 'Heavy Rain',
  71: 'Slight Snow', 73: 'Moderate Snow', 75: 'Heavy Snow',
  80: 'Slight Showers', 81: 'Moderate Showers', 82: 'Violent Showers',
  95: 'Thunderstorm', 96: 'Thunderstorm w/ Hail', 99: 'Thunderstorm w/ Heavy Hail',
};

function formatTime(timeLocal: string): string {
  // "2024-04-01 14:00" → "Apr 1"
  const parts = timeLocal.split(' ');
  if (!parts[0]) return timeLocal;
  const d = new Date(parts[0] + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function CustomTooltip({ active, payload }: TooltipProps<number, string>) {
  const { convert, label } = useTemperature();

  if (!active || !payload || payload.length === 0) return null;

  const point = payload[0]?.payload as WeatherPoint;
  if (!point) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-sm min-w-[180px]">
      <p className="font-semibold text-slate-700 mb-2">{point.time_local}</p>
      <div className="space-y-1 text-slate-600">
        <p>🌡 {convert(point.temperature).toFixed(1)}{label}</p>
        <p>💧 Humidity: {point.humidity}%</p>
        <p>💨 Wind: {point.windspeed} km/h</p>
        <p>🌧 Precip: {point.precipitation} mm</p>
        <p>📊 Pressure: {point.pressure} hPa</p>
        <p>☁ {WMO_CODES[point.condition] ?? 'Unknown'}</p>
      </div>
    </div>
  );
}

export function WeatherChart({ data }: Props) {
  const { convert, label } = useTemperature();

  const chartData = [...data]
    .sort((a, b) => a.time.localeCompare(b.time))
    .map((pt) => ({
      ...pt,
      displayTemp: parseFloat(convert(pt.temperature).toFixed(1)),
      label: formatTime(pt.time_local),
    }));

  const temps = chartData.map((d) => d.displayTemp);
  const minTemp = Math.floor(Math.min(...temps)) - 2;
  const maxTemp = Math.ceil(Math.max(...temps)) + 2;

  return (
    <ResponsiveContainer width="100%" height={180}>
      <LineChart data={chartData} margin={{ top: 5, right: 16, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          interval="preserveStartEnd"
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          domain={[minTemp, maxTemp]}
          tickFormatter={(v) => `${v}${label}`}
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          tickLine={false}
          axisLine={false}
          width={42}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="displayTemp"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#3b82f6' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
