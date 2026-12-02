/** Shared display helpers for the agent dashboard. Times render in East Africa Time. */

export const EMPTY = '—';

export function formatEatClock(iso: string, hour12: boolean): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return EMPTY;

  const formatted = new Intl.DateTimeFormat(hour12 ? 'en-US' : 'en-GB', {
    timeZone: 'Africa/Addis_Ababa',
    hour: hour12 ? 'numeric' : '2-digit',
    minute: '2-digit',
    hour12,
  }).format(date);

  return formatted.replace(/[\u202f\u00a0]/g, ' ');
}

/**
 * 15 → "15 minute", 60 → "1 hour", 90 → "1 hour 30 minute", 120 → "2 hour".
 * Matches the activity-feed wording the API already returns.
 */
export function formatDurationPhrase(minutes: number | null | undefined): string | null {
  if (minutes == null || minutes <= 0) return null;

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  if (hours === 0) return `${minutes} minute`;
  if (remainder === 0) return `${hours} hour`;
  return `${hours} hour ${remainder} minute`;
}

export function isSameEatDay(iso: string, now = new Date()): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;

  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Addis_Ababa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  return fmt.format(date) === fmt.format(now);
}

export function sessionStartIso(liveUntil: string, durationMinutes: number): string | null {
  const end = new Date(liveUntil).getTime();
  if (Number.isNaN(end) || durationMinutes <= 0) return null;
  return new Date(end - durationMinutes * 60_000).toISOString();
}
