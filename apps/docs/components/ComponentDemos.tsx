'use client';

import { useState } from 'react';
import {
  Calendar,
  DatePicker,
  DateRangePicker,
  RangeCalendar,
  addMonths,
  countNights,
  createPlainDate,
  toISODateString,
  type DateRange,
  type PlainDate,
} from '@kernui/datepicker';

/** 2026-12-19 is a Saturday — a fixed "today" keeps every demo deterministic. */
const TODAY = createPlainDate(2026, 12, 19);
const START = createPlainDate(2026, 12, 1);
const END = createPlainDate(2027, 1, 31);

function ValueReadout({ value }: { value: PlainDate | null }) {
  return (
    <p className="dp-demo__value">
      <span>onChange</span>
      <code>{value ? toISODateString(value) : 'null'}</code>
    </p>
  );
}

export function DatePickerBasicDemo() {
  const [date, setDate] = useState<PlainDate | null>(TODAY);

  return (
    <div className="dp-demo-stack">
      <div className="dp-demo-field">
        <DatePicker
          label="Start date"
          name="start"
          today={TODAY}
          value={date}
          onChange={setDate}
          clearable
        />
      </div>
      <ValueReadout value={date} />
    </div>
  );
}

export function DatePickerLocaleDemo() {
  const [en, setEn] = useState<PlainDate | null>(TODAY);
  const [ru, setRu] = useState<PlainDate | null>(TODAY);

  return (
    <div className="dp-demo-grid">
      <div className="dp-demo-stack">
        <DatePicker
          label="Start date"
          locale="en-US"
          today={TODAY}
          value={en}
          onChange={setEn}
          clearable
        />
        <span className="dp-demo__hint">en-US · MM/dd/yyyy · Choose a date</span>
      </div>
      <div className="dp-demo-stack">
        <DatePicker
          label="Дата начала"
          locale="ru-RU"
          today={TODAY}
          value={ru}
          onChange={setRu}
          clearable
        />
        <span className="dp-demo__hint">ru-RU · dd.MM.yyyy · Выберите дату</span>
      </div>
    </div>
  );
}

export function DatePickerTypingDemo() {
  const [date, setDate] = useState<PlainDate | null>(null);

  return (
    <div className="dp-demo-stack">
      <div className="dp-demo-field">
        <DatePicker
          label="Release date"
          description="Type a date such as 12.25.2026 and press Enter, or pick from the calendar."
          error={date ? undefined : 'A release date is required.'}
          required
          today={TODAY}
          value={date}
          onChange={setDate}
        />
      </div>
      <ValueReadout value={date} />
    </div>
  );
}

export function DatePickerConstraintsDemo() {
  const [date, setDate] = useState<PlainDate | null>(createPlainDate(2026, 12, 21));
  const isWeekend = (value: PlainDate) => {
    const weekday = new Date(Date.UTC(value.year, value.month - 1, value.day)).getUTCDay();
    return weekday === 0 || weekday === 6;
  };

  return (
    <div className="dp-demo-stack">
      <div className="dp-demo-field">
        <DatePicker
          label="Delivery day"
          description="Weekdays only, 1 December – 31 January."
          min={START}
          max={END}
          isDateDisabled={isWeekend}
          today={TODAY}
          value={date}
          onChange={setDate}
          clearable
        />
      </div>
      <ValueReadout value={date} />
    </div>
  );
}

export function DatePickerWeekNumbersDemo() {
  const [date, setDate] = useState<PlainDate | null>(TODAY);

  return (
    <div className="dp-demo-stack">
      <div className="dp-demo-field">
        <DatePicker
          label="Reporting week"
          format="d MMMM yyyy"
          locale="de-DE"
          weekStartsOn={1}
          showWeekNumbers
          today={TODAY}
          value={date}
          onChange={setDate}
        />
      </div>
      <ValueReadout value={date} />
    </div>
  );
}

export function CalendarBasicDemo() {
  const [date, setDate] = useState<PlainDate | null>(TODAY);

  return (
    <div className="dp-demo-stack">
      <div className="dp-demo-calendar">
        <Calendar value={date} onSelect={setDate} today={TODAY} showWeekNumbers />
      </div>
      <ValueReadout value={date} />
    </div>
  );
}

export function CalendarLocaleDemo() {
  const [date, setDate] = useState<PlainDate | null>(null);

  return (
    <div className="dp-demo-stack">
      <div className="dp-demo-calendar">
        <Calendar value={date} onSelect={setDate} today={TODAY} locale="ru-RU" weekStartsOn={1} />
      </div>
      <ValueReadout value={date} />
    </div>
  );
}

