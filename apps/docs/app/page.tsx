import Link from 'next/link';
import { PresetExplorer } from '../components/PresetExplorer';

const installSnippet = `pnpm add @kernui/datepicker

# React components: Calendar and DatePicker (client-side)
import { DatePicker } from '@kernui/datepicker';
import '@kernui/datepicker/styles.css';

# Engine only — also works in server components and Node
import { getPresetRange } from '@kernui/datepicker/engine';`;

const features = [
  {
    glyph: '0kb',
    title: 'No date-library baggage',
    text: 'Calendar math, formatting, parsing and presets live in a small engine built on Intl. No date-fns, dayjs or Luxon behind your back.',
  },
  {
    glyph: 'civil',
    title: 'Civil dates by design',
    text: 'Every function works on a plain { year, month, day } value without ambient time zones or the current clock, so results never depend on where the code runs.',
  },
  {
    glyph: 'Intl',
    title: 'Localised through Intl',
    text: 'Month and weekday names come from the platform, including genitive forms such as Russian «12 марта 2026». English and Russian UI messages ship with the components.',
  },
  {
    glyph: 'TZ',
    title: 'Time zones, done properly',
    text: 'The roadmap includes DST-aware conversions where the value zone can differ from the display zone, and gaps are reported as unavailable instead of being silently shifted.',
  },
  {
    glyph: 'a11y',
    title: 'Accessible by default',
    text: 'Calendar and DatePicker follow the WAI-ARIA Authoring Practices: full keyboard selection, roving focus, focus management and screen-reader announcements.',
  },
  {
    glyph: 'css',
    title: 'One theme with Kern UI',
    text: 'The stylesheet reads the same --kern-* tokens as Kern UI and falls back to built-in light and dark defaults, so it inherits your theme when paired and still looks right on its own.',
  },
];

const stats = [
  { value: '66', label: 'engine exports' },
  { value: '242', label: 'tests' },
  { value: '4', label: 'time zones in CI' },
  { value: '0', label: 'runtime dependencies' },
];

const roadmap: Array<{ label: string; done: boolean }> = [
  { label: 'Engine: civil dates, calendar math, ISO weeks, month grid', done: true },
  {
    label: 'Engine: formatting and parsing through Intl (token patterns, month names)',
    done: true,
  },
  { label: 'Engine: presets, range and constraint helpers', done: true },
  { label: 'Engine API reference generated from TypeScript sources', done: true },
  { label: 'Calendar and DatePicker React components with token-driven styles', done: true },
  {
    label: 'Built-in English and Russian UI messages, dark mode and keyboard navigation',
    done: true,
  },
  { label: 'Engine: time zones and DST-safe conversions', done: false },
  {
    label: 'DateRangePicker and RangeCalendar: two-month grid, presets, nights limits, en/ru',
    done: true,
  },
  { label: 'DateTimePicker, TimePicker and headless hooks', done: false },
  {
    label: 'Optional modules: recurrence, natural-language input, availability slots',
    done: false,
  },
];

const engineSnippet = `import {
  createPlainDate,
  formatPlainDate,
  getPresetRange,
  parsePlainDate,
  validateRange,
} from '@kernui/datepicker';

const today = createPlainDate(2026, 12, 19);
const range = getPresetRange('last7Days', today);
// { start: 2026-12-13, end: 2026-12-19 } — inclusive

formatPlainDate(today, 'EEEE, d MMMM yyyy', { locale: 'ru-RU' });
// 'суббота, 19 декабря 2026'

parsePlainDate('12 марта 2026', 'd MMMM yyyy', { locale: 'ru-RU' });
// { year: 2026, month: 3, day: 12 }

validateRange({ start: range.start, end: range.end }, { minNights: 2, maxNights: 30 });
// { valid: true }`;

const plannedApiSnippet = `import { DateRangePicker } from '@kernui/datepicker';
import '@kernui/datepicker/styles.css';

<DateRangePicker
  value={range}
  onChange={setRange}
  locale="ru-RU"
  timeZone="Europe/Moscow"
  presets
  showTime
  showWeekNumbers
  minNights={2}
  maxNights={30}
  isDateUnavailable={(date) => booked.has(toISODateString(date))}
  clearable
/>;`;

