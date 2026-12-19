<div align="center">

# Kern Datepicker

**Dates, ranges and time zones — without the date library.**

An accessible, dependency-free date and time picker toolkit for React, built on a pure TypeScript
engine. Deterministic civil-date arithmetic, `Intl`-powered localisation, range presets and
constraints — with zero runtime dependencies.

[![CI](https://github.com/ImbaNagibator/kern-datepicker/actions/workflows/ci.yml/badge.svg)](https://github.com/ImbaNagibator/kern-datepicker/actions/workflows/ci.yml)
[![Docs](https://github.com/ImbaNagibator/kern-datepicker/actions/workflows/docs.yml/badge.svg)](https://github.com/ImbaNagibator/kern-datepicker/actions/workflows/docs.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Status: early preview](https://img.shields.io/badge/status-engine%20shipped%2C%20components%20next-orange.svg)](#status)

[Documentation](https://imbanagibator.github.io/kern-datepicker/) · [Engine API](https://imbanagibator.github.io/kern-datepicker/engine/) · [Kern UI](https://github.com/ImbaNagibator/kern-ui)

<img src="./assets/docs-landing.png" alt="Kern Datepicker documentation landing page with the live preset explorer" width="100%" />

</div>

## Status

**Early preview (v0.1.0).** The pure TypeScript **engine and the first React components — `Calendar`
and `DatePicker` — are shipped**: 66 engine exports, 216 tests run under four time zones (`UTC`,
`Europe/Moscow`, `America/New_York`, `Asia/Kathmandu`) on every pull request. `DateRangePicker`,
`DateTimePicker`, `TimePicker`, headless hooks and time-zone/DST conversions come next — see the
[roadmap](#roadmap).

> **Not on npm yet.** `@kern-ui/datepicker` is not published to npm; an npm release is on the
> roadmap. Until then, build the package from this repository and link it as a local dependency.

## Quick start

```bash
# 1. Clone, install and build the package
git clone https://github.com/ImbaNagibator/kern-datepicker.git
cd kern-datepicker
pnpm install
pnpm build
```

```jsonc
// 2. package.json of your app
{
  "dependencies": {
    "@kern-ui/datepicker": "file:../kern-datepicker/packages/datepicker",
  },
}
```

```ts
// 3. Use the engine — in React, Node or anywhere JavaScript runs
import {
  createPlainDate,
  formatPlainDate,
  getPresetRange,
  parsePlainDate,
} from '@kern-ui/datepicker';

const today = createPlainDate(2026, 12, 19); // Saturday
const range = getPresetRange('last7Days', today);
// { start: 2026-12-13, end: 2026-12-19 } — inclusive

formatPlainDate(today, "EEEE, d MMMM yyyy 'г.'", { locale: 'ru-RU' });
// 'суббота, 19 декабря 2026 г.'

parsePlainDate('12 марта 2026', 'd MMMM yyyy', { locale: 'ru-RU' });
// { year: 2026, month: 3, day: 12 }
```

```tsx
// 4. Or drop the React picker into a component
import { useState } from 'react';
import { DatePicker, type PlainDate } from '@kern-ui/datepicker';
import '@kern-ui/datepicker/styles.css';

export function StartDateField() {
  const [date, setDate] = useState<PlainDate | null>(null);

  return (
    <DatePicker
      label="Start date"
      name="start"
      locale="ru-RU"
      clearable
      value={date}
      onChange={setDate}
    />
  );
}
```

The stylesheet resolves Kern UI's `--kern-*` tokens with built-in light/dark fallbacks — import it
once and it follows `data-kern-theme` when Kern UI is present, or the system colour scheme on its
own. The React entry is marked `"use client"`; import engine functions from
`@kern-ui/datepicker/engine` in server components or Node.

## Why Kern Datepicker

Most date pickers either hide a date library inside or leave the hard cases — leap years, month-end
clamping, ISO weeks, DST, genitive month names, range rules — to the application. Kern Datepicker
puts those cases in a tested engine first and layers hooks and components on top.

- **No date-library baggage.** No `date-fns`, `dayjs` or `Luxon`: calendar math, formatting, parsing
  and presets are a small engine built on `Intl`.
- **Civil dates by design.** Every function works on a plain `{ year, month, day }` value without
  ambient time zones or the current clock, so results never depend on where the code runs.
- **Localised through `Intl`.** Month and weekday names come from the platform, including genitive
  forms such as Russian «12 марта 2026».
- **Accessible by default.** The upcoming components follow the WAI-ARIA Authoring Practices for
  keyboard selection, range picking, focus management and screen-reader announcements.
- **One theme with Kern UI.** The stylesheet will read the same `--kern-*` tokens as
  [Kern UI](https://github.com/ImbaNagibator/kern-ui) and fall back to built-in defaults.

## What is in the engine

Every export has a card in the [Engine API reference](https://imbanagibator.github.io/kern-datepicker/engine/)
with its signature, JSDoc description and an example — generated from the TypeScript sources.

| Module      | What it does                                                                                                            | Exports |
| ----------- | ----------------------------------------------------------------------------------------------------------------------- | ------- |
| Types       | `PlainDate`, `Weekday`, `DateRange`, `PartialDateRange`, month-grid options                                             | 6       |
| Civil dates | Validated construction, comparisons, `addDays`/`addMonths`/`addYears`, `differenceInDays`, ISO strings, `Date` adapters | 20      |
| Calendar    | Weekday lookup, week and month boundaries, `eachDay`, ISO 8601 weeks, `getMonthGrid`                                    | 10      |
| Formatting  | `formatPlainDate` with a token pattern, quoted literals, localised names, `getWeekdayLabels`                            | 8       |
| Parsing     | `parsePlainDate` for the same patterns — anchored, case-insensitive, strict                                             | 2       |
| Presets     | `PRESET_NAMES`, `getPresetRange`, `getPresetRanges` for ten common ranges                                               | 6       |
| Constraints | Date limits, `validateRange` with specific reasons, nights, membership, `nextRangeOnSelect`                             | 14      |

### Civil dates and arithmetic

```ts
import {
  addMonths,
  createPlainDate,
  differenceInDays,
  fromISODateString,
  toISODateString,
} from '@kern-ui/datepicker';

addMonths(createPlainDate(2026, 1, 31), 1); // { year: 2026, month: 2, day: 28 } — clamped to month end
addMonths(createPlainDate(2024, 1, 31), 1); // { year: 2024, month: 2, day: 29 } — leap year
toISODateString(addMonths(createPlainDate(2024, 2, 29), 1)); // '2024-03-29'

differenceInDays(createPlainDate(2026, 3, 12), createPlainDate(2026, 3, 1)); // 11
fromISODateString('2026-02-30'); // null — impossible date
fromISODateString('2026-3-12'); // null — strict YYYY-MM-DD
```

### Weeks, months and grids

```ts
import {
  createPlainDate,
  getISOWeekNumber,
  getISOWeekYear,
  getMonthGrid,
} from '@kern-ui/datepicker';

getISOWeekNumber(createPlainDate(2021, 1, 1)); // 53
getISOWeekYear(createPlainDate(2021, 1, 1)); // 2020 — week 53 belongs to the previous year

const february = getMonthGrid(2024, 2, { fixedWeeks: true });
february.length; // 6 rows, so a calendar never changes height between months
february[0].days[0]; // { year: 2024, month: 1, day: 29 } — Monday before 1 February
february[0].weekNumber; // 5
```

### Localised formatting and parsing

```ts
import { createPlainDate, formatPlainDate, parsePlainDate } from '@kern-ui/datepicker';

const date = createPlainDate(2026, 3, 12); // Thursday

formatPlainDate(date, 'EEEE, MMMM d, yyyy');
// 'Thursday, March 12, 2026'
formatPlainDate(date, "d MMMM yyyy 'г.'", { locale: 'ru-RU' });
// '12 марта 2026 г.'
formatPlainDate(date, 'd. MMMM yyyy', { locale: 'de-DE' });
// '12. März 2026'

parsePlainDate('12 марта 2026', 'd MMMM yyyy', { locale: 'ru-RU' });
// { year: 2026, month: 3, day: 12 }
parsePlainDate('31.02.2026', 'dd.MM.yyyy'); // null — impossible date
parsePlainDate('2026-3-12', 'yyyy-MM-dd'); // null — dd/MM require two digits
```

Supported tokens: `yyyy`, `yy`, `MMMM`, `MMM`, `MM`, `M`, `dd`, `d`, `EEEE`, `EEE`, `EEEEE`. Wrap
literal text in single quotes. Unknown letter runs throw a `RangeError` instead of leaking into the
output. The default locale is `en-US`.

### Presets

```ts
import {
  createPlainDate,
  getPresetRange,
  getPresetRanges,
  toISODateString,
} from '@kern-ui/datepicker';

const today = createPlainDate(2026, 12, 19); // Saturday
const show = (range) => [range.start, range.end].map(toISODateString).join(' … ');

show(getPresetRange('last7Days', today)); // '2026-12-13 … 2026-12-19'
show(getPresetRange('thisWeek', today)); // '2026-12-14 … 2026-12-20' — Monday to Sunday
show(getPresetRange('lastMonth', today)); // '2026-11-01 … 2026-11-30'
show(getPresetRange('thisWeek', today, { weekStartsOn: 0 })); // '2026-12-13 … 2026-12-19'

getPresetRanges(today, ['thisMonth', 'today']).map((preset) => preset.name);
// ['thisMonth', 'today']
```

Presets: `today`, `yesterday`, `last7Days`, `last30Days`, `thisWeek`, `lastWeek`, `thisMonth`,
`lastMonth`, `thisYear` (1 January → today) and `lastYear`. All ranges are inclusive.

### Range constraints and selection

```ts
import {
  createPlainDate,
  nextRangeOnSelect,
  toISODateString,
  validateRange,
} from '@kern-ui/datepicker';

const booked = new Set(['2026-12-16']);
const limits = {
  min: createPlainDate(2026, 12, 1),
  max: createPlainDate(2027, 1, 31),
  isDateDisabled: (date) => booked.has(toISODateString(date)),
  minNights: 2,
  maxNights: 14,
};
const day = (value) => createPlainDate(2026, 12, value);

validateRange({ start: day(14), end: day(18) }, limits);
// { valid: false, reason: 'contains-disabled' } — 16 December is unavailable
validateRange({ start: day(18), end: day(21) }, limits);
// { valid: true }
validateRange({ start: day(18), end: day(19) }, limits);
// { valid: false, reason: 'too-short' } — one night, two required

nextRangeOnSelect({ start: null, end: null }, day(19));
// { range: { start: 19 Dec, end: null }, complete: false } — first click opens a range
nextRangeOnSelect({ start: day(19), end: null }, day(10));
// { range: { start: 10 Dec, end: 19 Dec }, complete: true } — bounds swap when picking earlier
```

Failure reasons reported by `validateRange`: `incomplete`, `reversed`, `disabled`,
`contains-disabled`, `too-short`, `too-long`.

<img src="./assets/docs-engine.png" alt="Kern Datepicker Engine API reference page" width="100%" />

## Components

### `DatePicker`

A text input with a calendar popover, wired for real forms.

- **Pick or type.** Choose a day with the mouse, or type a date in the configured token pattern.
  The default pattern follows the locale (`MM/dd/yyyy` for `en-US`, `dd.MM.yyyy` for `ru-RU`);
  textual patterns such as `d MMMM yyyy` work too.
- **Keyboard.** `ArrowDown` opens the calendar and focuses the active day, arrow keys move by day or
  week, `Home`/`End` jump to the week bounds, `PageUp`/`PageDown` change months,
  `Shift+PageUp`/`Shift+PageDown` change years, `Enter` or `Space` selects, `Escape` closes and
  returns focus to the input.
- **Constraints.** `min`, `max` and `isDateDisabled` disable unavailable days and reject typed
  dates that break the rules. Invalid text sets `aria-invalid` and never emits a change; leaving the
  field restores the last valid value.
- **Actions.** `clearable` adds a clear button to the input and `Today` / `Clear` actions to the
  calendar footer. Both respect the constraints.
- **Form wiring.** Optional `label`, `description`, `error` (announced with `role="alert"`),
  `required`, `disabled` and `readOnly`. Pass `name` to render a hidden input carrying the ISO
  `YYYY-MM-DD` value for native form submission.
- **Localisation.** English and Russian messages ship in the box (`enMessages`, `ruMessages`), pass
  `messages` to override individual strings, and month/weekday names come from `Intl` for any locale.
- **Controlled or uncontrolled.** Use `value` + `onChange`, or `defaultValue`.

### `Calendar`

The month grid behind `DatePicker`, exported on its own for custom popovers and booking flows.

- Month and year selects, previous/next buttons that disable themselves beyond `min` / `max`.
- Full keyboard navigation with a roving tabindex and ARIA grid semantics, including
  `aria-current="date"` for today and `aria-selected` / `aria-disabled` on days.
- Optional ISO week numbers (`showWeekNumbers`), outside days (`showOutsideDays`) and a fixed
  six-week height (`fixedWeeks`, on by default).
- Controlled or uncontrolled visible month (`month`, `defaultMonth`, `onMonthChange`) and an
  explicit `today` override for deterministic tests and snapshots.

```tsx
import { Calendar, createPlainDate } from '@kern-ui/datepicker';

<Calendar
  value={date}
  onSelect={setDate}
  min={createPlainDate(2026, 1, 1)}
  max={createPlainDate(2026, 12, 31)}
  locale="ru-RU"
  showWeekNumbers
/>;
```

### Planned

`DateRangePicker`, `DateTimePicker`, `TimePicker`, headless hooks and compound primitives are next.
They will build on the same engine functions (`nextRangeOnSelect`, `validateRange`,
`getPresetRange`, …) that are already shipped and documented in the
[Engine API reference](https://imbanagibator.github.io/kern-datepicker/engine/).

## Roadmap

- [x] Engine: civil dates, calendar math, ISO weeks, month grid
- [x] Engine: formatting and parsing through `Intl` (token patterns, month names)
- [x] Engine: presets, range and constraint helpers
- [x] Engine API reference generated from TypeScript sources
- [x] Documentation site with a live playground
- [x] `Calendar` and `DatePicker` React components with styles
- [x] Built-in English and Russian UI messages for the components
- [ ] Publish `@kern-ui/datepicker` to npm
- [ ] Engine: time zones and DST-safe conversions
- [ ] `DateRangePicker`, `DateTimePicker`, `TimePicker`
- [ ] Headless hooks and compound primitives
- [ ] Optional modules: recurrence, natural-language input, availability slots

## Repository layout

```
packages/
  datepicker/    @kern-ui/datepicker — engine, Calendar, DatePicker and stylesheet (ESM + CJS + types)
apps/
  docs/          Documentation site (Next.js, static export) with the live preset explorer and
                 generated Engine API reference
```

## Development

Requires Node 22+ and pnpm 10 (Corepack picks the pinned version from `packageManager`).

```bash
pnpm install
pnpm test        # 216 tests; CI repeats them under UTC, Moscow, New York and Kathmandu
TZ=America/New_York pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

Documentation lives alongside the code:

- The engine reference text and runnable examples are in `apps/docs/lib/engine-docs.ts`; the page is
  `apps/docs/app/engine/page.tsx`.
- API cards are generated from TypeScript sources — run `pnpm --filter @kern-ui/datepicker-docs api`
  (or any docs build) after changing an export or its JSDoc; the output is
  `apps/docs/generated/engine-api.json`.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) first — the engine
must stay free of React and ambient time, and CI runs every test under four time zones.

## Sibling project: Kern UI

Building the rest of the interface? [Kern UI](https://github.com/ImbaNagibator/kern-ui) is the
component pack that goes with this picker: buttons, form fields, cards and badges today, with
overlays and comboboxes on the way. Both projects share the same design tokens.

## License

[MIT](./LICENSE) © Dmitriy Zhuk
