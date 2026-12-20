'use client';

import { useEffect, useMemo, useState } from 'react';
import { LiveEditor, LiveError, LivePreview, LiveProvider } from 'react-live';
import {
  Calendar,
  DatePicker,
  DateRangePicker,
  RangeCalendar,
  createPlainDate,
  toISODateString,
} from '@kernui/datepicker';
import api from '../generated/components-api.json';
import { copyText } from '../lib/clipboard';

type Value = string | boolean;
type Slug = 'date-picker' | 'calendar' | 'date-range-picker' | 'range-calendar';

interface Control {
  prop: string;
  label?: string;
  options?: string[];
  kind?: 'text';
  default: Value;
}

const DATES = (year: number, month: number, day: number) =>
  `createPlainDate(${year}, ${month}, ${day})`;

const CONTROLS: Record<Slug, Control[]> = {
  'date-picker': [
    { prop: 'label', label: 'label', kind: 'text', default: 'Start date' },
    { prop: 'locale', options: ['en-US', 'ru-RU', 'de-DE'], default: 'en-US' },
    { prop: 'weekStartsOn', options: ['1', '0'], default: '1' },
    {
      prop: 'format',
      options: ['default', 'yyyy-MM-dd', 'dd.MM.yyyy', 'd MMMM yyyy'],
      default: 'default',
    },
    { prop: 'clearable', default: true },
    { prop: 'showWeekNumbers', default: false },
    { prop: 'disabled', default: false },
    { prop: 'readOnly', default: false },
    { prop: 'required', default: false },
    { prop: 'invalid', default: false },
    { prop: 'error', label: 'error message', default: false },
    {
      prop: 'constraints',
      label: 'constraints (min/max/isDateDisabled)',
      options: ['none', 'dec-jan', 'weekdays-only'],
      default: 'none',
    },
  ],
  calendar: [
    { prop: 'locale', options: ['en-US', 'ru-RU', 'de-DE'], default: 'en-US' },
    { prop: 'weekStartsOn', options: ['1', '0'], default: '1' },
    {
      prop: 'value',
      label: 'selected day',
      options: ['none', '2026-12-19'],
      default: '2026-12-19',
    },
    { prop: 'showWeekNumbers', default: true },
    { prop: 'showOutsideDays', default: true },
    { prop: 'fixedWeeks', default: true },
    {
      prop: 'constraints',
      label: 'constraints (min/max/isDateDisabled)',
      options: ['none', 'dec-jan', 'weekdays-only', 'booked'],
      default: 'none',
    },
  ],
  'date-range-picker': [
    { prop: 'locale', options: ['en-US', 'ru-RU', 'de-DE'], default: 'en-US' },
    { prop: 'weekStartsOn', options: ['1', '0'], default: '1' },
    {
      prop: 'format',
      options: ['default', 'yyyy-MM-dd', 'dd.MM.yyyy', 'd MMMM yyyy'],
      default: 'default',
    },
    { prop: 'numberOfMonths', options: ['responsive', '1', '2'], default: 'responsive' },
    {
      prop: 'presets',
      label: 'presets',
      options: ['none', 'last7Days,thisMonth', 'all'],
      default: 'none',
    },
    { prop: 'minNights', options: ['0', '1', '2', '3'], default: '1' },
    { prop: 'maxNights', options: ['none', '7', '14', '30'], default: 'none' },
    { prop: 'clearable', default: true },
    { prop: 'showWeekNumbers', default: false },
    { prop: 'disabled', default: false },
    { prop: 'required', default: false },
    { prop: 'error', label: 'error message', default: false },
    {
      prop: 'constraints',
      label: 'constraints (min/max/isDateDisabled)',
      options: ['none', 'dec-jan', 'weekdays-only', 'booked'],
      default: 'none',
    },
  ],
  'range-calendar': [
    { prop: 'locale', options: ['en-US', 'ru-RU', 'de-DE'], default: 'en-US' },
    { prop: 'weekStartsOn', options: ['1', '0'], default: '1' },
    { prop: 'numberOfMonths', options: ['1', '2'], default: '2' },
    {
      prop: 'defaultValue',
      label: 'selected range',
      options: ['none', '2026-12-10..14'],
      default: '2026-12-10..14',
    },
    { prop: 'minNights', options: ['0', '1', '2'], default: '1' },
    { prop: 'showWeekNumbers', default: false },
    { prop: 'showOutsideDays', default: true },
    { prop: 'fixedWeeks', default: true },
    {
      prop: 'constraints',
      label: 'constraints (min/max/isDateDisabled)',
      options: ['none', 'dec-jan', 'weekdays-only', 'booked'],
      default: 'none',
    },
  ],
};

