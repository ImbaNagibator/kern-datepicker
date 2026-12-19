import { createPlainDate, isValidPlainDate } from './civil';
import { DEFAULT_LOCALE } from './format';
import { tokenizePattern, type FormatToken } from './tokens';
import type { PlainDate } from './types';
import { utcReferenceDate } from './utc';

/** Options accepted by `parsePlainDate`. */
export interface ParseOptions {
  /** BCP 47 language tag used to recognise month and weekday names. @default 'en-US' */
  readonly locale?: string;
}

type ValueKind = 'year' | 'month' | 'day' | 'weekday';

interface PatternGroup {
  readonly kind: ValueKind;
  readonly token: FormatToken;
  readonly names?: ReadonlyMap<string, number>;
}

interface CompiledPattern {
  readonly regex: RegExp;
  readonly groups: readonly PatternGroup[];
}

const KIND_BY_TOKEN: Record<FormatToken, ValueKind> = {
  yyyy: 'year',
  yy: 'year',
  MMMM: 'month',
  MMM: 'month',
  MM: 'month',
  M: 'month',
  dd: 'day',
  d: 'day',
  EEEE: 'weekday',
  EEE: 'weekday',
  EEEEE: 'weekday',
};

/**
 * Two-digit years below 70 map to the 2000s and the rest to the 1900s,
 * following the POSIX pivot: 69 → 2069, 70 → 1970, 99 → 1999.
 */
const YEAR_PIVOT = 70;

const NUMERIC_SOURCES: Partial<Record<FormatToken, string>> = {
  yyyy: '(\\d{4})',
  yy: '(\\d{2})',
  MM: '(0[1-9]|1[0-2])',
  M: '(0?[1-9]|1[0-2])',
  dd: '(0[1-9]|[12]\\d|3[01])',
  d: '(0?[1-9]|[12]\\d|3[01])',
};

const MONTH_STYLE: Partial<Record<FormatToken, 'long' | 'short'>> = {
  MMMM: 'long',
  MMM: 'short',
};

