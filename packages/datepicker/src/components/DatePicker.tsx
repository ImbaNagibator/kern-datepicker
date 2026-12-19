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
  formatPlainDate,
  fromISODateString,
  isDateAllowed,
  isSamePlainDate,
  parsePlainDate,
  plainDateFromDate,
  toISODateString,
  type PlainDate,
  type Weekday,
} from '../engine';
import { cx } from '../lib/cx';
import { getDefaultFormatPattern } from '../lib/format-pattern';
import { resolveMessages, type DatePickerMessages } from '../lib/messages';
import { Calendar } from './Calendar';
import { CalendarIcon, ClearIcon } from './icons';

export interface DatePickerProps {
  /** Selected date (controlled). */
  value?: PlainDate | null;
  /** Initial date for uncontrolled usage. */
  defaultValue?: PlainDate | null;
  /** Called with the new date, or `null` when cleared. */
  onChange?: (value: PlainDate | null) => void;
  /**
   * BCP 47 locale for month names, the default format pattern and built-in
   * strings. English and Russian dictionaries ship in the box; other locales
   * use English strings and can be localised through `messages`. @default 'en-US'
   */
  locale?: string;
  /** First day of the week. Defaults to Monday (1). */
  weekStartsOn?: Weekday;
  /**
   * Token pattern used to display and parse typed input. Defaults to the
   * locale's two-digit numeric format: `MM/dd/yyyy` for en-US, `dd.MM.yyyy` for
   * ru-RU, `yyyy/MM/dd` for ja-JP.
   */
  format?: string;
  /** Earliest selectable date (inclusive). */
  min?: PlainDate;
  /** Latest selectable date (inclusive). */
  max?: PlainDate;
  /** Return true to disable a specific date. */
  isDateDisabled?: (date: PlainDate) => boolean;
  /** Show ISO 8601 week numbers in the calendar. */
  showWeekNumbers?: boolean;
  /** Show a clear button while a date is selected, and a Clear action in the calendar. */
  clearable?: boolean;
  /** Visible label associated with the input. */
  label?: ReactNode;
  /** Helper text shown under the control while there is no error. */
  description?: ReactNode;
  /** Validation message. Marks the control invalid and replaces the description. */
  error?: ReactNode;
  /** Disable the control completely. */
  disabled?: boolean;
  /** Keep the value visible but prevent typing, clearing and opening the calendar. */
  readOnly?: boolean;
  /** Mark the field as required for assistive technology. */
  required?: boolean;
  /** Placeholder for an empty input. Defaults to a localised "Choose a date". */
  placeholder?: string;
  /** Id for the input. Generated when omitted. */
  id?: string;
  /** Name of a hidden input carrying the ISO value (`YYYY-MM-DD`) for native form submission. */
  name?: string;
  /** Additional class names for the root element. */
  className?: string;
  /** Partial overrides for the built-in UI strings. */
  messages?: Partial<DatePickerMessages>;
  /** Overrides "today" — useful for tests and deterministic snapshots. */
  today?: PlainDate;
  /** Force the invalid visual state without an error message. */
  invalid?: boolean;
}

/**
 * Date input with a calendar popover built on Calendar. Users can pick a day
 * with the mouse or keyboard, or type a date in the configured pattern. The
 * component is controlled (`value` + `onChange`) or uncontrolled
 * (`defaultValue`), supports min/max and custom disabled dates, optional label,
 * description and error wiring, a clear button, and localised strings.
 */