const SCOPE = {
  DatePicker,
  Calendar,
  DateRangePicker,
  RangeCalendar,
  createPlainDate,
  toISODateString,
};

const API = api as Record<string, { props: Array<{ name: string; description: string }> }>;

const API_NAMES: Record<Slug, string> = {
  'date-picker': 'DatePicker',
  calendar: 'Calendar',
  'date-range-picker': 'DateRangePicker',
  'range-calendar': 'RangeCalendar',
};

function apiName(slug: Slug): string {
  return API_NAMES[slug];
}

function defaultsFor(slug: Slug): Record<string, Value> {
  const values: Record<string, Value> = {};
  for (const control of CONTROLS[slug]) values[control.prop] = control.default;
  return values;
}

function str(value: Value): string {
  return `"${String(value).replace(/"/g, "'").replace(/\s+/g, ' ')}"`;
}

function constraintLines(kind: string): string[] {
  if (kind === 'none') return [];
  const lines: string[] = [
    `  min={createPlainDate(2026, 12, 1)}`,
    `  max={createPlainDate(2027, 1, 31)}`,
  ];
  if (kind === 'weekdays-only') {
    lines.push(
      `  isDateDisabled={(date) =>`,
      `    [0, 6].includes(new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay())}`,
    );
  }
  if (kind === 'booked') {
    lines.push(
      `  isDateDisabled={(date) =>`,
      `    ['2026-12-24', '2026-12-25', '2026-12-31'].includes(toISODateString(date))}`,
    );
  }
  return lines;
}

