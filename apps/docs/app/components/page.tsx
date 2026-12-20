import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Components',
  description:
    'React date and time picker components from @kernui/datepicker: DatePicker, Calendar, DateRangePicker and RangeCalendar with live examples, generated props tables, accessibility notes and theming hooks.',
  alternates: { canonical: '/components/' },
};

const COMPONENTS = [
  {
    href: '/components/date-picker/',
    name: 'DatePicker',
    summary:
      'Text input with a calendar popover: pick or type, keyboard navigation, constraints, clearable, form wiring and en/ru messages.',
  },
  {
    href: '/components/calendar/',
    name: 'Calendar',
    summary:
      'The month grid on its own: month and year selects, ISO week numbers, localised names, full keyboard support and controlled month.',
  },
  {
    href: '/components/date-range-picker/',
    name: 'DateRangePicker & RangeCalendar',
    summary:
      'Two fields and a two-month range calendar: hover preview, cobalt ribbon, presets, nights limits, unavailable dates, typed input, localisation and a standalone RangeCalendar export.',
  },
];

export default function ComponentsIndexPage() {
  return (
    <div className="dp-container comp-page">
      <header className="comp-head">
        <p className="dp-kicker">Components</p>
        <h1 className="engine__title">Pick a date — or a whole range — and drop it into React</h1>
        <p className="engine__lead">
          Three component families ship in <code>@kernui/datepicker</code>, all built on the same
          pure TypeScript engine — including the standalone <code>RangeCalendar</code>. Every page
          has live examples, a props table generated from the TypeScript sources, accessibility
          notes and theming hooks.
        </p>
      </header>

      <ul className="comp-index">
        {COMPONENTS.map((entry) => (
          <li key={entry.href}>
            <Link className="dp-card comp-index__card" href={entry.href}>
              <span className="dp-card__title">{entry.name}</span>
              <span className="dp-card__text">{entry.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
