import { CURRENCY } from '@/config/constants';

const LOCALE = 'en-US';

const currency = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: CURRENCY });
const wholeCurrency = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
  maximumFractionDigits: 0,
});
const compactCurrency = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
  notation: 'compact',
  maximumFractionDigits: 1,
});
const number = new Intl.NumberFormat(LOCALE);
const date = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' });
const dayAndTime = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
});
const relative = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' });

/** $1,234.50 */
export const formatCurrency = (value: number) => currency.format(value);
/** $1,235 */
export const formatWholeCurrency = (value: number) => wholeCurrency.format(value);
/** $1.2K, for axes */
export const formatCompactCurrency = (value: number) => compactCurrency.format(value);
export const formatNumber = (value: number) => number.format(value);
/** Apr 3, 2026 */
export const formatDate = (value: string) => date.format(new Date(value));
/** Apr 3, 2:15 PM */
export const formatDayAndTime = (value: string) => dayAndTime.format(new Date(value));

// ─── Months ───────────────────────────────────────────────────────────────────
// Months are written as "2026-04" and are always in UTC, like on the server.

const monthFormat = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', ...options });
  return (month: string) => format.format(new Date(`${month}-01T00:00:00Z`));
};
/** Apr */
export const formatMonth = monthFormat({ month: 'short' });
/** April 2026 */
export const formatLongMonth = monthFormat({ month: 'long', year: 'numeric' });

// ─── Days ─────────────────────────────────────────────────────────────────────

const DAY = 24 * 60 * 60 * 1000;

function daysFromToday(value: string): number {
  const startOf = (moment: Date) => new Date(moment).setHours(0, 0, 0, 0);
  return Math.round((startOf(new Date(value)) - startOf(new Date())) / DAY);
}

/** Today, Tomorrow, Yesterday, In 4 days, 3 days ago, or the date when it is further away. */
export function formatDueDate(value: string): string {
  const days = daysFromToday(value);
  if (Math.abs(days) > 7) return formatDate(value);
  const text = relative.format(days, 'day');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** 5 minutes ago, 3 hours ago, yesterday, or the date when it is further back. */
export function formatTimeAgo(value: string): string {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return relative.format(-minutes, 'minute');
  if (minutes < 24 * 60) return relative.format(-Math.round(minutes / 60), 'hour');
  const days = -daysFromToday(value);
  return days <= 7 ? relative.format(-days, 'day') : formatDate(value);
}

/** The value of a date field: a local date such as "2026-04-03". */
export function toDateInput(value: string | null | undefined): string {
  if (!value) return '';
  const day = new Date(value);
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
}

/** The end of the chosen day in the visitor's time zone, so a task is not late on its due date. */
export const fromDateInput = (value: string) =>
  value ? new Date(`${value}T23:59:59`).toISOString() : null;
