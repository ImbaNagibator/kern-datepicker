export interface EngineModuleDoc {
  /** Module key in generated/engine-api.json. */
  id: string;
  title: string;
  lead: string;
}

export interface EngineSection {
  id: string;
  title: string;
  intro: string;
  modules: EngineModuleDoc[];
  examples: Array<{ label: string; code: string }>;
}

export interface FormatTokenRow {
  token: string;
  meaning: string;
  en: string;
  ru: string;
}

/** Tokens for the reference date 2026-03-05 (a Thursday). */
export const FORMAT_TOKENS: FormatTokenRow[] = [
  { token: 'yyyy', meaning: 'Four-digit year', en: '2026', ru: '2026' },
  { token: 'yy', meaning: 'Two-digit year', en: '26', ru: '26' },
  { token: 'MMMM', meaning: 'Month name, wide (genitive with a day)', en: 'March', ru: 'марта' },
  { token: 'MMM', meaning: 'Month name, abbreviated', en: 'Mar', ru: 'мар.' },
  { token: 'MM', meaning: 'Month number, two digits', en: '03', ru: '03' },
  { token: 'M', meaning: 'Month number', en: '3', ru: '3' },
  { token: 'dd', meaning: 'Day of the month, two digits', en: '05', ru: '05' },
  { token: 'd', meaning: 'Day of the month', en: '5', ru: '5' },
  { token: 'EEEE', meaning: 'Weekday name, wide', en: 'Thursday', ru: 'четверг' },
  { token: 'EEE', meaning: 'Weekday name, abbreviated', en: 'Thu', ru: 'чт' },
  { token: 'EEEEE', meaning: 'Weekday name, narrow', en: 'T', ru: 'Ч' },
];