export default function HomePage() {
  return (
    <>
      <section className="dp-hero">
        <div className="dp-container dp-hero__inner">
          <span className="dp-eyebrow">
            <span className="dp-eyebrow__dot" aria-hidden="true" />
            Early preview · v0.2.0 · engine + components · available on npm · MIT
          </span>
          <h1 className="dp-hero__title">
            Dates, ranges and time zones —{' '}
            <span className="dp-hero__accent">without the date library</span>
          </h1>
          <p className="dp-hero__lead">
            Kern Datepicker is an accessible date and time picker toolkit for React, developed in
            its own repository as the flagship sibling of Kern UI. A pure TypeScript engine — civil
            dates, ISO weeks, month grids, Intl formatting and parsing, range presets and
            constraints, 66 documented exports, zero dependencies — powers the first React
            components: Calendar, DatePicker, DateRangePicker and RangeCalendar, with two-month
            desktop range grids, hover previews, presets, full keyboard support, localised names and
            token-driven styles. DateTimePicker and TimePicker come next.
          </p>
          <div className="dp-actions">
            <Link className="dp-button" href="/components/date-picker/">
              Open DatePicker
            </Link>
            <Link className="dp-button dp-button--outline" href="/components/calendar/">
              Calendar
            </Link>
            <a className="dp-button dp-button--outline" href="#playground">
              Try the engine
            </a>
          </div>
          <div className="dp-hero__install">
            <p className="dp-code__label">terminal</p>
            <pre className="dp-code">
              <code>{installSnippet}</code>
            </pre>
          </div>
        </div>
      </section>

      <section className="dp-stats" aria-label="Project facts">
        <div className="dp-container dp-stats__inner">
          {stats.map((stat) => (
            <div className="dp-stats__item" key={stat.label}>
              <span className="dp-stats__value">{stat.value}</span>
              <span className="dp-stats__label">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="dp-section">
        <div className="dp-container">
          <div className="dp-section__head">
            <p className="dp-kicker">Why another picker</p>
            <h2 className="dp-section__title">
              The picker is the easy part. The calendar is the hard part.
            </h2>
            <p className="dp-lead">
              Most date pickers either hide a date library inside or leave the difficult cases —
              leap years, month-end clamping, ISO weeks, DST, genitive month names, range rules — to
              the application. Kern Datepicker puts those cases in a tested engine first and layers
              hooks and components on top.
            </p>
          </div>
          <div className="dp-grid">
            {features.map((feature) => (
              <article className="dp-card" key={feature.title}>
                <span className="dp-card__icon" aria-hidden="true">
                  {feature.glyph}
                </span>
                <h3 className="dp-card__title">{feature.title}</h3>
                <p className="dp-card__text">{feature.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dp-section" id="playground">
        <div className="dp-container">
          <div className="dp-section__head">
            <p className="dp-kicker">Live playground</p>
            <h2 className="dp-section__title">The engine is already running in your browser</h2>
            <p className="dp-lead">
              Pick a reference date and a preset. Every range below is computed by the published{' '}
              <code>@kernui/datepicker</code> package, not hard-coded.
            </p>
          </div>
          <div className="dp-playground__grid">
            <PresetExplorer />
            <div>
              <p className="dp-code__label">example.ts</p>
              <pre className="dp-code">
                <code>{engineSnippet}</code>
              </pre>
            </div>
          </div>
          <div className="dp-cta-row">
            <p>
              <strong>Every export has a page.</strong> Signatures, JSDoc and examples are generated
              from the TypeScript sources.
            </p>
            <Link className="dp-button dp-button--outline" href="/engine/">
              Open the engine API
            </Link>
          </div>
        </div>
      </section>

      <section className="dp-section" id="roadmap">
        <div className="dp-container">
          <div className="dp-section__head">
            <p className="dp-kicker">Roadmap</p>
            <h2 className="dp-section__title">Built in layers, in the open</h2>
            <p className="dp-lead">
              The engine ships first so every later component sits on tested ground. Checked items
              are already on <code>main</code>.
            </p>
          </div>
          <ul className="dp-roadmap">
            {roadmap.map((item) => (
              <li className="dp-roadmap__item" key={item.label} data-done={item.done}>
                <span className="dp-roadmap__mark" aria-hidden="true">
                  ✓
                </span>
                <span>
                  {item.label}
                  <span className="dp-sr-only">{item.done ? ' — shipped' : ' — planned'}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="dp-section">
        <div className="dp-container">
          <div className="dp-section__head">
            <p className="dp-kicker">How it is built</p>
            <h2 className="dp-section__title">Engine, hooks, components</h2>
          </div>
          <ol className="dp-arch">
            <li className="dp-arch__step">
              <h3>Engine</h3>
              <p>
                Pure TypeScript with no React and no ambient time. Unit tests run under UTC,
                Europe/Moscow, America/New_York and Asia/Kathmandu on every pull request.
              </p>
            </li>
            <li className="dp-arch__step">
              <h3>Hooks</h3>
              <p>
                <code>useDatePicker</code> and friends orchestrate selection state, focus and
                keyboard behaviour, exposing everything a custom UI needs.
              </p>
            </li>
            <li className="dp-arch__step">
              <h3>Components</h3>
              <p>
                Styled <code>Calendar</code>, <code>DatePicker</code>, <code>RangeCalendar</code>{' '}
                and <code>DateRangePicker</code> are built on the same primitives, with{' '}
                <code>DateTimePicker</code> and <code>TimePicker</code> coming next.
              </p>
            </li>
          </ol>
        </div>
      </section>

      <section className="dp-section">
        <div className="dp-container">
          <div className="dp-section__head">
            <p className="dp-kicker">Coming next</p>
            <h2 className="dp-section__title">DateRangePicker</h2>
            <p className="dp-lead">
              The range picker is next on the roadmap. The engine functions it builds on —{' '}
              <code>nextRangeOnSelect</code>, <code>validateRange</code>, <code>countNights</code>{' '}
              and the preset helpers — are already shipped and documented in the{' '}
              <Link href="/engine/">engine reference</Link>.
            </p>
          </div>
          <pre className="dp-code">
            <code>{plannedApiSnippet}</code>
          </pre>
        </div>
      </section>

      <section className="dp-section">
        <div className="dp-container">
          <div className="dp-callout">
            <div>
              <h2>Building the rest of the interface?</h2>
              <p>
                Kern UI is the component pack that goes with this picker: buttons, form fields,
                cards and badges today, with overlays and comboboxes on the way. Both projects share
                the same design tokens.
              </p>
            </div>
            <a
              className="dp-button dp-button--outline"
              href="https://imbanagibator.github.io/kern-ui/"
              target="_blank"
              rel="noreferrer"
            >
              Explore Kern UI
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