function buildBody(slug: Slug, v: Record<string, Value>): string {
  if (slug === 'date-picker') {
    const lines = ['<DatePicker', `  label=${str(v.label)}`, `  locale=${str(v.locale)}`];
    if (v.format !== 'default') lines.push(`  format=${str(v.format)}`);
    if (v.weekStartsOn !== '1') lines.push(`  weekStartsOn={0}`);
    lines.push(`  defaultValue={${DATES(2026, 12, 19)}}`, `  today={${DATES(2026, 12, 19)}}`);
    for (const flag of [
      'clearable',
      'showWeekNumbers',
      'disabled',
      'readOnly',
      'required',
      'invalid',
    ]) {
      if (v[flag]) lines.push(`  ${flag}`);
    }
    if (v.error) lines.push(`  error="A date is required."`);
    lines.push(...constraintLines(String(v.constraints)));
    lines.push('/>');
    return lines.join('\n');
  }

  if (slug === 'calendar') {
    const lines = [
      '<Calendar',
      `  locale=${str(v.locale)}`,
      `  defaultMonth={${DATES(2026, 12, 1)}}`,
    ];
    if (v.weekStartsOn !== '1') lines.push(`  weekStartsOn={0}`);
    if (v.value === '2026-12-19') lines.push(`  value={${DATES(2026, 12, 19)}}`);
    lines.push(`  today={${DATES(2026, 12, 19)}}`);
    if (!v.showWeekNumbers) lines.push(`  showWeekNumbers={false}`);
    if (!v.showOutsideDays) lines.push(`  showOutsideDays={false}`);
    if (!v.fixedWeeks) lines.push(`  fixedWeeks={false}`);
    lines.push(...constraintLines(String(v.constraints)));
    lines.push('/>');
    return lines.join('\n');
  }

  if (slug === 'date-range-picker') {
    const lines = ['<DateRangePicker', `  label="Stay dates"`, `  locale=${str(v.locale)}`];
    if (v.format !== 'default') lines.push(`  format=${str(v.format)}`);
    if (v.weekStartsOn !== '1') lines.push(`  weekStartsOn={0}`);
    if (v.numberOfMonths !== 'responsive') {
      lines.push(`  numberOfMonths={${Number(v.numberOfMonths)}}`);
    }
    if (v.presets === 'all') lines.push('  presets');
    else if (v.presets !== 'none') {
      lines.push(
        `  presets={[${String(v.presets)
          .split(',')
          .map((name) => str(name))
          .join(', ')}]}`,
      );
    }
    if (v.minNights !== '0') lines.push(`  minNights={${Number(v.minNights)}}`);
    if (v.maxNights !== 'none') lines.push(`  maxNights={${Number(v.maxNights)}}`);
    lines.push(
      `  defaultValue={{ start: ${DATES(2026, 12, 10)}, end: ${DATES(2026, 12, 14)} }}`,
      `  today={${DATES(2026, 12, 19)}}`,
    );
    for (const flag of ['clearable', 'showWeekNumbers', 'disabled', 'required']) {
      if (v[flag]) lines.push(`  ${flag}`);
    }
    if (v.error) lines.push(`  error="Pick both dates."`);
    lines.push(...constraintLines(String(v.constraints)));
    lines.push('/>');
    return lines.join('\n');
  }

  const lines = [
    '<RangeCalendar',
    `  locale=${str(v.locale)}`,
    `  numberOfMonths={${Number(v.numberOfMonths)}}`,
    `  defaultMonth={${DATES(2026, 12, 1)}}`,
    `  today={${DATES(2026, 12, 19)}}`,
  ];
  if (v.weekStartsOn !== '1') lines.push(`  weekStartsOn={0}`);
  if (v.defaultValue !== 'none') {
    lines.push(`  defaultValue={{ start: ${DATES(2026, 12, 10)}, end: ${DATES(2026, 12, 14)} }}`);
  }
  if (v.minNights !== '0') lines.push(`  minNights={${Number(v.minNights)}}`);
  if (v.showWeekNumbers) lines.push('  showWeekNumbers');
  if (!v.showOutsideDays) lines.push('  showOutsideDays={false}');
  if (!v.fixedWeeks) lines.push('  fixedWeeks={false}');
  lines.push(...constraintLines(String(v.constraints)));
  lines.push('/>');
  return lines.join('\n');
}

const IMPORT_HEADERS: Record<Slug, string> = {
  'date-picker': `import { DatePicker, createPlainDate } from '@kernui/datepicker';\nimport '@kernui/datepicker/styles.css';`,
  calendar: `import { Calendar, createPlainDate } from '@kernui/datepicker';\nimport '@kernui/datepicker/styles.css';`,
  'date-range-picker': `import { DateRangePicker, createPlainDate } from '@kernui/datepicker';\nimport '@kernui/datepicker/styles.css';`,
  'range-calendar': `import { RangeCalendar, createPlainDate } from '@kernui/datepicker';\nimport '@kernui/datepicker/styles.css';`,
};

export interface ComponentPlaygroundProps {
  slug: Slug;
}

/**
 * Interactive prop constructor for the DatePicker and Calendar pages: controls
 * drive a generated react-live program rendered as the preview, and the code
 * block is editable — changes run instantly. Prop values are mirrored into
 * the URL as pg_<prop>=… so a configuration can be shared as a link.
 */
