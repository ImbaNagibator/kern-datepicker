'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  addDays,
  addMonths,
  addYears,
  createPlainDate,
  daysInMonth,
  endOfMonth,
  endOfWeek,
  formatPlainDate,
  getMonthGrid,
  getWeekdayLabels,
  isAfterPlainDate,
  isBeforePlainDate,
  isDateAllowed,
  isSamePlainDate,
  plainDateFromDate,
  startOfMonth,
  startOfWeek,
  toISODateString,
  type DateLimitOptions,
  type PlainDate,
  type Weekday,
} from '../engine';
import { cx } from '../lib/cx';
import { formatMonthCaption, getMonthLabels } from '../lib/labels';
import { resolveMessages, type DatePickerMessages } from '../lib/messages';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';

export interface CalendarProps {
  /** Selected date. */
  value?: PlainDate | null;
  /** Called when an allowed date is picked with a click, Enter or Space. */
  onSelect?: (date: PlainDate) => void;
  /** Visible month (controlled). Any date inside the month is accepted. */
  month?: PlainDate;
  /** Initial visible month for uncontrolled usage. Defaults to the month of value or today. */
  defaultMonth?: PlainDate;
  /** Called whenever the visible month changes. */
  onMonthChange?: (month: PlainDate) => void;
  /** BCP 47 locale for month and weekday names. @default 'en-US' */
  locale?: string;
  /** First day of the week. Defaults to Monday (1). */
  weekStartsOn?: Weekday;
  /** Earliest selectable date (inclusive). */
  min?: PlainDate;
  /** Latest selectable date (inclusive). */
  max?: PlainDate;
  /** Return true to disable a specific date. */
  isDateDisabled?: (date: PlainDate) => boolean;
  /** Show ISO 8601 week numbers as the first column. */
  showWeekNumbers?: boolean;
  /** Render days that belong to the previous or next month. @default true */
  showOutsideDays?: boolean;
  /** Always render six rows so the calendar height stays stable. @default true */
  fixedWeeks?: boolean;
  /** Overrides "today" — useful for tests and deterministic snapshots. */
  today?: PlainDate;
  /** Partial overrides for the built-in UI strings. */
  messages?: Partial<DatePickerMessages>;
  /** Additional class names for the root element. */
  className?: string;
}

function isInMonth(date: PlainDate, month: PlainDate): boolean {
  return date.year === month.year && date.month === month.month;
}

function initialFocusedDate(
  viewMonth: PlainDate,
  selected: PlainDate | null,
  today: PlainDate,
  limits: DateLimitOptions,
): PlainDate {
  if (selected && isInMonth(selected, viewMonth) && isDateAllowed(selected, limits))
    return selected;
  if (isInMonth(today, viewMonth) && isDateAllowed(today, limits)) return today;

  for (let day = 1; day <= daysInMonth(viewMonth.year, viewMonth.month); day += 1) {
    const candidate = createPlainDate(viewMonth.year, viewMonth.month, day);
    if (isDateAllowed(candidate, limits)) return candidate;
  }
  return viewMonth;
}

function safeAddMonths(date: PlainDate, amount: number): PlainDate | null {
  try {
    return addMonths(date, amount);
  } catch {
    return null;
  }
}

/**
 * Month calendar with full keyboard navigation (arrow keys, Home/End,
 * PageUp/PageDown, Shift+PageUp/PageDown for years), month and year selects,
 * optional ISO week numbers and disabled-date rules. It renders month and
 * weekday names through Intl for the requested locale.
 */
