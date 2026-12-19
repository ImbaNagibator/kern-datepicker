import type { Metadata } from 'next';
import Link from 'next/link';
import { ComponentDemo } from '../../../components/ComponentDemo';
import {
  CalendarBasicDemo,
  CalendarConstraintsDemo,
  CalendarControlledMonthDemo,
  CalendarLocaleDemo,
} from '../../../components/ComponentDemos';
import { ComponentPlayground } from '../../../components/ComponentPlayground';
import { PropsTable } from '../../../components/PropsTable';

export const metadata: Metadata = {
  title: 'Calendar',
  description:
    'React Calendar component from @kernui/datepicker: month and year selects, ISO week numbers, localised Intl names, full keyboard navigation, constrained dates and a controlled visible month.',
  alternates: { canonical: '/components/calendar/' },
};

export default function CalendarPage() {
  return (
    <div className="dp-container comp-page">
      <header className="comp-head">
        <nav className="engine__breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Kern Datepicker</Link>
          <span aria-hidden="true">/</span>
          <Link href="/components/">Components</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Calendar</span>
        </nav>
        <p className="dp-kicker">Components</p>
        <h1 className="engine__title">Calendar</h1>
        <p className="engine__lead">
          The month grid behind DatePicker, exported on its own for custom popovers, booking flows
          and inline scheduling. Month and year selects, ISO week numbers, localised names and full
          keyboard navigation come built in.
        </p>
        <p className="engine__note">
          Install with <code>pnpm add @kernui/datepicker</code> and import{' '}
          <code>@kernui/datepicker/styles.css</code> once. The stylesheet reads Kern UI&apos;s{' '}
          <code>--kern-*</code> tokens with built-in light and dark fallbacks.
        </p>
        <a
          className="comp-source"
          href="https://github.com/ImbaNagibator/kern-datepicker/blob/main/packages/datepicker/src/components/Calendar.tsx"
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
            title="Selection with ISO week numbers"
            description="Pass value and onSelect to drive the selection. showWeekNumbers adds an ISO 8601 week column; “today” is fixed to 19 December 2026 in these demos."
            code={`const [date, setDate] = useState<PlainDate | null>(createPlainDate(2026, 12, 19));

<Calendar
  value={date}
  onSelect={setDate}
  today={createPlainDate(2026, 12, 19)}
  showWeekNumbers
/>`}
          >
            <CalendarBasicDemo />
          </ComponentDemo>

          <ComponentDemo
            title="Russian locale"
            description="Month names, weekday headers, selects and button labels follow the locale; the calendar grid is labelled with the visible month."
            code={`<Calendar
  value={date}
  onSelect={setDate}
  today={today}
  locale="ru-RU"
  weekStartsOn={1}
/>`}
          >
            <CalendarLocaleDemo />
          </ComponentDemo>

          <ComponentDemo
            title="Constraints and booked dates"
            description="min, max and isDateDisabled disable unavailable days with aria-disabled; navigation buttons disable themselves once the next month is out of range."
            code={`const booked = new Set(['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01']);

<Calendar
  value={date}
  onSelect={setDate}
  today={today}
  min={createPlainDate(2026, 12, 1)}
  max={createPlainDate(2027, 1, 31)}
  isDateDisabled={(value) => booked.has(toISODateString(value))}
  fixedWeeks
/>`}
          >
            <CalendarConstraintsDemo />
          </ComponentDemo>

          <ComponentDemo
            title="Controlled visible month"
            description="Pass month to own the visible month, or use defaultMonth for an initial value. onMonthChange fires whenever the user navigates with the selects, buttons or keyboard."
            code={`const [month, setMonth] = useState<PlainDate>(createPlainDate(2026, 12, 1));

<Calendar
  month={month}
  onMonthChange={setMonth}
  value={date}
  onSelect={setDate}
  today={today}
/>`}
          >
            <CalendarControlledMonthDemo />
          </ComponentDemo>
        </div>
      </section>

      <section className="comp-section" aria-labelledby="playground">
        <h2 className="engine__section-title" id="playground">
          Playground
        </h2>
        <ComponentPlayground slug="calendar" />
      </section>

      <section className="comp-section" aria-labelledby="props">
        <h2 className="engine__section-title" id="props">
          Props
        </h2>
        <PropsTable
          component="Calendar"
          note="className is merged onto the .kern-dp-calendar root. month makes the visible month controlled; defaultMonth sets it initially; onMonthChange fires as navigation moves it. today overrides the reference date for deterministic tests and snapshots. fixedWeeks, showOutsideDays and showWeekNumbers shape the grid."
        />
      </section>

      <div className="comp-meta">
        <section className="comp-section" aria-labelledby="accessibility">
          <h2 className="engine__section-title" id="accessibility">
            Accessibility
          </h2>
          <ul className="comp-list">
            <li>
              Implements the ARIA grid pattern: <code>role=&quot;grid&quot;</code> labelled with the
              visible month, column headers for weekdays, <code>aria-current=&quot;date&quot;</code>{' '}
              on today, <code>aria-selected</code> on the selected day and{' '}
              <code>aria-disabled</code> on unavailable days.
            </li>
            <li>
              One day at a time is in the tab order (roving tabindex). Arrows move by day or week,
              Home/End jump to week bounds, PageUp/PageDown change months and Shift+PageUp/PageDown
              change years; Enter or Space selects.
            </li>
            <li>
              Month and year selects are labelled from the localised messages, and the previous/next
              buttons disable themselves beyond <code>min</code> and <code>max</code>.
            </li>
          </ul>
        </section>
        <section className="comp-section" aria-labelledby="theming">
          <h2 className="engine__section-title" id="theming">
            Theming &amp; states
          </h2>
          <ul className="comp-list">
            <li>
              Uses the same <code>@kernui/datepicker/styles.css</code> and token contract as
              DatePicker: <code>--kern-*</code> variables with <code>light-dark()</code> fallbacks.
            </li>
            <li>
              Day cells expose <code>data-selected</code>, <code>data-today</code>,{' '}
              <code>data-disabled</code> and <code>data-outside</code>, and week rows carry ISO week
              numbers in a <code>role=&quot;rowheader&quot;</code> cell — easy to target from custom
              CSS.
            </li>
            <li>
              Transitions are disabled under <code>prefers-reduced-motion</code>, and forced-colours
              mode draws system outlines for focus, selection and disabled days.
            </li>
          </ul>
        </section>
      </div>

      <nav className="comp-pager" aria-label="Component pages">
        <Link className="comp-pager__link" href="/components/date-picker/">
          <span className="comp-pager__hint">← Previous</span>
          <span className="comp-pager__name">DatePicker</span>
        </Link>
        <Link className="comp-pager__link comp-pager__link--next" href="/engine/">
          <span className="comp-pager__hint">Next →</span>
          <span className="comp-pager__name">Engine API</span>
        </Link>
      </nav>
    </div>
  );
}