export const ENGINE_SECTIONS: EngineSection[] = [
  {
    id: 'types',
    title: 'Core types',
    intro:
      'Every function works on PlainDate — a civil date with no time zone and no time of day. That single decision is why arithmetic in the engine cannot be thrown off by daylight-saving transitions or by the clock of the machine running the code.',
    modules: [
      {
        id: 'types',
        title: 'Types',
        lead: 'The shapes shared by every module: dates, ranges, weekday values and month-grid options.',
      },
    ],
    examples: [],
  },
  {
    id: 'civil',
    title: 'Civil dates & arithmetic',
    intro:
      'Create and validate dates, compare them, move across days, months and years, and convert to and from native Date objects and YYYY-MM-DD strings. Month arithmetic clamps to the end of the target month, so 31 January plus one month is 28 or 29 February.',
    modules: [
      {
        id: 'civil',
        title: 'Civil dates',
        lead: 'Validated construction, epoch-day conversion, comparisons, arithmetic and boundary adapters.',
      },
    ],
    examples: [
      {
        label: 'civil-dates.ts',
        code: `import {
  addDays,
  addMonths,
  createPlainDate,
  differenceInDays,
  fromISODateString,
  plainDateFromDate,
  toISODateString,
} from '@kern-ui/datepicker';

const leapDay = createPlainDate(2024, 2, 29);
toISODateString(addDays(leapDay, 1)); // '2024-03-01'

addMonths(createPlainDate(2026, 1, 31), 1); // { year: 2026, month: 2, day: 28 }
addMonths(createPlainDate(2024, 1, 31), 1); // { year: 2024, month: 2, day: 29 }

differenceInDays(createPlainDate(2026, 3, 12), createPlainDate(2026, 3, 1)); // 11

fromISODateString('2026-03-12'); // { year: 2026, month: 3, day: 12 }
fromISODateString('2026-02-30'); // null — impossible date
fromISODateString('2026-3-12'); // null — strict YYYY-MM-DD

// Reads the local calendar date and ignores the time of day.
plainDateFromDate(new Date(2026, 2, 12, 23, 59)); // { year: 2026, month: 3, day: 12 }

createPlainDate(2025, 2, 29); // throws RangeError: Day must be between 1 and 28 …`,
      },
    ],
  },
  {
    id: 'calendar',
    title: 'Weeks, months & grids',
    intro:
      'Weekday lookup, week and month boundaries, inclusive day lists, ISO 8601 week numbering and the month grid a calendar renders. Weeks start on Monday by default; pass weekStartsOn to follow the locale or the user.',
    modules: [
      {
        id: 'calendar',
        title: 'Calendar helpers',
        lead: 'Weekday values (0 = Sunday … 6 = Saturday), boundaries, ISO weeks and rectangular month grids.',
      },
    ],
    examples: [
      {
        label: 'calendar.ts',
        code: `import {
  createPlainDate,
  eachDay,
  getISOWeekNumber,
  getISOWeekYear,
  getMonthGrid,
  getWeekday,
  startOfWeek,
} from '@kern-ui/datepicker';

getWeekday(createPlainDate(2026, 12, 19)); // 6 — Saturday

startOfWeek(createPlainDate(2026, 12, 19)); // Monday 14 December 2026
startOfWeek(createPlainDate(2026, 12, 19), 0); // Sunday 13 December 2026

getISOWeekNumber(createPlainDate(2021, 1, 1)); // 53
getISOWeekYear(createPlainDate(2021, 1, 1)); // 2020 — week 53 belongs to the previous year

const february = getMonthGrid(2024, 2, { fixedWeeks: true });
february.length; // 6 rows, so the calendar never changes height
february[0].days[0]; // { year: 2024, month: 1, day: 29 } — Monday before 1 February
february[0].weekNumber; // 5

eachDay(createPlainDate(2026, 12, 30), createPlainDate(2027, 1, 2)).length; // 4`,
      },
    ],
  },
  {
    id: 'format',
    title: 'Formatting & parsing',
    intro:
      'formatPlainDate renders a civil date with an explicit token pattern; parsePlainDate reads the same pattern back. Month and weekday names come from Intl for the requested locale — with genitive forms where the language needs them, such as Russian «12 марта 2026». Patterns are strict: unknown letter runs throw instead of leaking into the output. English (en-US) is the default locale.',
    modules: [
      {
        id: 'format',
        title: 'Formatting',
        lead: 'Tokens, quoted literals, localised names and weekday labels for calendar headers.',
      },
      {
        id: 'parse',
        title: 'Parsing',
        lead: 'Anchored, case-insensitive parsing of the same patterns. Impossible dates return null; malformed patterns throw RangeError.',
      },
    ],
    examples: [
      {
        label: 'format-and-parse.ts',
        code: `import {
  createPlainDate,
  formatPlainDate,
  getWeekdayLabels,
  parsePlainDate,
} from '@kern-ui/datepicker';

const date = createPlainDate(2026, 3, 12); // Thursday

formatPlainDate(date, 'EEEE, MMMM d, yyyy');
// 'Thursday, March 12, 2026'

formatPlainDate(date, "d MMMM yyyy 'г.'", { locale: 'ru-RU' });
// '12 марта 2026 г.'

formatPlainDate(date, 'd. MMMM yyyy', { locale: 'de-DE' });
// '12. März 2026'

parsePlainDate('12 марта 2026', 'd MMMM yyyy', { locale: 'ru-RU' });
// { year: 2026, month: 3, day: 12 }

parsePlainDate('31.02.2026', 'dd.MM.yyyy'); // null — impossible date
parsePlainDate('2026-3-12', 'yyyy-MM-dd'); // null — dd/MM require two digits

getWeekdayLabels({ weekStartsOn: 1 }).map((day) => day.label);
// ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']`,
      },
    ],
  },
  {
    id: 'presets',
    title: 'Presets',
    intro:
      'Ten ready-made ranges — from today and yesterday to this month and last year — computed from an explicit reference date so results are deterministic and testable. Week-based presets follow the first day of the week; all ranges are inclusive on both ends.',
    modules: [
      {
        id: 'presets',
        title: 'Presets',
        lead: 'Preset names, single-range lookup and ordered lists for a preset sidebar.',
      },
    ],
    examples: [
      {
        label: 'presets.ts',
        code: `import {
  PRESET_NAMES,
  createPlainDate,
  getPresetRange,
  getPresetRanges,
  toISODateString,
} from '@kern-ui/datepicker';

const today = createPlainDate(2026, 12, 19); // Saturday

const format = (range) =>
  [range.start, range.end].map(toISODateString).join(' … ');

format(getPresetRange('last7Days', today)); // '2026-12-13 … 2026-12-19'
format(getPresetRange('thisWeek', today)); // '2026-12-14 … 2026-12-20' — Monday to Sunday
format(getPresetRange('lastMonth', today)); // '2026-11-01 … 2026-11-30'
format(getPresetRange('thisYear', today)); // '2026-01-01 … 2026-12-19' — year to date

format(getPresetRange('thisWeek', today, { weekStartsOn: 0 })); // '2026-12-13 … 2026-12-19'

PRESET_NAMES; // ['today', 'yesterday', 'last7Days', 'last30Days', 'thisWeek', …]
getPresetRanges(today, ['thisMonth', 'today']).map((preset) => preset.name);
// ['thisMonth', 'today']`,
      },
    ],
  },
  {
    id: 'constraints',
    title: 'Constraints & selection',
    intro:
      'The rules a real picker needs: earliest and latest selectable dates, custom disabled days, minimum and maximum nights, ranges that cannot jump over an unavailable date, and the two-click selection state machine that swaps bounds when the second click lands earlier than the first.',
    modules: [
      {
        id: 'constraints',
        title: 'Constraints & range state',
        lead: 'Date limits, range validation with specific failure reasons, night counting, membership checks and selection transitions.',
      },
    ],
    examples: [
      {
        label: 'constraints.ts',
        code: `import {
  createPlainDate,
  isDateAllowed,
  nextRangeOnSelect,
  toISODateString,
  validateRange,
} from '@kern-ui/datepicker';

const booked = new Set(['2026-12-16']);
const limits = {
  min: createPlainDate(2026, 12, 1),
  max: createPlainDate(2027, 1, 31),
  isDateDisabled: (date) => booked.has(toISODateString(date)),
  minNights: 2,
  maxNights: 14,
};

const day = (value) => createPlainDate(2026, 12, value);

validateRange({ start: day(14), end: day(18) }, limits);
// { valid: false, reason: 'contains-disabled' } — 16 December is unavailable

validateRange({ start: day(18), end: day(21) }, limits);
// { valid: true }

validateRange({ start: day(18), end: day(19) }, limits);
// { valid: false, reason: 'too-short' } — one night, two required

isDateAllowed(day(16), limits); // false

// Two-click selection: the first click opens a range, the second completes it.
nextRangeOnSelect({ start: null, end: null }, day(19));
// { range: { start: 19 Dec, end: null }, complete: false }

nextRangeOnSelect({ start: day(19), end: null }, day(10));
// { range: { start: 10 Dec, end: 19 Dec }, complete: true } — bounds swap when picking earlier

nextRangeOnSelect({ start: day(10), end: day(19) }, day(25));
// { range: { start: 25 Dec, end: null }, complete: false } — a new selection starts`,
      },
    ],
  },
];
