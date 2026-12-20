'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  CalendarBasicDemo,
  CalendarConstraintsDemo,
  CalendarControlledMonthDemo,
  CalendarLocaleDemo,
  DatePickerBasicDemo,
  DatePickerConstraintsDemo,
  DatePickerLocaleDemo,
  DatePickerTypingDemo,
  DatePickerWeekNumbersDemo,
  DateRangePickerBasicDemo,
  DateRangePickerConstraintsDemo,
  DateRangePickerLocaleDemo,
  DateRangePickerPresetsDemo,
  RangeCalendarBasicDemo,
} from './ComponentDemos';
import { ComponentPlayground } from './ComponentPlayground';
import { ThemeToggle } from './ThemeToggle';

type Viewport = 'mobile' | 'tablet' | 'desktop';
type Background = 'grid' | 'paper' | 'plain';
type PlaygroundSlug = 'calendar' | 'date-picker' | 'date-range-picker' | 'range-calendar';

interface Scenario {
  id: string;
  label: string;
  description: string;
  element?: ReactNode;
}

interface LabComponent {
  id: string;
  name: string;
  tagline: string;
  page: string;
  playground?: PlaygroundSlug;
  scenarios: Scenario[];
}

const COMPONENTS: LabComponent[] = [
  {
    id: 'date-picker',
    name: 'DatePicker',
    tagline: 'Input + calendar popover',
    page: '/components/date-picker/',
    playground: 'date-picker',
    scenarios: [
      {
        id: 'basic',
        label: 'Basic',
        description: 'Controlled value with clear button and a fixed “today”.',
        element: <DatePickerBasicDemo />,
      },
      {
        id: 'locale',
        label: 'Locales',
        description: 'English and Russian formatting, placeholders and messages side by side.',
        element: <DatePickerLocaleDemo />,
      },
      {
        id: 'typing',
        label: 'Typed input',
        description: 'Type a date or pick from the calendar; invalid input never emits.',
        element: <DatePickerTypingDemo />,
      },
      {
        id: 'constraints',
        label: 'Constraints',
        description: 'Weekends disabled, bounded to December–January.',
        element: <DatePickerConstraintsDemo />,
      },
      {
        id: 'weeks',
        label: 'Weeks & pattern',
        description: 'Custom format pattern, German locale and ISO week numbers.',
        element: <DatePickerWeekNumbersDemo />,
      },
    ],
  },
  {
    id: 'calendar',
    name: 'Calendar',
    tagline: 'Single-month grid',
    page: '/components/calendar/',
    playground: 'calendar',
    scenarios: [
      {
        id: 'basic',
        label: 'Selection',
        description: 'Controlled day with ISO week numbers.',
        element: <CalendarBasicDemo />,
      },
      {
        id: 'locale',
        label: 'Russian locale',
        description: 'Localised month names, weekdays and labels.',
        element: <CalendarLocaleDemo />,
      },
      {
        id: 'constraints',
        label: 'Booked dates',
        description: 'Unavailable days disabled with aria-disabled.',
        element: <CalendarConstraintsDemo />,
      },
      {
        id: 'month',
        label: 'Controlled month',
        description: 'External month navigation with onMonthChange.',
        element: <CalendarControlledMonthDemo />,
      },
    ],
  },
  {
    id: 'date-range-picker',
    name: 'DateRangePicker',
    tagline: 'Two fields + range popover',
    page: '/components/date-range-picker/',
    playground: 'date-range-picker',
    scenarios: [
      {
        id: 'basic',
        label: 'Two months',
        description: 'Hover preview, ink caps and cobalt ribbon; two months on desktop.',
        element: <DateRangePickerBasicDemo />,
      },
      {
        id: 'presets',
        label: 'Presets',
        description: 'Quick ranges beside the calendar; invalid presets are disabled.',
        element: <DateRangePickerPresetsDemo />,
      },
      {
        id: 'constraints',
        label: 'Nights & booked',
        description: 'Min/max nights and unavailable dates with live rejection reasons.',
        element: <DateRangePickerConstraintsDemo />,
      },
      {
        id: 'locale',
        label: 'Russian locale',
        description: 'Pluralised nights, presets, week numbers and dd.MM.yyyy input.',
        element: <DateRangePickerLocaleDemo />,
      },
    ],
  },
  {
    id: 'range-calendar',
    name: 'RangeCalendar',
    tagline: 'Inline two-month range grid',
    page: '/components/date-range-picker/',
    playground: 'range-calendar',
    scenarios: [
      {
        id: 'basic',
        label: 'Inline range',
        description: 'Two months side by side, weeks, hover preview and nights summary.',
        element: <RangeCalendarBasicDemo />,
      },
    ],
  },
];

