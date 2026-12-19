import { getWeekdayOrder } from './calendar';
import { tokenizePattern, type FormatToken } from './tokens';
import type { PlainDate, Weekday } from './types';
import { utcReferenceDate } from './utc';

export type { FormatToken } from './tokens';

/**
 * Locale used when none is passed. A fixed default keeps server and client
 * renders identical; pass the user's locale explicitly when localising.
 */
export const DEFAULT_LOCALE = 'en-US';

/** Options accepted by `formatPlainDate`. */
export interface FormatOptions {
  /** BCP 47 language tag, for example `ru-RU` or `de-DE`. @default 'en-US' */
  readonly locale?: string;
}

/** Length of a localised weekday label: `long` ("Monday"), `short` ("Mon") or `narrow` ("M"). */
export type WeekdayLabelStyle = 'long' | 'short' | 'narrow';

/** Options accepted by `getWeekdayLabels`. */
export interface WeekdayLabelsOptions {
  /** BCP 47 language tag. @default 'en-US' */
  readonly locale?: string;
  /** `short` ("Mon"), `long` ("Monday") or `narrow` ("M"). @default 'short' */
  readonly style?: WeekdayLabelStyle;
  /** First day of the week. Defaults to Monday (1). */
  readonly weekStartsOn?: Weekday;
}

/** A weekday value paired with its localised label. */
export interface WeekdayLabel {
  /** Day of the week the label belongs to (0 = Sunday). */
  readonly weekday: Weekday;
  /** Localised text, for example "Mon" or "пн". */
  readonly label: string;
}

const WEEKDAY_STYLES: Record<WeekdayLabelStyle, 'long' | 'short' | 'narrow'> = {
  long: 'long',
  short: 'short',
  narrow: 'narrow',
};

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
    formatterCache.set(key, formatter);
  }
  return formatter;
}

function formatPart(
  locale: string,
  reference: Date,
  options: Intl.DateTimeFormatOptions,
  partType: Intl.DateTimeFormatPartTypes,
): string {
  const parts = getFormatter(locale, options).formatToParts(reference);
  return parts.find((part) => part.type === partType)?.value ?? '';
}

/** Names are formatted with a day present so languages with a genitive case (Russian "марта") use it. */
const NAMED_TOKENS: Partial<
  Record<FormatToken, { options: Intl.DateTimeFormatOptions; part: Intl.DateTimeFormatPartTypes }>
> = {
  MMMM: { options: { day: 'numeric', month: 'long' }, part: 'month' },
  MMM: { options: { day: 'numeric', month: 'short' }, part: 'month' },
  EEEE: { options: { weekday: 'long' }, part: 'weekday' },
  EEE: { options: { weekday: 'short' }, part: 'weekday' },
  EEEEE: { options: { weekday: 'narrow' }, part: 'weekday' },
};

function formatToken(token: FormatToken, date: PlainDate, locale: string, reference: Date): string {
  switch (token) {
    case 'yyyy':
      return String(date.year).padStart(4, '0');
    case 'yy':
      return String(date.year % 100).padStart(2, '0');
    case 'MM':
      return String(date.month).padStart(2, '0');
    case 'M':
      return String(date.month);
    case 'dd':
      return String(date.day).padStart(2, '0');
    case 'd':
      return String(date.day);
    default: {
      const named = NAMED_TOKENS[token];
      return named ? formatPart(locale, reference, named.options, named.part) : token;
    }
  }
}

/**
 * Formats a civil date with a token pattern such as `d MMMM yyyy` or
 * `EEEE, MMM d`. Supported tokens: `yyyy`, `yy`, `MMMM`, `MMM`, `MM`, `M`,
 * `dd`, `d`, `EEEE`, `EEE`, `EEEEE`. Wrap literal text in single quotes:
 * `d MMMM yyyy 'г.'`.
 *
 * Numeric tokens always use Latin digits and the pattern's punctuation;
 * month and weekday names come from `Intl` for the requested locale.
 *
 * @throws RangeError for unsupported tokens, unterminated quotes or an invalid locale.
 */
export function formatPlainDate(
  date: PlainDate,
  pattern: string,
  options: FormatOptions = {},
): string {
  const locale = options.locale ?? DEFAULT_LOCALE;
  // Resolve the locale up front so an invalid tag fails fast, even for numeric-only patterns.
  getFormatter(locale, { year: 'numeric' });

  const reference = utcReferenceDate(date.year, date.month, date.day);
  let output = '';

  for (const part of tokenizePattern(pattern)) {
    output +=
      part.type === 'literal' ? part.value : formatToken(part.value, date, locale, reference);
  }

  return output;
}

/**
 * Localised weekday labels in display order, ready for a calendar header.
 * The order follows `weekStartsOn` (Monday by default).
 */
export function getWeekdayLabels(options: WeekdayLabelsOptions = {}): WeekdayLabel[] {
  const { locale = DEFAULT_LOCALE, style = 'short', weekStartsOn = 1 } = options;
  const intlWeekday = WEEKDAY_STYLES[style];

  // 2024-01-07 is a Sunday, so 7 + weekday lands on the requested day of that week.
  return getWeekdayOrder(weekStartsOn).map((weekday) => ({
    weekday,
    label: formatPart(
      locale,
      utcReferenceDate(2024, 1, 7 + weekday),
      { weekday: intlWeekday },
      'weekday',
    ),
  }));
}
