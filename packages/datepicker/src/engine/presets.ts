import { endOfMonth, endOfWeek, startOfMonth, startOfWeek } from './calendar';
import { addDays, addMonths, createPlainDate } from './civil';
import type { DateRange, PlainDate, Weekday } from './types';

/** Presets understood by `getPresetRange`, in the order they are usually shown. */
export const PRESET_NAMES = [
  'today',
  'yesterday',
  'last7Days',
  'last30Days',
  'thisWeek',
  'lastWeek',
  'thisMonth',
  'lastMonth',
  'thisYear',
  'lastYear',
] as const;

export type PresetName = (typeof PRESET_NAMES)[number];

export interface PresetRangeOptions {
  /** First day of the week used by week-based presets. Defaults to Monday (1). */
  readonly weekStartsOn?: Weekday;
}

export interface NamedDateRange {
  readonly name: PresetName;
  readonly range: DateRange;
}

/**
 * Computes the range for a named preset relative to `today`. Every range is
 * inclusive on both ends.
 *
 * - `last7Days` / `last30Days` include today: 7 and 30 days respectively.
 * - `thisWeek` / `lastWeek` follow `weekStartsOn` (Monday by default).
 * - `thisYear` runs from 1 January to `today`; `lastYear` is the full previous year.
 */
export function getPresetRange(
  name: PresetName,
  today: PlainDate,
  options: PresetRangeOptions = {},
): DateRange {
  const weekStartsOn = options.weekStartsOn ?? 1;

  switch (name) {
    case 'today':
      return { start: today, end: today };
    case 'yesterday': {
      const yesterday = addDays(today, -1);
      return { start: yesterday, end: yesterday };
    }
    case 'last7Days':
      return { start: addDays(today, -6), end: today };
    case 'last30Days':
      return { start: addDays(today, -29), end: today };
    case 'thisWeek':
      return {
        start: startOfWeek(today, weekStartsOn),
        end: endOfWeek(today, weekStartsOn),
      };
    case 'lastWeek': {
      const start = addDays(startOfWeek(today, weekStartsOn), -7);
      return { start, end: addDays(start, 6) };
    }
    case 'thisMonth':
      return { start: startOfMonth(today), end: endOfMonth(today) };
    case 'lastMonth': {
      const start = addMonths(startOfMonth(today), -1);
      return { start, end: endOfMonth(start) };
    }
    case 'thisYear':
      return { start: createPlainDate(today.year, 1, 1), end: today };
    case 'lastYear':
      return {
        start: createPlainDate(today.year - 1, 1, 1),
        end: createPlainDate(today.year - 1, 12, 31),
      };
    default:
      throw new RangeError(`Unknown preset "${String(name)}".`);
  }
}

/** Computes several presets at once, preserving the order of `names` (`PRESET_NAMES` by default). */
export function getPresetRanges(
  today: PlainDate,
  names: readonly PresetName[] = PRESET_NAMES,
  options: PresetRangeOptions = {},
): NamedDateRange[] {
  return names.map((name) => ({ name, range: getPresetRange(name, today, options) }));
}
