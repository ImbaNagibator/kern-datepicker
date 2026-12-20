import type { Metadata } from 'next';
import Link from 'next/link';
import { ComponentDemo } from '../../../components/ComponentDemo';
import {
  DateRangePickerBasicDemo,
  DateRangePickerConstraintsDemo,
  DateRangePickerLocaleDemo,
  DateRangePickerPresetsDemo,
  RangeCalendarBasicDemo,
} from '../../../components/ComponentDemos';
import { ComponentPlayground } from '../../../components/ComponentPlayground';
import { PropsTable } from '../../../components/PropsTable';

export const metadata: Metadata = {
  title: 'DateRangePicker & RangeCalendar',
  description:
    'React date range picker from @kernui/datepicker: two-month desktop calendar, hover preview, presets, min/max nights, unavailable dates, typed input, localization and accessible keyboard support.',
  alternates: { canonical: '/components/date-range-picker/' },
};

export default function DateRangePickerPage() {
  return (
    <div className="dp-container comp-page">
      <header className="comp-head">
        <nav className="engine__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Kern Datepicker</Link>
          <span aria-hidden="true">/</span>
          <Link href="/components/">Components</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">DateRangePicker</span>
        </nav>
        <p className="dp-kicker">Components</p>
        <h1 className="engine__title">DateRangePicker</h1>
        <p className="engine__lead">
          Two fields, one shared calendar: pick a start and an end on a two-month desktop calendar
          (one month on narrow screens), preview the range while hovering, apply quick presets or
          type both dates. Only complete, validated ranges ever reach <code>onChange</code>.
        </p>
        <p className="engine__note">
          Install with <code>pnpm add @kernui/datepicker</code> and import{' '}
          <code>@kernui/datepicker/styles.css</code> once. The range visuals are built on the same{' '}
          <code>--kern-*</code> tokens with light and dark fallbacks.
        </p>
        <a
          className="comp-source"
          href="https://github.com/ImbaNagibator/kern-datepicker/blob/main/packages/datepicker/src/components/DateRangePicker.tsx"
          target="_blank"
          rel="noreferrer"
        >
          View source <span aria-hidden="true">↗</span>
        </a>
      </header>

      <section className="comp-section" aria-labelledby="examples">
        <h2 className="engine__section-title" id="examples">
          Examples
        </h2>
        <div className="comp-demos">
          <ComponentDemo
            title="Two-month range picker"
            description="Open the popover and pick a start date, hover another day to preview the ribbon and nights count, then click to finish. Two months appear on desktop, one on narrow screens. “Today” is fixed to 19 December 2026."
            code={`const [range, setRange] = useState<DateRange | null>({
  start: createPlainDate(2026, 12, 10),
  end: createPlainDate(2026, 12, 14),
});

<DateRangePicker
  label="Stay dates"
  today={createPlainDate(2026, 12, 19)}
  value={range}
  onChange={setRange}
  clearable
  minNights={1}
  maxNights={14}
/>`}
          >
            <DateRangePickerBasicDemo />
          </ComponentDemo>

          <ComponentDemo
            title="Presets beside the calendar"
            description="Enable all built-in presets with presets, or pass a subset of names or your own { label, range } items. Presets that break the limits are disabled; the active one is pressed."
            code={`<DateRangePicker
  label="Booking window"
  today={createPlainDate(2026, 12, 19)}
  value={range}
  onChange={setRange}
  presets={['last7Days', 'thisMonth', 'lastMonth']}
  minNights={1}
  clearable
/>`}
          >
            <DateRangePickerPresetsDemo />
          </ComponentDemo>

          <ComponentDemo
            title="Nights limits and unavailable dates"
            description="min, max, isDateDisabled, minNights, maxNights and requireAllDaysAllowed reject invalid ranges. A rejected second click explains why in a live summary and restarts from the clicked day."
            code={`const booked = new Set(['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01']);

<DateRangePicker
  label="Trip dates"
  description="Weekdays in demand are bookable; holidays are unavailable."
  today={createPlainDate(2026, 12, 19)}
  value={range}
  onChange={setRange}
  min={createPlainDate(2026, 12, 1)}
  max={createPlainDate(2027, 1, 31)}
  isDateDisabled={(value) => booked.has(toISODateString(value))}
  minNights={2}
  maxNights={21}
  clearable
/>`}
          >
            <DateRangePickerConstraintsDemo />
          </ComponentDemo>

          <ComponentDemo
            title="Russian locale, presets and week numbers"
            description="Labels, placeholders, typed pattern (dd.MM.yyyy), presets, errors and pluralised nights («1 ночь · 2 ночи · 5 ночей») follow the locale."
            code={`<DateRangePicker
  label="Даты поездки"
  locale="ru-RU"
  today={createPlainDate(2026, 12, 19)}
  value={range}
  onChange={setRange}
  presets
  showWeekNumbers
  clearable
/>`}
          >
            <DateRangePickerLocaleDemo />
          </ComponentDemo>

          <ComponentDemo
            title="RangeCalendar on its own"
            description="The two-month range calendar is exported separately for inline booking flows. It supports hover previews, keyboard selection, min/max nights and disabled dates without the popover."
            code={`const [range, setRange] = useState<DateRange | null>({
  start: createPlainDate(2026, 12, 10),
  end: createPlainDate(2026, 12, 14),
});

<RangeCalendar
  numberOfMonths={2}
  defaultValue={range ?? undefined}
  onChange={setRange}
  today={createPlainDate(2026, 12, 19)}
  defaultMonth={createPlainDate(2026, 12, 1)}
  minNights={1}
  maxNights={21}
  showWeekNumbers
/>`}
          >
            <RangeCalendarBasicDemo />
          </ComponentDemo>
        </div>
      </section>

      <section className="comp-section" aria-labelledby="playground">
        <h2 className="engine__section-title" id="playground">
          Playground
        </h2>
        <ComponentPlayground slug="date-range-picker" />
      </section>

      <section className="comp-section" aria-labelledby="props">
        <h2 className="engine__section-title" id="props">
          DateRangePicker props
        </h2>
        <PropsTable
          component="DateRangePicker"
          note="value / defaultValue / onChange speak DateRange | null. Pass presets to show built-in, subset or custom ranges, numberOfMonths to force 1 or 2 columns (responsive 2 on desktop / 1 on mobile by default), and name to render hidden ${name}-start and ${name}-end ISO inputs."
        />
      </section>

      <section className="comp-section" aria-labelledby="range-calendar-props">
        <h2 className="engine__section-title" id="range-calendar-props">
          RangeCalendar props
        </h2>
        <PropsTable
          component="RangeCalendar"
          note="RangeCalendar renders the month grid without fields or presets. The first click sets the anchor, hovering or moving keyboard focus previews the range, and the second click emits a validated DateRange through onChange."
        />
      </section>

      <div className="comp-meta">
        <section className="comp-section" aria-labelledby="accessibility">
          <h2 className="engine__section-title" id="accessibility">
            Accessibility
          </h2>
          <ul className="comp-list">
            <li>
              Both fields are labelled inputs with <code>aria-haspopup=&quot;dialog&quot;</code>,{' '}
              <code>aria-expanded</code> and <code>aria-controls</code>; the shared popover is a
              labelled <code>role=&quot;dialog&quot;</code>.
            </li>
            <li>
              Each month is an ARIA grid with a roving tabindex across both months. Arrows move by
              day or week, Home/End by week bounds, PageUp/PageDown by month, Shift+PageUp/PageDown
              by year; Enter or Space picks the anchor and completes the range.
            </li>
            <li>
              Start, end and in-range days carry <code>aria-selected</code>; hover previews never
              mark days as selected. Invalid clicks announce the reason through a polite live region
              and typed input errors render with <code>role=&quot;alert&quot;</code>.
            </li>
            <li>
              Escape closes the popover and returns focus to the input that opened it; ArrowDown
              opens from either field and moves focus to the active day.
            </li>
          </ul>
        </section>
        <section className="comp-section" aria-labelledby="theming">
          <h2 className="engine__section-title" id="theming">
            Localisation &amp; theming
          </h2>
          <ul className="comp-list">
            <li>
              English and Russian dictionaries ship with pluralised nights, preset labels and range
              errors; pass <code>messages</code> to override any string or nested maps.
            </li>
            <li>
              The ribbon uses <code>data-range-start</code>, <code>data-range-end</code>,{' '}
              <code>data-in-range</code>, <code>data-range-preview</code>,{' '}
              <code>data-preview-start/end</code> and <code>data-preview-in-range</code>, so custom
              CSS can restyle every part of the selection.
            </li>
            <li>
              Colours resolve through <code>--kern-accent-2</code> and{' '}
              <code>--kern-accent-2-soft</code> (cobalt ribbon) plus <code>--kern-text</code> for
              the ink caps; the popover stacks presets beside the months on desktop and switches to
              a horizontal preset strip on narrow screens.
            </li>
          </ul>
        </section>
      </div>

      <nav className="comp-pager" aria-label="Component pages">
        <Link className="comp-pager__link" href="/components/calendar/">
          <span className="comp-pager__hint">← Previous</span>
          <span className="comp-pager__name">Calendar</span>
        </Link>
        <Link className="comp-pager__link comp-pager__link--next" href="/components/">
          <span className="comp-pager__hint">Next →</span>
          <span className="comp-pager__name">All components</span>
        </Link>
      </nav>
    </div>
  );
}
