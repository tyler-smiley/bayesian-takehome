import { config } from '../config';

/** Fixed UTC offsets per IANA timezone. */
const STANDARD_OFFSETS: Record<string, number> = {
  'America/New_York':    -5,
  'America/Chicago':     -6,
  'America/Denver':      -7,
  'America/Phoenix':     -7,
  'America/Los_Angeles': -8,
  'America/Anchorage':   -9,
  'America/Adak':        -10,
  'Pacific/Honolulu':    -10,
  'America/Sao_Paulo':   -3,
  'Europe/London':        0,
  'Europe/Paris':         1,
  'Europe/Berlin':        1,
  'Europe/Moscow':        3,
  'Asia/Dubai':           4,
  'Asia/Kolkata':         5,
  'Asia/Shanghai':        8,
  'Asia/Tokyo':           9,
  'Australia/Sydney':     10,
};

/**
 * Returns the UTC hour offset for an IANA timezone name.
 * Falls back to 0 for unknown zones.
 */
export function getUtcOffset(timezone: string): number {
  return STANDARD_OFFSETS[timezone] ?? 0;
}

/**
 * Computes the local time string for a UTC timestamp and station ID.
 * Returns a string in the format "YYYY-MM-DD HH:MM".
 */
export function toLocalTimeString(utcTimestamp: string, stationId: number): string {
  const timezone = config.TIMEZONE_MAP[stationId] ?? 'UTC';
  const offset = getUtcOffset(timezone);

  // Manual date parsing -- handles "YYYY-MM-DD HH:MM" without Date constructor
  // locale edge-cases.
  const datePart = utcTimestamp.slice(0, 10);
  const timePart = utcTimestamp.slice(11) || '00:00';
  const colonIdx = timePart.indexOf(':');
  const hh = parseInt(timePart.slice(0, colonIdx), 10);
  const mm = timePart.slice(colonIdx + 1);

  const localHour = hh + offset;

  let localDate = datePart;
  let adjustedHour = localHour;

  if (localHour < 0) {
    adjustedHour = localHour + 24;
    const [y, mo, d] = datePart.split('-').map(Number);
    const prev = new Date(Date.UTC(y, mo - 1, d - 1));
    localDate = prev.toISOString().slice(0, 10);
  } else if (localHour >= 24) {
    adjustedHour = localHour - 24;
    const [y, mo, d] = datePart.split('-').map(Number);
    const next = new Date(Date.UTC(y, mo - 1, d + 1));
    localDate = next.toISOString().slice(0, 10);
  }

  const paddedHour = String(adjustedHour).padStart(2, '0');
  return `${localDate} ${paddedHour}:${mm}`;
}
