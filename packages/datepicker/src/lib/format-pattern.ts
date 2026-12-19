const REFERENCE = new Date(Date.UTC(2026, 10, 22, 12));
const patternCache = new Map<string, string>();

/**
 * Derives a numeric token pattern from the locale's two-digit date format:
 * `MM/dd/yyyy` for en-US, `dd.MM.yyyy` for ru-RU, `yyyy/MM/dd` for ja-JP.
 * Falls back to `yyyy-MM-dd` when the locale produces an unexpected shape.
 */
export function getDefaultFormatPattern(locale = 'en-US'): string {
  const cached = patternCache.get(locale);
  if (cached) return cached;

  let pattern = '';
  try {
    const parts = new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: 'UTC',
    }).formatToParts(REFERENCE);

    for (const part of parts) {
      if (part.type === 'year') pattern += 'yyyy';
      else if (part.type === 'month') pattern += 'MM';
      else if (part.type === 'day') pattern += 'dd';
      else if (part.type === 'literal') {
        // Keep separators only: stray letters would be read as format tokens.
        pattern += part.value.replace(/[A-Za-z]/g, '').replace(/[\u202f\u00a0]/g, ' ');
      }
    }
  } catch {
    pattern = '';
  }

  pattern = pattern.replace(/^[\s.,/-]+|[\s.,/-]+$/g, '');
  if (!pattern.includes('yyyy') || !pattern.includes('MM') || !pattern.includes('dd')) {
    pattern = 'yyyy-MM-dd';
  }

  patternCache.set(locale, pattern);
  return pattern;
}
