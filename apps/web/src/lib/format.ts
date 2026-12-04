const compactFormatter = new Intl.NumberFormat('pt-BR', {
  notation: 'compact',
  maximumFractionDigits: 1,
});
const relativeFormatter = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });

/** 1200000 → "1,2 mi"; 3400 → "3,4 mil". */
export function formatCompactNumber(value: number): string {
  return compactFormatter.format(value);
}

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

export function formatRelativeTime(isoDate: string, now: Date = new Date()): string {
  const diff = new Date(isoDate).getTime() - now.getTime();
  const abs = Math.abs(diff);
  if (abs < MINUTE_MS) return 'agora';
  if (abs < HOUR_MS) return relativeFormatter.format(Math.round(diff / MINUTE_MS), 'minute');
  if (abs < DAY_MS) return relativeFormatter.format(Math.round(diff / HOUR_MS), 'hour');
  return relativeFormatter.format(Math.round(diff / DAY_MS), 'day');
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase() || '?';
}

export function firstNameOf(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}
