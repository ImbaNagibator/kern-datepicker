'use client';

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  PRESET_NAMES,
  comparePlainDate,
  formatPlainDate,
  fromISODateString,
  getPresetRanges,
  parsePlainDate,
  plainDateFromDate,
  toISODateString,
  validateRange,
  type DateRange,
  type PlainDate,
  type PresetName,
  type RangeInvalidReason,
} from '../engine';
import { cx } from '../lib/cx';
import { getDefaultFormatPattern } from '../lib/format-pattern';
import { resolveRangeMessages, type DateRangePickerMessagesOverride } from '../lib/range-messages';
import { RangeCalendar } from './RangeCalendar';
import { CalendarIcon, ClearIcon } from './icons';

/** A custom range preset rendered in the presets column. */
export interface DateRangePreset {
  /** Visible label of the preset button. */
  label: ReactNode;
  /** Range applied when the preset is chosen. */
  range: DateRange;
}

/** Built-in presets, a subset by name, custom presets, or disabled. */
export type DateRangePresetsProp = boolean | readonly PresetName[] | readonly DateRangePreset[];

export interface DateRangePickerProps {
  /** Selected range (controlled), or `null` when nothing is selected. */
  value?: DateRange | null;
  /** Initial range for uncontrolled usage. */
  defaultValue?: DateRange | null;
  /** Called with the completed range, or `null` when cleared. */
  onChange?: (value: DateRange | null) => void;
  /**
   * BCP 47 locale for month names, the default format pattern and built-in
   * strings. English and Russian dictionaries ship in the box. @default 'en-US'
   */
  locale?: string;
  /** First day of the week. Defaults to Monday (1). */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * Token pattern used to display and parse typed input. Defaults to the
   * locale's two-digit numeric format.
   */
  format?: string;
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
  /**
   * Presets shown beside the calendar: `true` for all built-ins, a subset of
   * preset names, or custom `{ label, range }` items. Disabled by default.
   */
  presets?: DateRangePresetsProp;
  /**
   * Number of months shown side by side. Defaults to 2 on screens at least
   * 760px wide and 1 on narrower screens.
   */
  numberOfMonths?: 1 | 2;
  /** Show ISO 8601 week numbers in the calendars. */
  showWeekNumbers?: boolean;
  /** Show a clear button while a range is selected and allow clearing by typing. */
  clearable?: boolean;
  /** Visible or accessible label of the start-date field. */
  startLabel?: ReactNode;
  /** Visible or accessible label of the end-date field. */
  endLabel?: ReactNode;
  /** Optional group label describing both fields. */
  label?: ReactNode;
  /** Helper text shown under the control while there is no error. */
  description?: ReactNode;
  /** Validation message. Marks the control invalid and replaces the description. */
  error?: ReactNode;
  /** Disable the control completely. */
  disabled?: boolean;
  /** Keep the values visible but prevent typing, clearing and opening the calendar. */
  readOnly?: boolean;
  /** Mark the fields as required for assistive technology and native forms. */
  required?: boolean;
  /** Placeholder for an empty start-date input. */
  startPlaceholder?: string;
  /** Placeholder for an empty end-date input. */
  endPlaceholder?: string;
  /** Id for the group; individual inputs use `-start` and `-end` suffixes. */
  id?: string;
  /** Form field name. Renders hidden `${name}-start` and `${name}-end` ISO inputs. */
  name?: string;
  /** Additional class names for the root element. */
  className?: string;
  /** Partial overrides for the built-in UI strings. */
  messages?: DateRangePickerMessagesOverride;
  /** Overrides "today" — useful for tests and deterministic snapshots. */
  today?: PlainDate;
  /** Force the invalid visual state without an error message. */
  invalid?: boolean;
}

type Field = 'start' | 'end';
type ManualError = RangeInvalidReason | 'invalid' | null;

function useResponsiveMonths(preferred: 1 | 2 | undefined): 1 | 2 {
  const [responsive, setResponsive] = useState<1 | 2>(1);

  useEffect(() => {
    if (preferred !== undefined) return;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(min-width: 760px)');
    const update = () => setResponsive(query.matches ? 2 : 1);
    update();
    if (typeof query.addEventListener === 'function') {
      query.addEventListener('change', update);
      return () => query.removeEventListener('change', update);
    }
    query.addListener?.(update);
    return () => query.removeListener?.(update);
  }, [preferred]);

  return preferred ?? responsive;
}