export function Calendar({
  value = null,
  onSelect,
  month,
  defaultMonth,
  onMonthChange,
  locale = 'en-US',
  weekStartsOn = 1,
  min,
  max,
  isDateDisabled,
  showWeekNumbers = false,
  showOutsideDays = true,
  fixedWeeks = true,
  today: todayProp,
  messages: messageOverrides,
  className,
}: CalendarProps) {
  const today = useMemo(() => todayProp ?? plainDateFromDate(new Date()), [todayProp]);
  const messages = resolveMessages(locale, messageOverrides);

  const [uncontrolledMonth, setUncontrolledMonth] = useState<PlainDate>(() =>
    startOfMonth(month ?? defaultMonth ?? value ?? today),
  );
  const viewMonth = startOfMonth(month ?? uncontrolledMonth);

  const [focusedDate, setFocusedDate] = useState<PlainDate>(() =>
    initialFocusedDate(viewMonth, value, today, { min, max, isDateDisabled }),
  );
  const [shouldFocus, setShouldFocus] = useState(false);
  const focusedRef = useRef<HTMLButtonElement | null>(null);

  const weeks = useMemo(
    () => getMonthGrid(viewMonth.year, viewMonth.month, { weekStartsOn, fixedWeeks }),
    [viewMonth.year, viewMonth.month, weekStartsOn, fixedWeeks],
  );
  const weekdays = useMemo(
    () => getWeekdayLabels({ locale, style: 'short', weekStartsOn }),
    [locale, weekStartsOn],
  );
  const monthLabels = useMemo(() => getMonthLabels(locale), [locale]);
  const caption = formatMonthCaption(locale, viewMonth.year, viewMonth.month);

  // Follow an externally controlled month if the focused day is no longer visible.
  useEffect(() => {
    if (isInMonth(focusedDate, viewMonth)) return;
    setFocusedDate(initialFocusedDate(viewMonth, value, today, { min, max, isDateDisabled }));
  }, [viewMonth, focusedDate, value, today, min, max, isDateDisabled]);

  // Move DOM focus only when navigation came from the keyboard.
  useEffect(() => {
    if (!shouldFocus) return;
    focusedRef.current?.focus();
    setShouldFocus(false);
  }, [shouldFocus]);

  const setView = (next: PlainDate, nextFocus?: PlainDate) => {
    const normalized = startOfMonth(next);
    if (month === undefined) setUncontrolledMonth(normalized);
    if (!isInMonth(normalized, viewMonth)) onMonthChange?.(normalized);
    if (nextFocus) setFocusedDate(nextFocus);
  };

  const selectDate = (day: PlainDate) => {
    if (!isDateAllowed(day, { min, max, isDateDisabled })) return;
    onSelect?.(day);
  };

  const goToMonth = (offset: number) => {
    const nextView = safeAddMonths(viewMonth, offset);
    if (!nextView) return;
    let nextFocus = nextView;
    try {
      nextFocus = addMonths(focusedDate, offset);
    } catch {
      // Keep the first day of the target month when the focused day cannot move.
    }
    setView(nextView, nextFocus);
  };

  const moveFocus = (next: PlainDate) => {
    setFocusedDate(next);
    const targetMonth = startOfMonth(next);
    if (!isInMonth(targetMonth, viewMonth)) {
      if (month === undefined) setUncontrolledMonth(targetMonth);
      onMonthChange?.(targetMonth);
    }
    setShouldFocus(true);
  };

  const handleGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (!target || target.getAttribute('role') !== 'gridcell') return;

    let next: PlainDate;
    switch (event.key) {
      case 'ArrowLeft':
        next = addDays(focusedDate, -1);
        break;
      case 'ArrowRight':
        next = addDays(focusedDate, 1);
        break;
      case 'ArrowUp':
        next = addDays(focusedDate, -7);
        break;
      case 'ArrowDown':
        next = addDays(focusedDate, 7);
        break;
      case 'Home':
        next = startOfWeek(focusedDate, weekStartsOn);
        break;
      case 'End':
        next = endOfWeek(focusedDate, weekStartsOn);
        break;
      case 'PageUp':
        next = event.shiftKey ? addYears(focusedDate, -1) : addMonths(focusedDate, -1);
        break;
      case 'PageDown':
        next = event.shiftKey ? addYears(focusedDate, 1) : addMonths(focusedDate, 1);
        break;
      default:
        return;
    }

    event.preventDefault();
    try {
      moveFocus(next);
    } catch {
      // Moving past year 1 or 9999 is a no-op.
    }
  };

  const changeMonthSelect = (nextMonth: number) => {
    const day = Math.min(focusedDate.day, daysInMonth(viewMonth.year, nextMonth));
    setView(
      createPlainDate(viewMonth.year, nextMonth, 1),
      createPlainDate(viewMonth.year, nextMonth, day),
    );
  };

  const changeYearSelect = (nextYear: number) => {
    const day = Math.min(focusedDate.day, daysInMonth(nextYear, viewMonth.month));
    setView(
      createPlainDate(nextYear, viewMonth.month, 1),
      createPlainDate(nextYear, viewMonth.month, day),
    );
  };

  const prevMonth = safeAddMonths(viewMonth, -1);
  const nextMonth = safeAddMonths(viewMonth, 1);
  const canGoPrev = prevMonth !== null && (!min || !isBeforePlainDate(endOfMonth(prevMonth), min));
  const canGoNext = nextMonth !== null && (!max || !isAfterPlainDate(nextMonth, max));

  const minYear = Math.max(1, min?.year ?? today.year - 100);
  const maxYear = Math.min(9999, max?.year ?? today.year + 100);
  const fromYear = Math.min(viewMonth.year, minYear);
  const toYear = Math.max(viewMonth.year, maxYear);
  const years = useMemo(() => {
    const list: number[] = [];
    for (let year = fromYear; year <= toYear; year += 1) list.push(year);
    return list;
  }, [fromYear, toYear]);

  return (
    <div className={cx('kern-dp-calendar', className)}>
      <div className="kern-dp__header">
        <button
          type="button"
          className="kern-dp__nav"
          aria-label={messages.previousMonth}
          onClick={() => goToMonth(-1)}
          disabled={!canGoPrev}
        >
          <ChevronLeftIcon />
        </button>

        <div className="kern-dp__selects">
          <select
            className="kern-dp__select"
            aria-label={messages.month}
            value={viewMonth.month}
            onChange={(event) => changeMonthSelect(Number(event.target.value))}
          >
            {monthLabels.map((label, index) => (
              <option key={`${index}-${label}`} value={index + 1}>
                {label}
              </option>
            ))}
          </select>
          <select
            className="kern-dp__select kern-dp__select--year"
            aria-label={messages.year}
            value={viewMonth.year}
            onChange={(event) => changeYearSelect(Number(event.target.value))}
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="kern-dp__nav"
          aria-label={messages.nextMonth}
          onClick={() => goToMonth(1)}
          disabled={!canGoNext}
        >
          <ChevronRightIcon />
        </button>
      </div>

      <div
        className="kern-dp__grid"
        role="grid"
        aria-label={caption}
        data-week-numbers={showWeekNumbers || undefined}
        onKeyDown={handleGridKeyDown}
      >
        <div className="kern-dp__row kern-dp__row--head" role="row">
          {showWeekNumbers ? (
            <span className="kern-dp__weekday kern-dp__weekday--week" role="columnheader">
              {messages.week}
            </span>
          ) : null}
          {weekdays.map((weekday) => (
            <span className="kern-dp__weekday" role="columnheader" key={weekday.weekday}>
              {weekday.label}
            </span>
          ))}
        </div>

        {weeks.map((week) => {
          const weekKey = toISODateString(week.days[0] ?? viewMonth);
          return (
            <div className="kern-dp__row" role="row" key={weekKey}>
              {showWeekNumbers ? (
                <span className="kern-dp__week" role="rowheader">
                  {week.weekNumber}
                </span>
              ) : null}
              {week.days.map((day) => {
                const dayKey = toISODateString(day);
                const outside = !isInMonth(day, viewMonth);

                if (outside && !showOutsideDays) {
                  return (
                    <span
                      className="kern-dp__day kern-dp__day--empty"
                      role="gridcell"
                      key={dayKey}
                    />
                  );
                }

                const allowed = isDateAllowed(day, { min, max, isDateDisabled });
                const selected = value !== null && isSamePlainDate(day, value);
                const isToday = isSamePlainDate(day, today);
                const isFocused = isSamePlainDate(day, focusedDate);

                return (
                  <button
                    key={dayKey}
                    type="button"
                    role="gridcell"
                    className="kern-dp__day"
                    data-outside={outside || undefined}
                    data-today={isToday || undefined}
                    data-selected={selected || undefined}
                    data-disabled={!allowed || undefined}
                    aria-selected={selected}
                    aria-current={isToday ? 'date' : undefined}
                    aria-disabled={!allowed || undefined}
                    aria-label={formatPlainDate(day, 'EEEE, d MMMM yyyy', { locale })}
                    tabIndex={isFocused ? 0 : -1}
                    ref={
                      isFocused
                        ? (node) => {
                            focusedRef.current = node;
                          }
                        : undefined
                    }
                    onClick={() => {
                      setFocusedDate(day);
                      selectDate(day);
                    }}
                  >
                    {day.day}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
