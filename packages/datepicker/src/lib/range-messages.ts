import type { PresetName, RangeInvalidReason } from '../engine';
import { enMessages, ruMessages, type DatePickerMessages } from './messages';

/** UI strings used by RangeCalendar and DateRangePicker. */
export interface DateRangePickerMessages extends DatePickerMessages {
  /** Visible or accessible label of the start-date field. */
  startLabel: string;
  /** Visible or accessible label of the end-date field. */
  endLabel: string;
  /** Placeholder of an empty start-date input. */
  startPlaceholder: string;
  /** Placeholder of an empty end-date input. */
  endPlaceholder: string;
  /** Accessible name of the range calendar dialog. */
  rangeCalendarLabel: string;
  /** Heading of the presets column. */
  presetsTitle: string;
  /** Prompt shown while no date is selected. */
  rangePrompt: string;
  /** Live announcement after the start date is chosen. */
  rangeStartChosen: string;
  /** Label of the button that selects today as a one-day range. */
  todayRange: string;
  /** Human-readable night count, including correct plural forms. */
  nights: (count: number) => string;
  /** Message shown when typed text does not match the date pattern. */
  invalidInput: (pattern: string) => string;
  /** Message for each reason a range can be rejected. */
  rangeErrors: Record<RangeInvalidReason, string>;
  /** Localised labels of the built-in range presets. */
  presetLabels: Record<PresetName, string>;
}

/** Partial override accepted by `messages` props; nested maps may be partial. */
export type DateRangePickerMessagesOverride = Omit<
  Partial<DateRangePickerMessages>,
  'rangeErrors' | 'presetLabels'
> & {
  rangeErrors?: Partial<Record<RangeInvalidReason, string>>;
  presetLabels?: Partial<Record<PresetName, string>>;
};

export const enRangeMessages: DateRangePickerMessages = {
  ...enMessages,
  placeholder: 'Choose a date',
  calendarLabel: 'Choose a date',
  startLabel: 'Start date',
  endLabel: 'End date',
  startPlaceholder: 'Start date',
  endPlaceholder: 'End date',
  rangeCalendarLabel: 'Choose a date range',
  presetsTitle: 'Quick ranges',
  rangePrompt: 'Choose the start date.',
  rangeStartChosen: 'Start date selected. Choose the end date:',
  todayRange: 'Today',
  nights: (count) => `${count} ${count === 1 ? 'night' : 'nights'}`,
  invalidInput: (pattern) => `Enter a date in the format ${pattern}.`,
  rangeErrors: {
    incomplete: 'Choose both the start and the end date.',
    reversed: 'The end date must not be before the start date.',
    disabled: 'One of the selected dates is unavailable.',
    'contains-disabled': 'The range includes unavailable dates.',
    'too-short': 'The range is shorter than the minimum stay.',
    'too-long': 'The range is longer than the maximum stay.',
  },
  presetLabels: {
    today: 'Today',
    yesterday: 'Yesterday',
    last7Days: 'Last 7 days',
    last30Days: 'Last 30 days',
    thisWeek: 'This week',
    lastWeek: 'Last week',
    thisMonth: 'This month',
    lastMonth: 'Last month',
    thisYear: 'This year',
    lastYear: 'Last year',
  },
};

export const ruRangeMessages: DateRangePickerMessages = {
  ...ruMessages,
  startLabel: 'Дата начала',
  endLabel: 'Дата окончания',
  startPlaceholder: 'Дата начала',
  endPlaceholder: 'Дата окончания',
  rangeCalendarLabel: 'Выберите диапазон дат',
  presetsTitle: 'Быстрый выбор',
  rangePrompt: 'Выберите дату начала.',
  rangeStartChosen: 'Дата начала выбрана. Выберите дату окончания:',
  todayRange: 'Сегодня',
  invalidInput: (pattern) => `Введите дату в формате ${pattern}.`,
  nights: (count) => {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} ночь`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} ночи`;
    return `${count} ночей`;
  },
  rangeErrors: {
    incomplete: 'Укажите дату начала и дату окончания.',
    reversed: 'Дата окончания не может быть раньше даты начала.',
    disabled: 'Одна из выбранных дат недоступна.',
    'contains-disabled': 'В диапазон входят недоступные даты.',
    'too-short': 'Диапазон короче минимального пребывания.',
    'too-long': 'Диапазон длиннее максимального пребывания.',
  },
  presetLabels: {
    today: 'Сегодня',
    yesterday: 'Вчера',
    last7Days: 'Последние 7 дней',
    last30Days: 'Последние 30 дней',
    thisWeek: 'Эта неделя',
    lastWeek: 'Прошлая неделя',
    thisMonth: 'Этот месяц',
    lastMonth: 'Прошлый месяц',
    thisYear: 'Этот год',
    lastYear: 'Прошлый год',
  },
};

/**
 * Picks the built-in range dictionary for the locale (Russian for `ru*`,
 * English otherwise) and merges caller overrides on top.
 */
export function resolveRangeMessages(
  locale = 'en-US',
  overrides?: DateRangePickerMessagesOverride,
): DateRangePickerMessages {
  const base = locale.toLowerCase().startsWith('ru') ? ruRangeMessages : enRangeMessages;
  if (!overrides) return base;
  return {
    ...base,
    ...overrides,
    rangeErrors: { ...base.rangeErrors, ...overrides.rangeErrors },
    presetLabels: { ...base.presetLabels, ...overrides.presetLabels },
  };
}