export function DatePicker({
  value,
  defaultValue = null,
  onChange,
  locale = 'en-US',
  weekStartsOn = 1,
  format,
  min,
  max,
  isDateDisabled,
  showWeekNumbers = false,
  clearable = false,
  label,
  description,
  error,
  disabled = false,
  readOnly = false,
  required = false,
  placeholder,
  id,
  name,
  className,
  messages: messageOverrides,
  today: todayProp,
  invalid = false,
}: DatePickerProps) {
  const today = useMemo(() => todayProp ?? plainDateFromDate(new Date()), [todayProp]);
  const messages = resolveMessages(locale, messageOverrides);
  const pattern = format ?? getDefaultFormatPattern(locale);
  const limits = { min, max, isDateDisabled };
  const formatDate = (date: PlainDate | null) =>
    date ? formatPlainDate(date, pattern, { locale }) : '';

  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<PlainDate | null>(defaultValue);
  const currentValue = isControlled ? value : uncontrolledValue;
  const valueKey = currentValue ? toISODateString(currentValue) : '';

  const [inputText, setInputText] = useState(() => formatDate(currentValue));
  const [textInvalid, setTextInvalid] = useState(false);
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom');
  const [pendingGridFocus, setPendingGridFocus] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const generatedId = useId();
  const inputId = id ?? `${generatedId}-input`;
  const popoverId = `${generatedId}-popover`;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;

  const hasError = error !== undefined && error !== null && error !== false && error !== '';
  const hasDescription =
    !hasError &&
    description !== undefined &&
    description !== null &&
    description !== false &&
    description !== '';
  const isInvalid = invalid || hasError || textInvalid;
  const describedBy = hasError ? errorId : hasDescription ? descriptionId : undefined;

  // Keep the input text in sync when the value changes from outside. The
  // serialised key avoids resetting typed text when a controlled parent
  // recreates equal date objects on every render.
  useEffect(() => {
    const date = valueKey ? fromISODateString(valueKey) : null;
    setInputText(date ? formatPlainDate(date, pattern, { locale }) : '');
    setTextInvalid(false);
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

  // Flip the popover above the input when there is not enough room below.
  useEffect(() => {
    if (!open) return;
    const updatePlacement = () => {
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setPlacement(spaceBelow < 360 && spaceAbove > spaceBelow ? 'top' : 'bottom');
    };
    updatePlacement();
    window.addEventListener('resize', updatePlacement);
    return () => window.removeEventListener('resize', updatePlacement);
  }, [open]);

  // When the calendar was opened from the keyboard or the trigger button,
  // move focus to the active day once the popover is mounted.
  useEffect(() => {
    if (!open || !pendingGridFocus) return;
    popoverRef.current?.querySelector<HTMLButtonElement>('.kern-dp__day[tabindex="0"]')?.focus();
    setPendingGridFocus(false);
  }, [open, pendingGridFocus]);

  const commitValue = (next: PlainDate | null) => {
    if (!isControlled) setUncontrolledValue(next);
    onChange?.(next);
  };

  const closeCalendar = (focusInput: boolean) => {
    setOpen(false);
    setPendingGridFocus(false);
    if (focusInput) inputRef.current?.focus();
  };

  const openCalendar = () => {
    if (disabled || readOnly) return;
    setOpen(true);
  };

  const handleSelectDate = (date: PlainDate) => {
    commitValue(date);
    // In controlled mode the input mirrors the value prop until the parent
    // passes a new one (the sync effect above then formats it).
    setInputText(
      isControlled ? formatDate(currentValue) : formatPlainDate(date, pattern, { locale }),
    );
    setTextInvalid(false);
    closeCalendar(true);
  };

  const handleClear = () => {
    if (currentValue !== null) commitValue(null);
    setInputText(isControlled ? formatDate(currentValue) : '');
    setTextInvalid(false);
    setOpen(false);
    setPendingGridFocus(false);
    inputRef.current?.focus();
  };

  // Parses the typed text. On failure the text stays as typed and the control
  // becomes invalid; nothing is emitted until the text is a valid, allowed date.
  const commitTyped = (raw: string, closeOnSuccess: boolean): boolean => {
    const trimmed = raw.trim();

    if (trimmed === '') {
      if (clearable) {
        if (currentValue !== null) commitValue(null);
        setInputText('');
        setTextInvalid(false);
        if (closeOnSuccess) closeCalendar(true);
        return true;
      }
      setTextInvalid(true);
      return false;
    }

    const parsed = parsePlainDate(trimmed, pattern, { locale });
    if (parsed && isDateAllowed(parsed, limits)) {
      const formatted = formatPlainDate(parsed, pattern, { locale });
      setTextInvalid(false);
      if (currentValue && isSamePlainDate(parsed, currentValue)) {
        setInputText(formatted);
      } else {
        commitValue(parsed);
        setInputText(isControlled ? formatDate(currentValue) : formatted);
      }
      if (closeOnSuccess) closeCalendar(true);
      return true;
    }

    setTextInvalid(true);
    return false;
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setInputText(event.target.value);
    setTextInvalid(false);
  };

  const handleInputClick = () => {
    if (!open) openCalendar();
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      if (disabled || readOnly) return;
      event.preventDefault();
      setOpen(true);
      setPendingGridFocus(true);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      commitTyped(inputText, true);
    }
  };

  const handleInputBlur = (event: FocusEvent<HTMLInputElement>) => {
    const nextFocused = event.relatedTarget as Node | null;
    if (rootRef.current && nextFocused && rootRef.current.contains(nextFocused)) return;

    const trimmed = inputText.trim();
    if (trimmed === '') {
      if (currentValue !== null) {
        if (clearable) {
          commitValue(null);
          setTextInvalid(false);
        } else {
          setInputText(formatDate(currentValue));
          setTextInvalid(false);
        }
      }
      return;
    }

    const parsed = parsePlainDate(trimmed, pattern, { locale });
    if (parsed && isDateAllowed(parsed, limits)) {
      const formatted = formatPlainDate(parsed, pattern, { locale });
      if (!currentValue || !isSamePlainDate(parsed, currentValue)) {
        const previous = currentValue;
        commitValue(parsed);
        setInputText(isControlled ? formatDate(previous) : formatted);
      } else {
        setInputText(formatted);
      }
      setTextInvalid(false);
    } else if (currentValue) {
      setInputText(formatDate(currentValue));
      setTextInvalid(false);
    } else {
      setTextInvalid(true);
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

  const handleTriggerClick = () => {
    if (disabled || readOnly) return;
    if (open) {
      closeCalendar(true);
    } else {
      setOpen(true);
      setPendingGridFocus(true);
    }
  };

  const todayAllowed = isDateAllowed(today, limits);
  const showClear = clearable && currentValue !== null && !disabled && !readOnly;

  return (
    <div
      ref={rootRef}
      className={cx('kern-dp', className)}
      data-invalid={isInvalid || undefined}
      data-disabled={disabled || undefined}
      data-open={open || undefined}
      onKeyDown={handleRootKeyDown}
      onBlur={handleRootBlur}
    >
      {label !== undefined && label !== null && label !== false && label !== '' ? (
        <label className="kern-dp__label" htmlFor={inputId}>
          {label}
          {required ? (
            <span className="kern-dp__required" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      <div className="kern-dp__control">
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          className="kern-dp__input"
          value={inputText}
          placeholder={placeholder ?? messages.placeholder}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          autoComplete="off"
          spellCheck={false}
          onChange={handleInputChange}
          onClick={handleInputClick}
          onKeyDown={handleInputKeyDown}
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

      {name ? (
        <input
          type="hidden"
          name={name}
          value={currentValue ? toISODateString(currentValue) : ''}
        />
      ) : null}

      {hasError ? (
        <p id={errorId} className="kern-dp__error" role="alert">
          {error}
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
          aria-label={messages.calendarLabel}
          className="kern-dp__popover"
          data-placement={placement}
        >
          <Calendar
            value={currentValue}
            onSelect={handleSelectDate}
            defaultMonth={currentValue ?? today}
            locale={locale}
            weekStartsOn={weekStartsOn}
            min={min}
            max={max}
            isDateDisabled={isDateDisabled}
            showWeekNumbers={showWeekNumbers}
            today={today}
            messages={messageOverrides}
          />
          <div className="kern-dp__footer">
            <button
              type="button"
              className="kern-dp__footer-button"
              disabled={!todayAllowed}
              onClick={() => {
                if (todayAllowed) handleSelectDate(today);
              }}
            >
              {messages.today}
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
      ) : null}
    </div>
  );
}
