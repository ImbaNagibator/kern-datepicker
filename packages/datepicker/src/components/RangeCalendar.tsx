'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  addDays,
  addMonths,
  addYears,
  comparePlainDate,
  countNights,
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
  isDateInRange,
  isSamePlainDate,
  nextRangeOnSelect,
  plainDateFromDate,
  startOfMonth,
  startOfWeek,
  toISODateString,
  validateRange,
  type DateLimitOptions,
  type DateRange,
  type PlainDate,
  type RangeInvalidReason,
  type RangeLimitOptions,
  type Weekday,
} from '../engine';
import { cx } from '../lib/cx';
import { formatMonthCaption, getMonthLabels } from '../lib/labels';
import { resolveRangeMessages, type DateRangePickerMessagesOverride } from '../lib/range-messages';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';

export interface RangeCalendarProps {
  /** Selected range (controlled), or `null` when nothing is selected. */
  value?: DateRange | null;
  /** Initial range for uncontrolled usage. */
  defaultValue?: DateRange | null;
  /** Called with the completed, validated range when the user picks the end date. */
  onChange?: (value: DateRange | null) => void;
  /** Number of months shown side by side. @default 1 */
  numberOfMonths?: 1 | 2;
  /** Earliest selectable date (inclusive). */
  min?: PlainDate;
  /** Latest selectable date (inclusive). */
  max?: PlainDate;
  /** Return true to disable a specific date. */
  isDateDisabled?: (date: PlainDate) => boolean;
  /** Minimum number of nights between the bounds. @default 0 */
  minNights?: number;
  /** Maximum number of nights between the bounds. No limit by default. */
  maxNights?: number;
  /** Require every day inside the range to be allowed. @default true */
  requireAllDaysAllowed?: boolean;
  /** Visible first month (controlled). */
  month?: PlainDate;
  /** Initial visible first month for uncontrolled usage. */
  defaultMonth?: PlainDate;
  /** Called whenever the visible months change. */
  onMonthChange?: (month: PlainDate) => void;
  /** BCP 47 locale for month and weekday names and built-in strings. @default 'en-US' */
  locale?: string;
  /** First day of the week. Defaults to Monday (1). */
  weekStartsOn?: Weekday;
  /** Show ISO 8601 week numbers as the first column of each month. */
  showWeekNumbers?: boolean;
  /** Render days that belong to the previous or next month. @default true */
  showOutsideDays?: boolean;
  /** Always render six rows so the calendar height stays stable. @default true */
  fixedWeeks?: boolean;
  /** Overrides "today" — useful for tests and deterministic snapshots. */
  today?: PlainDate;
  /** Partial overrides for the built-in UI strings. */
  messages?: DateRangePickerMessagesOverride;
  /** Called when a picked second date produces an invalid range. */
  onInvalidRange?: (reason: RangeInvalidReason, candidate: DateRange) => void;
  /** Additional class names for the root element. */
  className?: string;
}

function isInMonth(date: PlainDate, month: PlainDate): boolean {
  return date.year === month.year && date.month === month.month;
}

function isInVisibleMonths(date: PlainDate, months: readonly PlainDate[]): boolean {
  return months.some((month) => isInMonth(date, month));
}

function orderedRange(a: PlainDate, b: PlainDate): DateRange {
  return comparePlainDate(a, b) <= 0 ? { start: a, end: b } : { start: b, end: a };
}

function initialFocusedDate(
  months: readonly PlainDate[],
  selected: PlainDate | null | undefined,
  today: PlainDate,
  limits: DateLimitOptions,
): PlainDate {
  if (selected && isInVisibleMonths(selected, months) && isDateAllowed(selected, limits)) {
    return selected;
  }
  if (isInVisibleMonths(today, months) && isDateAllowed(today, limits)) return today;
  for (const month of months) {
    for (let day = 1; day <= daysInMonth(month.year, month.month); day += 1) {
      const candidate = createPlainDate(month.year, month.month, day);
      if (isDateAllowed(candidate, limits)) return candidate;
    }
  }
  return months[0] ?? today;
}