export function ComponentPlayground({ slug }: ComponentPlaygroundProps) {
  const controls = useMemo(() => CONTROLS[slug], [slug]);
  const [values, setValues] = useState<Record<string, Value>>(() => defaultsFor(slug));
  const [editedCode, setEditedCode] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [width, setWidth] = useState<'full' | 'narrow'>('full');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = defaultsFor(slug);
    for (const control of CONTROLS[slug]) {
      const raw = params.get(`pg_${control.prop}`);
      if (raw === null) continue;
      if (typeof control.default === 'boolean') next[control.prop] = raw === 'true';
      else if (control.options && !control.options.includes(raw)) continue;
      else next[control.prop] = raw;
    }
    setValues(next);
    setHydrated(true);
  }, [slug]);

  const update = (prop: string, value: Value) => {
    setValues((current) => ({ ...current, [prop]: value }));
    setEditedCode(null);
  };

  const reset = () => {
    setValues(defaultsFor(slug));
    setEditedCode(null);
  };

  const generated = useMemo(() => buildBody(slug, values), [slug, values]);
  const code = editedCode ?? generated;

  useEffect(() => {
    if (!hydrated) return;
    const params = new URLSearchParams(window.location.search);
    for (const control of controls) {
      const current = String(values[control.prop] ?? control.default);
      if (current === String(control.default)) params.delete(`pg_${control.prop}`);
      else params.set(`pg_${control.prop}`, current);
    }
    const query = params.toString();
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
    );
  }, [values, hydrated, controls]);

  const handleCopy = async () => {
    const ok = await copyText(`${IMPORT_HEADERS[slug]}\n\n${code}`);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const note =
    slug === 'date-picker'
      ? '“today” is fixed to 19 December 2026 in the preview. The field is uncontrolled with a defaultValue, so clearing works without extra state.'
      : slug === 'calendar'
        ? '“today” is fixed to 19 December 2026. The preview shows the selected day from the value prop; use onSelect in your own state to react to clicks.'
        : '“today” is fixed to 19 December 2026. Open the popover, pick a start and an end date, or use presets and typed input; invalid ranges explain why.';

  return (
    <LiveProvider code={code} scope={SCOPE} language="tsx">
      <div className="pg">
        <div className="pg__toolbar">
          <span className="pg__hint">
            Control the props — code and preview follow. Edit the code and it runs immediately.{' '}
            {note}
          </span>
          <div className="pg__toolbar-actions">
            <button
              type="button"
              className="pg__chip"
              aria-pressed={width === 'full'}
              onClick={() => setWidth('full')}
            >
              Full width
            </button>
            <button
              type="button"
              className="pg__chip"
              aria-pressed={width === 'narrow'}
              onClick={() => setWidth('narrow')}
            >
              Narrow
            </button>
            <button type="button" className="pg__chip" onClick={reset}>
              Reset props
            </button>
          </div>
        </div>

        <div className="pg__body">
          <div className="pg__controls" role="group" aria-label={`${apiName(slug)} props`}>
            {controls.map((control) => {
              const value = values[control.prop] ?? control.default;
              const description =
                API[apiName(slug)]?.props.find((entry) => entry.name === control.prop)
                  ?.description ?? '';
              const label = control.label ?? control.prop;
              if (typeof control.default === 'boolean') {
                return (
                  <label className="pg__control pg__control--toggle" key={control.prop}>
                    <span className="pg__control-name">
                      <code>{label}</code>
                      <input
                        type="checkbox"
                        checked={Boolean(value)}
                        onChange={(event) => update(control.prop, event.target.checked)}
                      />
                    </span>
                    {description ? <span className="pg__control-desc">{description}</span> : null}
                  </label>
                );
              }
              return (
                <label className="pg__control" key={control.prop}>
                  <span className="pg__control-name">
                    <code>{label}</code>
                  </span>
                  {control.options ? (
                    <select
                      className="pg__select"
                      value={String(value)}
                      onChange={(event) => update(control.prop, event.target.value)}
                    >
                      {control.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className="pg__input"
                      type="text"
                      value={String(value)}
                      onChange={(event) => update(control.prop, event.target.value)}
                    />
                  )}
                  {description ? <span className="pg__control-desc">{description}</span> : null}
                </label>
              );
            })}
          </div>

          <div className="pg__stage">
            <div className="pg__preview" data-width={width}>
              <LivePreview />
            </div>
            <LiveError className="pg__error" />
            <div className="dp-code pg__code">
              <div className="docs-code__bar">
                <span className="docs-code__label">
                  {editedCode !== null ? 'live code · edited' : 'live code · follows the props'}
                </span>
                <span className="pg__code-actions">
                  {editedCode !== null ? (
                    <button
                      type="button"
                      className="docs-code__copy"
                      onClick={() => setEditedCode(null)}
                    >
                      Sync to props
                    </button>
                  ) : null}
                  <button type="button" className="docs-code__copy" onClick={handleCopy}>
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </span>
              </div>
              <LiveEditor className="pg__editor" onChange={(next) => setEditedCode(next)} />
            </div>
          </div>
        </div>
      </div>
    </LiveProvider>
  );
}
