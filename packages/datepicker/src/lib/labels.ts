const monthLabelCache = new Map<string, string[]>();

/**
 * Standalone month names for a locale ("January" … "December" in English,
 * "январь" … "декабрь" in Russian — nominative, as used in a month select).
 */
export function getMonthLabels(locale: string): string[] {
  let labels = monthLabelCache.get(locale);
  if (!labels) {
    const formatter = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' });
    labels = Array.from({ length: 12 }, (_, index) =>
      formatter.format(new Date(Date.UTC(2026, index, 15, 12))),
    );
    monthLabelCache.set(locale, labels);
  }
  return labels;
}

const captionCache = new Map<string, Intl.DateTimeFormat>();

/**
 * Standalone "month year" caption for a locale, such as "March 2026" or
 * "март 2026 г.". Uses the standalone month form rather than a day-based
 * pattern, so Russian keeps the nominative case.
 */
export function formatMonthCaption(locale: string, year: number, month: number): string {
  let formatter = captionCache.get(locale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
    captionCache.set(locale, formatter);
  }
  return formatter.format(new Date(Date.UTC(year, month - 1, 15, 12)));
}