function targetLabel(target: EventTarget | null): string {
  const el = target as HTMLElement | null;
  if (!el || typeof el.getAttribute !== 'function') return '';
  const aria = el.getAttribute('aria-label');
  if (aria) return aria;
  const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
  return text ? text.slice(0, 44) : el.tagName.toLowerCase();
}

interface LogEntry {
  id: number;
  kind: string;
  detail: string;
}

const LOGGED_KEYS = new Set([
  'Enter',
  ' ',
  'Escape',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);

export function KernLab() {
  const [componentId, setComponentId] = useState(COMPONENTS[0]?.id ?? 'date-picker');
  const [scenarioId, setScenarioId] = useState(COMPONENTS[0]?.scenarios[0]?.id ?? 'basic');
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [background, setBackground] = useState<Background>('grid');
  const [events, setEvents] = useState<LogEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const eventId = useRef(0);

  const component = COMPONENTS.find((item) => item.id === componentId) ?? COMPONENTS[0]!;
  const scenario =
    component.scenarios.find((item) => item.id === scenarioId) ?? component.scenarios[0]!;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const lab = params.get('lab');
    const story = params.get('story');
    const nextViewport = params.get('viewport');
    const nextBg = params.get('bg');
    const found = COMPONENTS.find((item) => item.id === lab);
    if (found) {
      setComponentId(found.id);
      const foundScenario = found.scenarios.find((item) => item.id === story);
      setScenarioId(foundScenario ? foundScenario.id : (found.scenarios[0]?.id ?? 'basic'));
    }
    if (nextViewport === 'mobile' || nextViewport === 'tablet' || nextViewport === 'desktop') {
      setViewport(nextViewport);
    }
    if (nextBg === 'grid' || nextBg === 'paper' || nextBg === 'plain') {
      setBackground(nextBg);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const params = new URLSearchParams(window.location.search);
    params.set('lab', componentId);
    params.set('story', scenarioId);
    params.set('viewport', viewport);
    params.set('bg', background);
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}?${params.toString()}${window.location.hash}`,
    );
  }, [componentId, scenarioId, viewport, background, hydrated]);

  const pushEvent = (kind: string, detail: string) => {
    eventId.current += 1;
    const id = eventId.current;
    setEvents((current) => [{ id, kind, detail }, ...current].slice(0, 12));
  };

  const selectComponent = (id: string) => {
    const next = COMPONENTS.find((item) => item.id === id);
    if (!next) return;
    setComponentId(next.id);
    setScenarioId(next.scenarios[0]?.id ?? 'basic');
    setEvents([]);
  };

  const playgroundSlug = scenario.id === 'playground' ? component.playground : undefined;

  return (
    <div className="lab">
      <aside className="lab__sidebar" aria-label="Lab components">
        <div className="lab__brand">
          <p className="dp-kicker">Kern Lab</p>
          <p className="lab__brand-title">Test bench</p>
          <p className="lab__brand-text">
            Isolated canvas, scenarios and an event log for every component.
          </p>
        </div>
        <nav className="lab__nav" aria-label="Components">
          {COMPONENTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="lab__nav-item"
              aria-current={item.id === component.id ? 'true' : undefined}
              onClick={() => selectComponent(item.id)}
            >
              <span className="lab__nav-name">{item.name}</span>
              <span className="lab__nav-tagline">{item.tagline}</span>
            </button>
          ))}
        </nav>
        <Link className="lab__back" href="/components/">
          ← All components
        </Link>
      </aside>

      <div className="lab__main">
        <header className="lab__head">
          <div>
            <p className="dp-kicker">Scenario</p>
            <h1 className="lab__title">{component.name}</h1>
            <p className="lab__scenario-desc">{scenario.description}</p>
          </div>
          <div className="lab__actions">
            <Link className="dp-button dp-button--outline dp-button--small" href={component.page}>
              Docs page
            </Link>
            {component.playground ? (
              <button
                type="button"
                className="dp-button dp-button--small"
                aria-pressed={scenario.id === 'playground'}
                onClick={() => setScenarioId(scenario.id === 'playground' ? 'basic' : 'playground')}
              >
                {scenario.id === 'playground' ? 'Back to scenarios' : 'Prop playground'}
              </button>
            ) : null}
          </div>
        </header>

        <div className="lab__tabs" role="tablist" aria-label="Scenarios">
          {component.scenarios.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              className="lab__tab"
              aria-selected={scenario.id === item.id}
              onClick={() => {
                setScenarioId(item.id);
                setEvents([]);
              }}
            >
              {item.label}
            </button>
          ))}
          {component.playground ? (
            <button
              type="button"
              role="tab"
              className="lab__tab lab__tab--playground"
              aria-selected={scenario.id === 'playground'}
              onClick={() => setScenarioId('playground')}
            >
              Props
            </button>
          ) : null}
        </div>

        <div className="lab__toolbar" role="toolbar" aria-label="Canvas settings">
          <div className="lab__group">
            <span className="lab__group-label">Viewport</span>
            {(['mobile', 'tablet', 'desktop'] as Viewport[]).map((item) => (
              <button
                key={item}
                type="button"
                className="lab__chip"
                aria-pressed={viewport === item}
                onClick={() => setViewport(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="lab__group">
            <span className="lab__group-label">Backdrop</span>
            {(['grid', 'paper', 'plain'] as Background[]).map((item) => (
              <button
                key={item}
                type="button"
                className="lab__chip"
                aria-pressed={background === item}
                onClick={() => setBackground(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="lab__group lab__group--end">
            <span className="lab__group-label">Theme</span>
            <ThemeToggle />
          </div>
        </div>

        <div className="lab__work">
          <div className="lab__canvas-wrap">
            <div
              className="lab__canvas"
              data-viewport={viewport}
              data-bg={background}
              onClickCapture={(event) => pushEvent('click', targetLabel(event.target))}
              onInputCapture={(event) => {
                const target = event.target as HTMLInputElement | HTMLTextAreaElement;
                if (target && 'value' in target) {
                  pushEvent('input', `${targetLabel(target)} → “${target.value}”`);
                }
              }}
              onChangeCapture={(event) => {
                const target = event.target as HTMLInputElement;
                if (
                  target &&
                  (target.type === 'checkbox' ||
                    target.type === 'radio' ||
                    target.tagName === 'SELECT')
                ) {
                  pushEvent('change', `${targetLabel(target)} → ${target.value}`);
                }
              }}
              onKeyDownCapture={(event) => {
                if (LOGGED_KEYS.has(event.key)) {
                  pushEvent('key', `${event.key === ' ' ? 'Space' : event.key}`);
                }
              }}
            >
              <div className="lab__stage">
                {playgroundSlug ? (
                  <ComponentPlayground slug={playgroundSlug} />
                ) : (
                  <div className="lab__scenario">{scenario.element}</div>
                )}
              </div>
            </div>
          </div>

          <aside className="lab__inspector" aria-label="Event log">
            <div className="lab__inspector-head">
              <span className="lab__inspector-title">Events</span>
              <button
                type="button"
                className="lab__clear"
                onClick={() => setEvents([])}
                disabled={events.length === 0}
              >
                Clear
              </button>
            </div>
            {events.length === 0 ? (
              <p className="lab__empty">
                Interact with the preview — clicks, typing, changes and navigation keys appear here.
              </p>
            ) : (
              <ol className="lab__events" aria-live="polite">
                {events.map((entry) => (
                  <li key={entry.id} className="lab__event">
                    <span className="lab__event-kind">{entry.kind}</span>
                    <span className="lab__event-detail">{entry.detail}</span>
                  </li>
                ))}
              </ol>
            )}
            <p className="lab__hint">
              Share this scenario by copying the page URL — component, story, viewport and backdrop
              are kept in the query string.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