function safeAddMonths(date: PlainDate, amount: number): PlainDate | null {
  try {
    return addMonths(date, amount);
  } catch {
    return null;
  }
}

/**
 * Range calendar with one or two months side by side. The first click chooses
 * the start date, hovering or moving focus previews the future range and the
 * second click completes it. Reversed picks are ordered automatically,
 * invalid ranges report a localised reason and restart from the clicked day,
 * and only complete, validated ranges are emitted through `onChange`.
 */
export function RangeCalendar({
  value,
  defaultValue = null,
  onChange,
  numberOfMonths = 1,
  min,
  max,
  isDateDisabled,
  minNights = 0,
  maxNights,
  requireAllDaysAllowed = true,
  month,
  defaultMonth,
  onMonthChange,
  locale = 'en-US',
  weekStartsOn = 1,
  showWeekNumbers = false,
  showOutsideDays = true,
  fixedWeeks = true,
  today: todayProp,
  messages: messageOverrides,
  onInvalidRange,
  className,
}: RangeCalendarProps) {
  const today = useMemo(() => todayProp ?? plainDateFromDate(new Date()), [todayProp]);
  const messages = resolveRangeMessages(locale, messageOverrides);
  const limits: DateLimitOptions = useMemo(
    () => ({ min, max, isDateDisabled }),
    [min, max, isDateDisabled],
  );
  const rangeLimits: RangeLimitOptions = useMemo(
    () => ({ min, max, isDateDisabled, minNights, maxNights, requireAllDaysAllowed }),
    [min, max, isDateDisabled, minNights, maxNights, requireAllDaysAllowed],
  );

  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<DateRange | null>(
    defaultValue ?? null,
  );
  const currentValue = isControlled ? (value ?? null) : uncontrolledValue;
  const valueKey = currentValue
    ? `${toISODateString(currentValue.start)}|${toISODateString(currentValue.end)}`
    : '';

  const [uncontrolledMonth, setUncontrolledMonth] = useState<PlainDate>(() =>
    startOfMonth(month ?? defaultMonth ?? currentValue?.start ?? today),
  );
  const viewMonth = startOfMonth(month ?? uncontrolledMonth);

  const months = useMemo(() => {
    const list = [viewMonth];
    if (numberOfMonths === 2) {
      const second = safeAddMonths(viewMonth, 1);
      if (second) list.push(second);
    }
    return list;
  }, [viewMonth, numberOfMonths]);

  const [focusedDate, setFocusedDate] = useState<PlainDate>(() =>
    initialFocusedDate(months, currentValue?.start ?? currentValue?.end, today, limits),
  );
  const [shouldFocus, setShouldFocus] = useState(false);
  const focusedRef = useRef<HTMLButtonElement | null>(null);
  const [anchor, setAnchor] = useState<PlainDate | null>(null);
  const [hoverDate, setHoverDate] = useState<PlainDate | null>(null);
  const [invalidReason, setInvalidReason] = useState<RangeInvalidReason | null>(null);
  const [liveMessage, setLiveMessage] = useState('');

  const weekdays = useMemo(
    () => getWeekdayLabels({ locale, style: 'short', weekStartsOn }),
    [locale, weekStartsOn],
  );
  const monthLabels = useMemo(() => getMonthLabels(locale), [locale]);

  const formatShort = (date: PlainDate) => formatPlainDate(date, 'd MMM yyyy', { locale });
  const formatLong = (date: PlainDate) => formatPlainDate(date, 'd MMMM yyyy', { locale });

  // Follow an externally controlled month if the focused day leaves the grid.
  useEffect(() => {
    if (isInVisibleMonths(focusedDate, months)) return;
    setFocusedDate(
      initialFocusedDate(months, currentValue?.start ?? currentValue?.end, today, limits),
    );
  }, [months, focusedDate, currentValue, today, limits]);

  // Clear any in-progress draft when the committed value changes from outside.
  useEffect(() => {
    setAnchor(null);
    setHoverDate(null);
    setInvalidReason(null);
  }, [valueKey]);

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

  const commitRange = (next: DateRange | null) => {
    if (!isControlled) setUncontrolledValue(next);
    onChange?.(next);
  };

  const handleSelectDay = (day: PlainDate) => {
    if (!isDateAllowed(day, limits)) return;
    if (anchor === null) {
      setAnchor(day);
      setHoverDate(null);
      setInvalidReason(null);
      setLiveMessage(`${messages.rangeStartChosen} ${formatLong(day)}`);
      return;
    }

    const pick = nextRangeOnSelect({ start: anchor, end: null }, day);
    const candidate: DateRange = {
      start: pick.range.start ?? day,
      end: pick.range.end ?? day,
    };
    const validation = validateRange(candidate, rangeLimits);
    if (validation.valid) {
      commitRange(candidate);
      setAnchor(null);
      setHoverDate(null);
      setInvalidReason(null);
      const nights = countNights(candidate) ?? 0;
      setLiveMessage(
        `${formatLong(candidate.start)} – ${formatLong(candidate.end)} · ${messages.nights(nights)}`,
      );
      return;
    }

    const reason = validation.reason;
    setInvalidReason(reason);
    setAnchor(day);
    setHoverDate(null);
    setLiveMessage(messages.rangeErrors[reason]);
    onInvalidRange?.(reason, candidate);
  };

  const moveFocus = (next: PlainDate) => {
    setFocusedDate(next);
    const targetMonth = startOfMonth(next);
    if (isInVisibleMonths(targetMonth, months)) {
      setShouldFocus(true);
      return;
    }
    let nextView = targetMonth;
    if (numberOfMonths === 2) {
      if (isBeforePlainDate(targetMonth, viewMonth)) {
        nextView = targetMonth;
      } else {
        const shifted = safeAddMonths(targetMonth, -1);
        if (shifted) nextView = shifted;
      }
    }
    if (month === undefined) setUncontrolledMonth(startOfMonth(nextView));
    onMonthChange?.(startOfMonth(nextView));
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
    setHoverDate(null);
    try {
      moveFocus(next);
    } catch {
      // Moving past year 1 or 9999 is a no-op.
    }
  };

  const goToMonth = (offset: number) => {
    const nextView = safeAddMonths(viewMonth, offset);
    if (!nextView) return;
    let nextFocus = nextView;
    try {
      nextFocus = addMonths(focusedDate, offset);
    } catch {
      // Keep a day inside the target month when the focused day cannot move.
    }
    setView(nextView, nextFocus);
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

  const lastVisibleMonth = months[months.length - 1] ?? viewMonth;
  const prevMonth = safeAddMonths(viewMonth, -1);
  const nextMonth = safeAddMonths(lastVisibleMonth, 1);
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

  // Preview follows the hovered day, or the keyboard-focused day after an anchor.
  const previewEnd = hoverDate ?? (anchor ? focusedDate : null);
  const previewRange = anchor && previewEnd ? orderedRange(anchor, previewEnd) : null;
  const hasPreview =
    previewRange !== null && !isSamePlainDate(previewRange.start, previewRange.end);

  const summaryRange = hasPreview ? previewRange : null;
  const committedNights = currentValue ? countNights(currentValue) : null;
  const previewNights = summaryRange ? countNights(summaryRange) : null;

  let summaryText: string;
  let nightsValue: number | null = null;
  if (invalidReason) {
    summaryText = messages.rangeErrors[invalidReason];
  } else if (summaryRange && previewNights !== null) {
    summaryText = `${formatShort(summaryRange.start)} – ${formatShort(summaryRange.end)}`;
    nightsValue = previewNights;
  } else if (anchor) {
    summaryText = `${formatShort(anchor)} – …`;
  } else if (currentValue && committedNights !== null) {
    summaryText = `${formatShort(currentValue.start)} – ${formatShort(currentValue.end)}`;
    nightsValue = committedNights;
  } else {
    summaryText = messages.rangePrompt;
  }

  return (
    <div
      className={cx('kern-dp-calendar kern-dp-range-calendar', className)}
      data-months={numberOfMonths}
    >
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

      <div className="kern-dp-range__months">
        {months.map((monthDate, monthIndex) => {
          const weeks = getMonthGrid(monthDate.year, monthDate.month, {
            weekStartsOn,
            fixedWeeks,
          });
          const caption = formatMonthCaption(locale, monthDate.year, monthDate.month);
          const monthKey = `${monthDate.year}-${monthDate.month}`;

          return (
            <div className="kern-dp-range__month" key={monthKey}>
              {numberOfMonths > 1 ? (
                <p className="kern-dp-range__month-title" aria-hidden="true">
                  {caption}
                </p>
              ) : null}
              <div
                className="kern-dp__grid kern-dp-range__grid"
                role="grid"
                aria-label={caption}
                data-week-numbers={showWeekNumbers || undefined}
                onKeyDown={handleGridKeyDown}
                onMouseLeave={() => {
                  if (monthIndex >= 0) setHoverDate(null);
                }}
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
                    <div className="kern-dp__row" role="row" key={`${monthKey}-${weekKey}`}>
                      {showWeekNumbers ? (
                        <span className="kern-dp__week" role="rowheader">
                          {week.weekNumber}
                        </span>
                      ) : null}
                      {week.days.map((day) => {
                        const dayKey = toISODateString(day);
                        const outside = !isInMonth(day, monthDate);

                        if (outside && !showOutsideDays) {
                          return (
                            <span
                              className="kern-dp__day kern-dp__day--empty"
                              role="gridcell"
                              key={dayKey}
                            />
                          );
                        }

                        const allowed = isDateAllowed(day, limits);
                        const isToday = isSamePlainDate(day, today);
                        const isFocused = isSamePlainDate(day, focusedDate);
                        const inCommitted = currentValue ? isDateInRange(day, currentValue) : false;
                        const isRangeStart =
                          currentValue !== null && isSamePlainDate(day, currentValue.start);
                        const isRangeEnd =
                          currentValue !== null && isSamePlainDate(day, currentValue.end);
                        const isAnchor = anchor !== null && isSamePlainDate(day, anchor);
                        const inPreview =
                          hasPreview && previewRange ? isDateInRange(day, previewRange) : false;
                        const isPreviewStart =
                          inPreview && previewRange
                            ? isSamePlainDate(day, previewRange.start)
                            : false;
                        const isPreviewEnd =
                          inPreview && previewRange
                            ? isSamePlainDate(day, previewRange.end)
                            : false;
                        const selected = isRangeStart || isRangeEnd || isAnchor;
                        const actuallySelected = inCommitted || isAnchor;

                        return (
                          <button
                            key={dayKey}
                            type="button"
                            role="gridcell"
                            className="kern-dp__day"
                            data-outside={outside || undefined}
                            data-today={isToday || undefined}
                            data-selected={selected || undefined}
                            data-draft={isAnchor || undefined}
                            data-range-start={isRangeStart || undefined}
                            data-range-end={isRangeEnd || undefined}
                            data-in-range={
                              (inCommitted && !isRangeStart && !isRangeEnd) || undefined
                            }
                            data-preview-in-range={
                              (hasPreview && inPreview && !isPreviewStart && !isPreviewEnd) ||
                              undefined
                            }
                            data-range-preview={inPreview || undefined}
                            data-preview-start={isPreviewStart || undefined}
                            data-preview-end={isPreviewEnd || undefined}
                            data-disabled={!allowed || undefined}
                            aria-selected={actuallySelected}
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
                            onMouseEnter={() => {
                              if (anchor !== null) setHoverDate(day);
                            }}
                            onClick={() => {
                              setFocusedDate(day);
                              setHoverDate(null);
                              handleSelectDay(day);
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
        })}
      </div>

      <div
        className="kern-dp-range__summary"
        data-invalid={invalidReason ? true : undefined}
        data-placeholder={!currentValue && !anchor ? true : undefined}
      >
        <span className="kern-dp-range__summary-text">{summaryText}</span>
        {nightsValue !== null && !invalidReason ? (
          <span className="kern-dp-range__nights">{messages.nights(nightsValue)}</span>
        ) : null}
      </div>
      <p className="kern-dp__sr-only" role="status" aria-live="polite">
        {liveMessage}
      </p>
    </div>
  );
}
