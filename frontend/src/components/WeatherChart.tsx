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
import { useWind } from '../hooks/useWind';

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

interface DailyPoint {
  date: string;
  temperature: number;
  precipitation: number;
  humidity: number;
  windspeed: number;
  pressure: number;
  condition: number;
  displayTemp: number;
}

function aggregateByDay(data: WeatherPoint[], convert: (c: number) => number): DailyPoint[] {
  const byDate = new Map<string, WeatherPoint[]>();

  for (const pt of data) {
    const dateKey = pt.time_local.split(' ')[0] ?? pt.time.slice(0, 10);
    const bucket = byDate.get(dateKey) ?? [];
    bucket.push(pt);
    byDate.set(dateKey, bucket);
  }

  const avg = (arr: number[]) => arr.reduce((s, v) => s + v, 0) / arr.length;
  const mode = (arr: number[]) => {
    const freq = new Map<number, number>();
    for (const v of arr) freq.set(v, (freq.get(v) ?? 0) + 1);
    return [...freq.entries()].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  };

  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, pts]) => {
      const d = new Date(dateKey + 'T00:00:00');
      const temperature = avg(pts.map((p) => p.temperature));
      return {
        date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        temperature,
        precipitation: pts.reduce((s, p) => s + p.precipitation, 0),
        humidity: Math.round(avg(pts.map((p) => p.humidity))),
        windspeed: parseFloat(avg(pts.map((p) => p.windspeed)).toFixed(1)),
        pressure: Math.round(avg(pts.map((p) => p.pressure))),
        condition: mode(pts.map((p) => p.condition)),
        displayTemp: parseFloat(convert(temperature).toFixed(1)),
      };
    });
}

function CustomTooltip({ active, payload }: TooltipProps<number, string>) {
  const { convert, label } = useTemperature();
  const { convert: convertWind, label: windLabel } = useWind();

  if (!active || !payload || payload.length === 0) return null;

  const point = payload[0]?.payload as DailyPoint;
  if (!point) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-sm min-w-[180px]">
      <p className="font-semibold text-slate-700 mb-2">{point.date}</p>
      <div className="space-y-1 text-slate-600">
        <p>🌡 Avg {convert(point.temperature).toFixed(1)}{label}</p>
        <p>💧 Humidity: {point.humidity}%</p>
        <p>💨 Wind: {convertWind(point.windspeed).toFixed(1)} {windLabel}</p>
        <p>🌧 Precip: {point.precipitation.toFixed(1)} mm</p>
        <p>📊 Pressure: {point.pressure} hPa</p>
        <p>☁ {WMO_CODES[point.condition] ?? 'Unknown'}</p>
      </div>
    </div>
  );
}

export function WeatherChart({ data }: Props) {
  const { convert, label } = useTemperature();

  const chartData = aggregateByDay(data, convert);

  const temps = chartData.map((d) => d.displayTemp);
  const minTemp = Math.floor(Math.min(...temps)) - 2;
  const maxTemp = Math.ceil(Math.max(...temps)) + 2;

  return (
    <ResponsiveContainer width="100%" height={180}>
      <LineChart data={chartData} margin={{ top: 5, right: 16, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="date"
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
