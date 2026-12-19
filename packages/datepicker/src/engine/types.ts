/**
 * A civil (time-zone-less) calendar date. `month` is 1-based: 1 = January,
 * 12 = December. Years are limited to the proleptic Gregorian range 1–9999.
 */
export interface PlainDate {
  /** Calendar year, 1–9999. */
  readonly year: number;
  /** Month of the year, 1 (January) to 12 (December). */
  readonly month: number;
  /** Day of the month, 1 to 28/29/30/31 depending on month and year. */
  readonly day: number;
}

/** Day of week where 0 = Sunday and 6 = Saturday (same as `Date#getDay`). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** An inclusive date range: both `start` and `end` are part of the selection. */
export interface DateRange {
  /** First day of the range (inclusive). */
  readonly start: PlainDate;
  /** Last day of the range (inclusive). */
  readonly end: PlainDate;
}

/** A range that may still be open on either side, as used while picking. */
export interface PartialDateRange {
  /** Selected start day, or `null` while nothing is selected. */
  readonly start: PlainDate | null;
  /** Selected end day, or `null` while the range is open. */
  readonly end: PlainDate | null;
}

/** Options accepted by `getMonthGrid`. */
export interface MonthGridOptions {
  /** First day of the week. Defaults to Monday (1), following ISO 8601. */
  readonly weekStartsOn?: Weekday;
  /** Always return six weeks so the calendar height does not jump between months. */
  readonly fixedWeeks?: boolean;
}

/** One seven-day row of a month grid. */
export interface MonthGridWeek {
  /** Consecutive days of the week, starting on the configured first day. */
  readonly days: readonly PlainDate[];
  /** ISO 8601 week number of the first day in the row. */
  readonly weekNumber: number;
}