export function CalendarControlledMonthDemo() {
  const [month, setMonth] = useState<PlainDate>(START);
  const [date, setDate] = useState<PlainDate | null>(null);

  return (
    <div className="dp-demo-stack">
      <div className="dp-demo-toolbar">
        <button
          type="button"
          className="dp-button dp-button--outline"
          onClick={() => setMonth((value) => addMonths(value, -1))}
        >
          ← Previous month
        </button>
        <span className="dp-demo__hint">view month: {toISODateString(month)}</span>
        <button
          type="button"
          className="dp-button dp-button--outline"
          onClick={() => setMonth((value) => addMonths(value, 1))}
        >
          Next month →
        </button>
      </div>
      <div className="dp-demo-calendar">
        <Calendar
          month={month}
          onMonthChange={setMonth}
          value={date}
          onSelect={setDate}
          today={TODAY}
        />
      </div>
      <ValueReadout value={date} />
    </div>
  );
}

export function CalendarConstraintsDemo() {
  const [date, setDate] = useState<PlainDate | null>(null);
  const booked = new Set(['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01']);

  return (
    <div className="dp-demo-stack">
      <div className="dp-demo-calendar">
        <Calendar
          value={date}
          onSelect={setDate}
          today={TODAY}
          min={START}
          max={END}
          isDateDisabled={(value) => booked.has(toISODateString(value))}
          fixedWeeks
        />
      </div>
      <ValueReadout value={date} />
    </div>
  );
}

function RangeReadout({ value }: { value: DateRange | null }) {
  const nights = value ? countNights(value) : null;
  return (
    <p className="dp-demo__value">
      <span>onChange</span>
      <code>
        {value
          ? `${toISODateString(value.start)} → ${toISODateString(value.end)} · ${nights} ${
              nights === 1 ? 'night' : 'nights'
            }`
          : 'null'}
      </code>
    </p>
  );
}

export function DateRangePickerBasicDemo() {
  const [range, setRange] = useState<DateRange | null>({
    start: createPlainDate(2026, 12, 10),
    end: createPlainDate(2026, 12, 14),
  });

  return (
    <div className="dp-demo-stack">
      <div className="dp-demo-range">
        <DateRangePicker
          label="Stay dates"
          today={TODAY}
          value={range}
          onChange={setRange}
          clearable
          minNights={1}
          maxNights={14}
        />
      </div>
      <RangeReadout value={range} />
    </div>
  );
}

export function DateRangePickerPresetsDemo() {
  const [range, setRange] = useState<DateRange | null>(null);

  return (
    <div className="dp-demo-stack">
      <div className="dp-demo-range">
        <DateRangePicker
          label="Booking window"
          today={TODAY}
          value={range}
          onChange={setRange}
          presets={['last7Days', 'thisMonth', 'lastMonth']}
          minNights={1}
          clearable
        />
      </div>
      <RangeReadout value={range} />
    </div>
  );
}

export function DateRangePickerConstraintsDemo() {
  const [range, setRange] = useState<DateRange | null>({
    start: createPlainDate(2026, 12, 20),
    end: createPlainDate(2026, 12, 23),
  });
  const booked = new Set(['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01']);

  return (
    <div className="dp-demo-stack">
      <div className="dp-demo-range">
        <DateRangePicker
          label="Trip dates"
          description="Weekdays in demand are bookable; holidays are unavailable."
          today={TODAY}
          value={range}
          onChange={setRange}
          min={START}
          max={END}
          isDateDisabled={(value) => booked.has(toISODateString(value))}
          minNights={2}
          maxNights={21}
          clearable
        />
      </div>
      <RangeReadout value={range} />
    </div>
  );
}

export function DateRangePickerLocaleDemo() {
  const [range, setRange] = useState<DateRange | null>({
    start: createPlainDate(2026, 12, 10),
    end: createPlainDate(2026, 12, 13),
  });

  return (
    <div className="dp-demo-stack">
      <div className="dp-demo-range">
        <DateRangePicker
          label="Даты поездки"
          locale="ru-RU"
          today={TODAY}
          value={range}
          onChange={setRange}
          presets
          showWeekNumbers
          clearable
        />
      </div>
      <RangeReadout value={range} />
    </div>
  );
}

export function RangeCalendarBasicDemo() {
  const [range, setRange] = useState<DateRange | null>({
    start: createPlainDate(2026, 12, 10),
    end: createPlainDate(2026, 12, 14),
  });

  return (
    <div className="dp-demo-stack">
      <div className="dp-demo-calendar dp-demo-calendar--wide">
        <RangeCalendar
          numberOfMonths={2}
          defaultValue={range ?? undefined}
          onChange={setRange}
          today={TODAY}
          defaultMonth={START}
          minNights={1}
          maxNights={21}
          showWeekNumbers
        />
      </div>
      <RangeReadout value={range} />
    </div>
  );
}