/**
 * Date range input pair with one shared calendar popover. Users can pick the
 * start and end dates on a one- or two-month calendar, choose from optional
 * presets, or type both dates in the configured pattern. Only complete ranges
 * that pass `min`/`max`/`isDateDisabled`/night limits are emitted through
 * `onChange`; invalid picks and typed input explain why in localised messages.
 */
export function DateRangePicker({
  value,
  defaultValue = null,
  onChange,
  locale = 'en-US',
  weekStartsOn = 1,
  format,
  min,
  max,
  isDateDisabled,
  minNights = 0,
  maxNights,
  requireAllDaysAllowed = true,
  presets = false,
  numberOfMonths,
  showWeekNumbers = false,
  clearable = false,
  startLabel,
  endLabel,
  label,
  description,
  error,
  disabled = false,
  readOnly = false,
  required = false,
  startPlaceholder,
  endPlaceholder,
  id,
  name,
  className,
  messages: messageOverrides,
  today: todayProp,
  invalid = false,
}: DateRangePickerProps) {
  const today = useMemo(() => todayProp ?? plainDateFromDate(new Date()), [todayProp]);
  const messages = resolveRangeMessages(locale, messageOverrides);
  const pattern = format ?? getDefaultFormatPattern(locale);
  const rangeLimits = {
    min,
    max,
    isDateDisabled,
    minNights,
    maxNights,
    requireAllDaysAllowed,
  };
  const months = useResponsiveMonths(numberOfMonths);

  const formatDate = (date: PlainDate | null) =>
    date ? formatPlainDate(date, pattern, { locale }) : '';

  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<DateRange | null>(defaultValue);
  const currentValue = isControlled ? (value ?? null) : uncontrolledValue;
  const valueKey = currentValue
    ? `${toISODateString(currentValue.start)}|${toISODateString(currentValue.end)}`
    : '';

  const [startText, setStartText] = useState(() => formatDate(currentValue?.start ?? null));
  const [endText, setEndText] = useState(() => formatDate(currentValue?.end ?? null));
  const [manualError, setManualError] = useState<ManualError>(null);
  const [activeField, setActiveField] = useState<Field>('start');
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom');
  const [pendingGridFocus, setPendingGridFocus] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const startInputRef = useRef<HTMLInputElement>(null);
  const endInputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const generatedId = useId();
  const baseId = id ?? `${generatedId}-range`;
  const startInputId = `${baseId}-start`;
  const endInputId = `${baseId}-end`;
  const labelId = `${baseId}-label`;
  const popoverId = `${baseId}-popover`;
  const descriptionId = `${baseId}-description`;
  const errorId = `${baseId}-error`;

  const hasLabel = label !== undefined && label !== null && label !== false && label !== '';
  const hasError = error !== undefined && error !== null && error !== false && error !== '';
  const hasDescription =
    !hasError &&
    description !== undefined &&
    description !== null &&
    description !== false &&
    description !== '';
  const hasVisibleError = hasError || manualError !== null;
  const isInvalid = invalid || hasVisibleError;
  const describedBy = hasVisibleError ? errorId : hasDescription ? descriptionId : undefined;
  const manualErrorText =
    manualError === null
      ? ''
      : manualError === 'invalid'
        ? messages.invalidInput(pattern)
        : messages.rangeErrors[manualError];

  const focusActiveInput = () => {
    if (activeField === 'end') endInputRef.current?.focus();
    else startInputRef.current?.focus();
  };

  // Keep input texts in sync with external value changes.
  useEffect(() => {
    const start = valueKey ? fromISODateString(valueKey.split('|')[0] ?? '') : null;
    const end = valueKey ? fromISODateString(valueKey.split('|')[1] ?? '') : null;
    setStartText(start ? formatPlainDate(start, pattern, { locale }) : '');
    setEndText(end ? formatPlainDate(end, pattern, { locale }) : '');
    setManualError(null);
  }, [valueKey, pattern, locale]);

  // Close when the pointer goes down outside the widget.
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  // Flip the popover above the fields when there is not enough room below.
  useEffect(() => {
    if (!open) return;
    const updatePlacement = () => {
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const needed = months === 2 ? 460 : 380;
      setPlacement(spaceBelow < needed && spaceAbove > spaceBelow ? 'top' : 'bottom');
    };
    updatePlacement();
    window.addEventListener('resize', updatePlacement);
    return () => window.removeEventListener('resize', updatePlacement);
  }, [open, months]);

  // Move focus to the active day when the popover was opened from the keyboard
  // or the calendar trigger button.
  useEffect(() => {
    if (!open || !pendingGridFocus) return;
    popoverRef.current?.querySelector<HTMLButtonElement>('.kern-dp__day[tabindex="0"]')?.focus();
    setPendingGridFocus(false);
  }, [open, pendingGridFocus]);

  const commitValue = (next: DateRange | null) => {
    if (!isControlled) setUncontrolledValue(next);
    onChange?.(next);
  };

  const closeCalendar = (focusInput: boolean) => {
    setOpen(false);
    setPendingGridFocus(false);
    if (focusInput) focusActiveInput();
  };

  const openCalendar = (focusGrid = false) => {
    if (disabled || readOnly) return;
    setOpen(true);
    if (focusGrid) setPendingGridFocus(true);
  };

  const tryCommitTexts = (startRaw: string, endRaw: string, closeOnSuccess: boolean): boolean => {
    const startTrimmed = startRaw.trim();
    const endTrimmed = endRaw.trim();

    if (startTrimmed === '' && endTrimmed === '') {
      if (clearable) {
        if (currentValue !== null) commitValue(null);
        setStartText('');
        setEndText('');
        setManualError(null);
        if (closeOnSuccess) closeCalendar(true);
        return true;
      }
      setManualError('incomplete');
      return false;
    }

    if (startTrimmed === '' || endTrimmed === '') {
      setManualError('incomplete');
      return false;
    }

    const start = parsePlainDate(startTrimmed, pattern, { locale });
    const end = parsePlainDate(endTrimmed, pattern, { locale });
    if (!start || !end) {
      setManualError('invalid');
      return false;
    }
    if (comparePlainDate(start, end) > 0) {
      setManualError('reversed');
      return false;
    }

    const candidate: DateRange = { start, end };
    const validation = validateRange(candidate, rangeLimits);
    if (!validation.valid) {
      setManualError(validation.reason);
      return false;
    }

    setManualError(null);
    commitValue(candidate);
    const shown = isControlled ? currentValue : candidate;
    setStartText(formatDate(shown?.start ?? null));
    setEndText(formatDate(shown?.end ?? null));
    if (closeOnSuccess) closeCalendar(true);
    return true;
  };

  const handleInputChange = (field: Field, next: string) => {
    if (field === 'start') setStartText(next);
    else setEndText(next);
    setManualError(null);
  };

  const handleInputClick = (field: Field) => {
    setActiveField(field);
    if (!open) openCalendar();
  };

  const handleInputKeyDown = (field: Field, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      if (disabled || readOnly) return;
      event.preventDefault();
      setActiveField(field);
      openCalendar(true);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      setActiveField(field);
      tryCommitTexts(startText, endText, true);
    }
  };

  const handleInputBlur = (event: FocusEvent<HTMLInputElement>) => {
    const nextFocused = event.relatedTarget as Node | null;
    if (nextFocused === startInputRef.current || nextFocused === endInputRef.current) return;

    const formattedStart = formatDate(currentValue?.start ?? null);
    const formattedEnd = formatDate(currentValue?.end ?? null);
    const hasTypedChanges = startText !== formattedStart || endText !== formattedEnd;
    if (manualError !== null || hasTypedChanges) {
      const ok = tryCommitTexts(startText, endText, false);
      if (!ok) {
        setStartText(formattedStart);
        setEndText(formattedEnd);
        setManualError(null);
      }
    }
  };

  const handleRootKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      closeCalendar(true);
    }
  };

  const handleRootBlur = (event: FocusEvent<HTMLDivElement>) => {
    const nextFocused = event.relatedTarget as Node | null;
    if (open && nextFocused && !rootRef.current?.contains(nextFocused)) setOpen(false);
  };

  const handleClear = () => {
    if (currentValue !== null) commitValue(null);
    setStartText('');
    setEndText('');
    setManualError(null);
    setOpen(false);
    setPendingGridFocus(false);
    setActiveField('start');
    startInputRef.current?.focus();
  };

  const applyRange = (next: DateRange) => {
    commitValue(next);
    const shown = isControlled ? currentValue : next;
    setStartText(formatDate(shown?.start ?? null));
    setEndText(formatDate(shown?.end ?? null));
    setManualError(null);
    setOpen(false);
    setPendingGridFocus(false);
    focusActiveInput();
  };

  const handleRangeChange = (next: DateRange | null) => {
    if (!next) return;
    applyRange(next);
  };

  const handleTriggerClick = () => {
    if (disabled || readOnly) return;
    if (open) {
      closeCalendar(true);
    } else {
      openCalendar(true);
    }
  };

  const presetItems = useMemo(() => {
    if (!presets) return [];
    if (presets === true) {
      return getPresetRanges(today, PRESET_NAMES, { weekStartsOn }).map(({ name, range }) => ({
        key: name,
        label: messages.presetLabels[name],
        range,
        valid: validateRange(range, rangeLimits).valid,
      }));
    }
    const list = presets as readonly (PresetName | DateRangePreset)[];
    if (list.length === 0) return [];
    if (typeof list[0] === 'string') {
      const names = list as readonly PresetName[];
      return getPresetRanges(today, names, { weekStartsOn }).map(({ name, range }) => ({
        key: name,
        label: messages.presetLabels[name],
        range,
        valid: validateRange(range, rangeLimits).valid,
      }));
    }
    return (list as readonly DateRangePreset[]).map((preset, index) => ({
      key: `custom-${index}`,
      label: preset.label,
      range: preset.range,
      valid: validateRange(preset.range, rangeLimits).valid,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    presets,
    today,
    weekStartsOn,
    messages,
    minNights,
    maxNights,
    requireAllDaysAllowed,
    min,
    max,
    isDateDisabled,
  ]);

  const todayRange: DateRange = { start: today, end: today };
  const todayAllowed = validateRange(todayRange, rangeLimits).valid;
  const showClear = clearable && currentValue !== null && !disabled && !readOnly;
  const currentKey = currentValue
    ? `${toISODateString(currentValue.start)}|${toISODateString(currentValue.end)}`
    : '';

  return (
    <div
      ref={rootRef}
      className={cx('kern-dp', 'kern-dp-range', className)}
      data-invalid={isInvalid || undefined}
      data-disabled={disabled || undefined}
      data-open={open || undefined}
      onKeyDown={handleRootKeyDown}
      onBlur={handleRootBlur}
    >
      {hasLabel ? (
        <span id={labelId} className="kern-dp__label kern-dp-range__label">
          {label}
          {required ? (
            <span className="kern-dp__required" aria-hidden="true">
              *
            </span>
          ) : null}
        </span>
      ) : null}

      <div
        className="kern-dp-range__fields"
        role="group"
        aria-labelledby={hasLabel ? labelId : undefined}
        aria-label={hasLabel ? undefined : messages.rangeCalendarLabel}
      >
        <div className="kern-dp-range__field">
          <label className="kern-dp__label" htmlFor={startInputId}>
            {startLabel ?? messages.startLabel}
            {required ? (
              <span className="kern-dp__required" aria-hidden="true">
                *
              </span>
            ) : null}
          </label>
          <div className="kern-dp__control">
            <input
              ref={startInputRef}
              id={startInputId}
              type="text"
              className="kern-dp__input"
              value={startText}
              placeholder={startPlaceholder ?? messages.startPlaceholder}
              disabled={disabled}
              readOnly={readOnly}
              required={required}
              autoComplete="off"
              spellCheck={false}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                handleInputChange('start', event.target.value)
              }
              onClick={() => handleInputClick('start')}
              onFocus={() => setActiveField('start')}
              onKeyDown={(event) => handleInputKeyDown('start', event)}
              onBlur={handleInputBlur}
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls={open ? popoverId : undefined}
              aria-invalid={isInvalid || undefined}
              aria-describedby={describedBy}
            />
          </div>
        </div>

        <span className="kern-dp-range__connector" aria-hidden="true">
          →
        </span>

        <div className="kern-dp-range__field">
          <label className="kern-dp__label" htmlFor={endInputId}>
            {endLabel ?? messages.endLabel}
            {required ? (
              <span className="kern-dp__required" aria-hidden="true">
                *
              </span>
            ) : null}
          </label>
          <div className="kern-dp__control">
            <input
              ref={endInputRef}
              id={endInputId}
              type="text"
              className="kern-dp__input"
              value={endText}
              placeholder={endPlaceholder ?? messages.endPlaceholder}
              disabled={disabled}
              readOnly={readOnly}
              required={required}
              autoComplete="off"
              spellCheck={false}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                handleInputChange('end', event.target.value)
              }
              onClick={() => handleInputClick('end')}
              onFocus={() => setActiveField('end')}
              onKeyDown={(event) => handleInputKeyDown('end', event)}
              onBlur={handleInputBlur}
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls={open ? popoverId : undefined}
              aria-invalid={isInvalid || undefined}
              aria-describedby={describedBy}
            />
            {showClear ? (
              <button
                type="button"
                className="kern-dp__icon-button"
                aria-label={messages.clear}
                onClick={(event) => {
                  event.preventDefault();
                  handleClear();
                }}
              >
                <ClearIcon />
              </button>
            ) : null}
            <button
              type="button"
              className="kern-dp__icon-button"
              aria-label={messages.openCalendar}
              aria-expanded={open}
              aria-controls={open ? popoverId : undefined}
              disabled={disabled || readOnly}
              onClick={handleTriggerClick}
            >
              <CalendarIcon />
            </button>
          </div>
        </div>
      </div>

      {name ? (
        <>
          <input
            type="hidden"
            name={`${name}-start`}
            value={currentValue ? toISODateString(currentValue.start) : ''}
          />
          <input
            type="hidden"
            name={`${name}-end`}
            value={currentValue ? toISODateString(currentValue.end) : ''}
          />
        </>
      ) : null}

      {hasError ? (
        <p id={errorId} className="kern-dp__error" role="alert">
          {error}
        </p>
      ) : manualError !== null ? (
        <p id={errorId} className="kern-dp__error" role="alert">
          {manualErrorText}
        </p>
      ) : hasDescription ? (
        <p id={descriptionId} className="kern-dp__description">
          {description}
        </p>
      ) : null}

      {open ? (
        <div
          ref={popoverRef}
          id={popoverId}
          role="dialog"
          aria-label={messages.rangeCalendarLabel}
          className="kern-dp__popover kern-dp-range__popover"
          data-placement={placement}
          data-months={months}
        >
          <div className="kern-dp-range__panel" data-presets={presetItems.length > 0 || undefined}>
            {presetItems.length > 0 ? (
              <div
                className="kern-dp-range__presets"
                role="group"
                aria-label={messages.presetsTitle}
              >
                <span className="kern-dp-range__presets-title" aria-hidden="true">
                  {messages.presetsTitle}
                </span>
                {presetItems.map((item) => {
                  const active =
                    currentKey !== '' &&
                    `${toISODateString(item.range.start)}|${toISODateString(item.range.end)}` ===
                      currentKey;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      className="kern-dp-range__preset"
                      disabled={!item.valid}
                      aria-pressed={active}
                      onClick={() => applyRange(item.range)}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            ) : null}

            <div className="kern-dp-range__main">
              <RangeCalendar
                value={currentValue}
                onChange={handleRangeChange}
                numberOfMonths={months}
                min={min}
                max={max}
                isDateDisabled={isDateDisabled}
                minNights={minNights}
                maxNights={maxNights}
                requireAllDaysAllowed={requireAllDaysAllowed}
                defaultMonth={currentValue?.start ?? today}
                locale={locale}
                weekStartsOn={weekStartsOn}
                showWeekNumbers={showWeekNumbers}
                today={today}
                messages={messageOverrides}
              />
              <div className="kern-dp__footer kern-dp-range__footer">
                <button
                  type="button"
                  className="kern-dp__footer-button"
                  disabled={!todayAllowed}
                  onClick={() => {
                    if (todayAllowed) applyRange(todayRange);
                  }}
                >
                  {messages.todayRange}
                </button>
                {clearable ? (
                  <button
                    type="button"
                    className="kern-dp__footer-button"
                    disabled={currentValue === null}
                    onClick={handleClear}
                  >
                    {messages.clear}
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
