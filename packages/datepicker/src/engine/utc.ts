/**
 * Reference `Date` at noon UTC for a civil date. Formatting operates on UTC
 * parts with an explicit `timeZone: 'UTC'`, and noon keeps the calendar day
 * away from any historic midnight offset changes in the data tables.
 */
export function utcReferenceDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(12, 0, 0, 0);
  return date;
}
