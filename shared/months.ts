/**
 * Months are written as "2026-04" and are always counted in UTC, so the server, the database and
 * the browser agree on where a month starts.
 */
export const monthKey = (date: Date) => date.toISOString().slice(0, 7);

/** The first moment of the month that is `offset` months away from the one `date` is in. */
export const startOfMonth = (date: Date, offset = 0) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1));

/** The last `count` full months, oldest first. The current month is left out: it is not over yet. */
export const lastFullMonths = (count: number, now = new Date()) =>
  Array.from({ length: count }, (_, i) => monthKey(startOfMonth(now, i - count)));

/** Change in percent with one decimal, or null when there is nothing to compare with. */
export const change = (current: number, previous: number): number | null => {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
};
