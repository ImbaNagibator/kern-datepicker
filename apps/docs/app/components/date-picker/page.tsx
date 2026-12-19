import type { Metadata } from 'next';
import Link from 'next/link';
import { ComponentDemo } from '../../../components/ComponentDemo';
import {
  DatePickerBasicDemo,
  DatePickerConstraintsDemo,
  DatePickerLocaleDemo,
  DatePickerTypingDemo,
  DatePickerWeekNumbersDemo,
} from '../../../components/ComponentDemos';
import { ComponentPlayground } from '../../../components/ComponentPlayground';
import { PropsTable } from '../../../components/PropsTable';

export const metadata: Metadata = {
  title: 'DatePicker',
  description:
    'React DatePicker component from @kernui/datepicker: pick or type a date, full keyboard navigation, min/max and custom disabled dates, clearable, form wiring and English/Russian messages.',
  alternates: { canonical: '/components/date-picker/' },
};

export default function DatePickerPage() {
  return (
    <div className="dp-container comp-page">
      <header className="comp-head">
        <nav className="engine__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Kern Datepicker</Link>
          <span aria-hidden="true">/</span>
          <Link href="/components/">Components</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">DatePicker</span>
        </nav>
        <p className="dp-kicker">Components</p>
        <h1 className="engine__title">DatePicker</h1>
        <p className="engine__lead">
          A text input with a calendar popover, wired for real forms. Choose a day with the mouse or
          keyboard, or type a date in the configured pattern; invalid or unavailable dates are
          rejected before <code>onChange</code> ever fires.
        </p>
        <p className="engine__note">
          Install with <code>pnpm add @kernui/datepicker</code> and import{' '}
          <code>@kernui/datepicker/styles.css</code> once. The stylesheet reads Kern UI&apos;s{' '}
          <code>--kern-*</code> tokens with built-in light and dark fallbacks.
        </p>
        <a
          className="comp-source"
          href="https://github.com/ImbaNagibator/kern-datepicker/blob/main/packages/datepicker/src/components/DatePicker.tsx"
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
            title="Controlled value with a clear button"
            description="The calendar opens on input click or from the trigger button; picking a day emits a PlainDate and closes the popover. In these demos “today” is fixed to 19 December 2026."
            code={`const [date, setDate] = useState<PlainDate | null>(createPlainDate(2026, 12, 19));

<DatePicker
  label="Start date"
  name="start"
  today={createPlainDate(2026, 12, 19)}
  value={date}
  onChange={setDate}
  clearable
/>`}
          >
            <DatePickerBasicDemo />
          </ComponentDemo>

          <ComponentDemo
            title="Localised formatting and messages"
            description="The default pattern follows the locale: MM/dd/yyyy for en-US, dd.MM.yyyy for ru-RU. Button labels, placeholders and month names are localised too."
            code={`<DatePicker label="Start date" locale="en-US" defaultValue={today} clearable />

<DatePicker label="Дата начала" locale="ru-RU" defaultValue={today} clearable />`}
          >
            <DatePickerLocaleDemo />
          </ComponentDemo>

          <ComponentDemo
            title="Typing dates and validation"
            description="Type 12.25.2026 and press Enter (or leave the field) to commit. Invalid text sets aria-invalid and keeps the error alert visible until a valid date is chosen."
            code={`const [date, setDate] = useState<PlainDate | null>(null);

<DatePicker
  label="Release date"
  description="Type a date such as 12.25.2026 and press Enter, or pick from the calendar."
  error={date ? undefined : 'A release date is required.'}
  required
  today={today}
  value={date}
  onChange={setDate}
/>`}
          >
            <DatePickerTypingDemo />
          </ComponentDemo>

          <ComponentDemo
            title="Min, max and custom disabled dates"
            description="Weekends are disabled with isDateDisabled, and the range is limited to December–January. Typed dates are checked against the same rules."
            code={`const isWeekend = (date: PlainDate) =>
  [0, 6].includes(new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay());

<DatePicker
  label="Delivery day"
  description="Weekdays only, 1 December – 31 January."
  min={createPlainDate(2026, 12, 1)}
  max={createPlainDate(2027, 1, 31)}
  isDateDisabled={isWeekend}
  today={today}
  value={date}
  onChange={setDate}
  clearable
/>`}
          >
            <DatePickerConstraintsDemo />
          </ComponentDemo>

          <ComponentDemo
            title="Custom pattern, locale and ISO week numbers"
            description="Patterns accept textual tokens such as d MMMM yyyy, and the calendar can show ISO week numbers for reporting-style pickers."
            code={`<DatePicker
  label="Reporting week"
  format="d MMMM yyyy"
  locale="de-DE"
  weekStartsOn={1}
  showWeekNumbers
  today={today}
  value={date}
  onChange={setDate}
/>`}
          >
            <DatePickerWeekNumbersDemo />
          </ComponentDemo>
        </div>
      </section>

      <section className="comp-section" aria-labelledby="playground">
        <h2 className="engine__section-title" id="playground">
          Playground
        </h2>
        <ComponentPlayground slug="date-picker" />
      </section>

      <section className="comp-section" aria-labelledby="props">
        <h2 className="engine__section-title" id="props">
          Props
        </h2>
        <PropsTable
          component="DatePicker"
          note="className is merged onto the .kern-dp root. value + onChange make the field controlled; defaultValue starts it uncontrolled. Pass name to render a hidden input carrying the ISO YYYY-MM-DD value for native form submission. The component exposes the props above rather than arbitrary input attributes."
        />
      </section>

      <div className="comp-meta">
        <section className="comp-section" aria-labelledby="accessibility">
          <h2 className="engine__section-title" id="accessibility">
            Accessibility
          </h2>
          <ul className="comp-list">
            <li>
              The text input exposes <code>aria-haspopup=&quot;dialog&quot;</code>,{' '}
              <code>aria-expanded</code> and <code>aria-controls</code>; the popover is a labelled{' '}
              <code>role=&quot;dialog&quot;</code>.
            </li>
            <li>
              <code>ArrowDown</code> moves focus to the active day. Arrows, Home/End,
              PageUp/PageDown and Shift+PageUp/PageDown navigate; Enter or Space selects; Escape
              closes and returns focus to the input.
            </li>
            <li>
              Invalid typed text sets <code>aria-invalid=&quot;true&quot;</code> and never emits a
              change. An <code>error</code> message is announced with{' '}
              <code>role=&quot;alert&quot;</code> and referenced from <code>aria-describedby</code>.
            </li>
            <li>
              The clear and calendar buttons are named through localised messages (
              <code>messages.clear</code>, <code>messages.openCalendar</code>), and the hidden ISO
              input is not focusable.
            </li>
          </ul>
        </section>
        <section className="comp-section" aria-labelledby="theming">
          <h2 className="engine__section-title" id="theming">
            Localisation &amp; theming
          </h2>
          <ul className="comp-list">
            <li>
              English and Russian messages ship in the box; pass <code>messages</code> to override
              individual strings, and month and weekday names come from <code>Intl</code> for any
              locale.
            </li>
            <li>
              Without an explicit <code>format</code>, the pattern is derived from the locale&apos;s
              numeric date format, so typing 12.03.2026 feels natural in Russian and 12/03/2026 in
              English (day-first parsing is not guessed — the pattern decides).
            </li>
            <li>
              Styles resolve through <code>--kern-*</code> tokens with <code>light-dark()</code>{' '}
              fallbacks; the popover flips above the input (
              <code>data-placement=&quot;top&quot;</code>) when space below is short.
            </li>
          </ul>
        </section>
      </div>

      <nav className="comp-pager" aria-label="Component pages">
        <Link className="comp-pager__link" href="/components/">
          <span className="comp-pager__hint">← Components</span>
          <span className="comp-pager__name">All components</span>
        </Link>
        <Link className="comp-pager__link comp-pager__link--next" href="/components/calendar/">
          <span className="comp-pager__hint">Next →</span>
          <span className="comp-pager__name">Calendar</span>
        </Link>
      </nav>
    </div>
  );
}
