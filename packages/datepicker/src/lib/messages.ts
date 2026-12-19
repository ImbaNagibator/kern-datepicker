/** UI strings used by Calendar and DatePicker. */
export interface DatePickerMessages {
  /** Accessible name of the previous-month button. */
  previousMonth: string;
  /** Accessible name of the next-month button. */
  nextMonth: string;
  /** Accessible name of the month select. */
  month: string;
  /** Accessible name of the year select. */
  year: string;
  /** Header label of the ISO week-number column. */
  week: string;
  /** Label of the "jump to today" button. */
  today: string;
  /** Label of the clear buttons. */
  clear: string;
  /** Placeholder shown while no date is selected. */
  placeholder: string;
  /** Accessible name of the calendar dialog. */
  calendarLabel: string;
  /** Accessible name of the button that opens the calendar. */
  openCalendar: string;
}

export const enMessages: DatePickerMessages = {
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  month: 'Month',
  year: 'Year',
  week: 'Wk',
  today: 'Today',
  clear: 'Clear',
  placeholder: 'Choose a date',
  calendarLabel: 'Choose a date',
  openCalendar: 'Open calendar',
};

export const ruMessages: DatePickerMessages = {
  previousMonth: 'Предыдущий месяц',
  nextMonth: 'Следующий месяц',
  month: 'Месяц',
  year: 'Год',
  week: 'Нед.',
  today: 'Сегодня',
  clear: 'Очистить',
  placeholder: 'Выберите дату',
  calendarLabel: 'Выберите дату',
  openCalendar: 'Открыть календарь',
};

/**
 * Picks the built-in dictionary for the locale (Russian for `ru*`, English
 * otherwise) and merges caller overrides on top. Unknown locales fall back to
 * English, so partial dictionaries can be supplied through `messages`.
 */
export function resolveMessages(
  locale = 'en-US',
  overrides?: Partial<DatePickerMessages>,
): DatePickerMessages {
  const base = locale.toLowerCase().startsWith('ru') ? ruMessages : enMessages;
  return overrides ? { ...base, ...overrides } : base;
}