const WEEKDAY_STYLE: Partial<Record<FormatToken, 'long' | 'short' | 'narrow'>> = {
  EEEE: 'long',
  EEE: 'short',
  EEEEE: 'narrow',
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeName(value: string): string {
  return value.trim().toLowerCase().replace(/\.+$/u, '').replace(/\s+/gu, ' ');
}

function nameSource(name: string): string {
  return escapeRegExp(name).replace(/ /g, '\\s+');
}

function alternationSource(names: Iterable<string>): string {
  // Longest first so "марта" is tried before "март".
  return [...names]
    .sort((a, b) => b.length - a.length)
    .map(nameSource)
    .join('|');
}

const monthNamesCache = new Map<string, ReadonlyMap<string, number>>();

function getMonthNames(locale: string, style: 'long' | 'short'): ReadonlyMap<string, number> {
  const key = `${locale}|${style}`;
  const cached = monthNamesCache.get(key);
  if (cached) return cached;

  const names = new Map<string, number>();
  // Accept both the form used with a day ("12 марта") and the standalone form ("март").
  const optionSets: Intl.DateTimeFormatOptions[] = [
    { day: 'numeric', month: style },
    { month: style },
  ];

  for (const options of optionSets) {
    const formatter = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
    for (let month = 1; month <= 12; month += 1) {
      const value = formatter
        .formatToParts(utcReferenceDate(2026, month, 15))
        .find((part) => part.type === 'month')?.value;
      if (!value) continue;
      const normalized = normalizeName(value);
      if (normalized.length > 0 && !names.has(normalized)) names.set(normalized, month);
    }
  }

  monthNamesCache.set(key, names);
  return names;
}

const weekdayNamesCache = new Map<string, readonly string[]>();

function getWeekdayNames(locale: string, style: 'long' | 'short' | 'narrow'): readonly string[] {
  const key = `${locale}|${style}`;
  const cached = weekdayNamesCache.get(key);
  if (cached) return cached;

  // 2024-01-07 is a Sunday, so the next seven days cover every weekday.
  const formatter = new Intl.DateTimeFormat(locale, { weekday: style, timeZone: 'UTC' });
  const names: string[] = [];
  for (let index = 0; index < 7; index += 1) {
    const value = formatter
      .formatToParts(utcReferenceDate(2024, 1, 7 + index))
      .find((part) => part.type === 'weekday')?.value;
    if (!value) continue;
    const normalized = normalizeName(value);
    if (normalized.length > 0 && !names.includes(normalized)) names.push(normalized);
  }

  weekdayNamesCache.set(key, names);
  return names;
}

const compiledCache = new Map<string, CompiledPattern>();

function compilePattern(pattern: string, locale: string): CompiledPattern {
  const key = `${locale}|${pattern}`;
  const cached = compiledCache.get(key);
  if (cached) return cached;

  const groups: PatternGroup[] = [];
  const seen = new Set<ValueKind>();
  let source = '';

  for (const part of tokenizePattern(pattern)) {
    if (part.type === 'literal') {
      source += escapeRegExp(part.value).replace(/ +/g, '\\s+');
      continue;
    }

    const token = part.value;
    const kind = KIND_BY_TOKEN[token];

    if (kind !== 'weekday' && seen.has(kind)) {
      throw new RangeError(`Pattern "${pattern}" repeats the ${kind} token.`);
    }
    seen.add(kind);

    const numericSource = NUMERIC_SOURCES[token];
    if (numericSource) {
      source += numericSource;
      groups.push({ kind, token });
      continue;
    }

    const monthStyle = MONTH_STYLE[token];
    if (monthStyle) {
      const names = getMonthNames(locale, monthStyle);
      source += `((?:${alternationSource(names.keys())})\\.?)`;
      groups.push({ kind, token, names });
      continue;
    }

    const weekdayStyle = WEEKDAY_STYLE[token];
    if (weekdayStyle) {
      const names = getWeekdayNames(locale, weekdayStyle);
      source += `((?:${alternationSource(names)})\\.?)`;
      groups.push({ kind, token });
      continue;
    }

    throw new RangeError(`Unsupported format token "${token}" in pattern "${pattern}".`);
  }

  if (!seen.has('year') || !seen.has('month') || !seen.has('day')) {
    throw new RangeError(`Pattern "${pattern}" must contain a year, a month and a day token.`);
  }

  const compiled: CompiledPattern = {
    regex: new RegExp(`^${source}$`, 'iu'),
    groups,
  };
  compiledCache.set(key, compiled);
  return compiled;
}

/**
 * Parses an input string against the same token pattern that `formatPlainDate`
 * accepts, for example `dd.MM.yyyy` or `d MMMM yyyy`. Matching is anchored,
 * surrounding whitespace is ignored, month and weekday names are matched
 * case-insensitively for the locale, and runs of spaces in the input match
 * literal spaces in the pattern.
 *
 * Returns `null` when the input does not match or describes an impossible date
 * such as 31 February. Weekday tokens are validated as text but not checked
 * against the date.
 *
 * @throws RangeError for unsupported tokens, repeated value tokens, a missing
 * year/month/day token or an invalid locale.
 */
export function parsePlainDate(
  input: string,
  pattern: string,
  options: ParseOptions = {},
): PlainDate | null {
  const locale = options.locale ?? DEFAULT_LOCALE;
  const { regex, groups } = compilePattern(pattern, locale);
  const match = regex.exec(input.trim());
  if (!match) return null;

  let year: number | null = null;
  let month: number | null = null;
  let day: number | null = null;

  for (let index = 0; index < groups.length; index += 1) {
    const group = groups[index];
    const raw = match[index + 1];
    if (!group || raw === undefined) continue;

    if (group.kind === 'year') {
      const value = Number(raw);
      year = group.token === 'yy' ? (value < YEAR_PIVOT ? 2000 : 1900) + value : value;
    } else if (group.kind === 'month') {
      month = group.names ? (group.names.get(normalizeName(raw)) ?? null) : Number(raw);
    } else if (group.kind === 'day') {
      day = Number(raw);
    }
  }

  if (year === null || month === null || day === null) return null;
  if (!isValidPlainDate({ year, month, day })) return null;
  return createPlainDate(year, month, day);
}
