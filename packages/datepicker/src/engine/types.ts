/**
 * A civil (time-zone-less) calendar date. `month` is 1-based: 1 = January,
 * 12 = December. Years are limited to the proleptic Gregorian range 1–9999.
 */
export interface PlainDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

/** Day of week where 0 = Sunday and 6 = Saturday (same as `Date#getDay`). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** An inclusive date range: both `start` and `end` are part of the selection. */
export interface DateRange {
  readonly start: PlainDate;
  readonly end: PlainDate;
}

/** A range that may still be open on either side, as used while picking. */
export interface PartialDateRange {
  readonly start: PlainDate | null;
  readonly end: PlainDate | null;
}

export interface MonthGridOptions {
  /** First day of the week. Defaults to Monday (1), following ISO 8601. */
  readonly weekStartsOn?: Weekday;
  /** Always return six weeks so the calendar height does not jump between months. */
  readonly fixedWeeks?: boolean;
}

export interface MonthGridWeek {
  readonly days: readonly PlainDate[];
  /** ISO 8601 week number of the first day in the row. */
  readonly weekNumber: number;
}
