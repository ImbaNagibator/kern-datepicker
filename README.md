# Kern Datepicker

An accessible, dependency-free date and time picker toolkit for React.

Kern Datepicker is developed in its own repository as the flagship sibling of
[Kern UI](https://github.com/ImbaNagibator/kern-ui): a date, time and range picker that ships the
features most projects end up hand-rolling — presets, time zones, DST handling, segmented input and
localisation — without pulling a date library into your bundle.

**Docs and live playground:** https://imbanagibator.github.io/kern-datepicker/

> **Status: early development.** The pure TypeScript engine is landing first; hooks and components
> follow on top of it. APIs will move until `1.0`, so pin exact versions if you are reaching for it
> today.

## Goals

- **No date-library baggage.** Calendar math, formatting, parsing and time-zone conversion live in a
  small, fully tested engine built on `Intl`. The only runtime dependency planned is Floating UI for
  positioning.
- **Headless core, styled by default.** Hooks and compound primitives let you build any UI; the
  bundled `DatePicker`, `DateRangePicker`, `DateTimePicker`, `TimePicker` and `Calendar` cover the
  common cases with a polished default look.
- **Time zones done properly.** A value zone can differ from the display zone, and DST gaps are
  reported as unavailable instead of being silently shifted.
- **Localised through `Intl`.** Month and weekday names, first day of week and number formatting
  come from the locale. UI strings ship in English and Russian, with a `messages` prop for
  everything else.
- **Accessible by default.** Keyboard selection, range picking with the keyboard, focus management
  and screen-reader announcements follow the WAI-ARIA Authoring Practices.
- **Kern UI compatible, standalone capable.** The stylesheet reads the same `--kern-*` tokens as
  [Kern UI](https://github.com/ImbaNagibator/kern-ui) and falls back to built-in defaults when Kern
  UI is not installed.

## Planned API

```tsx
import { DateRangePicker } from '@kern-ui/datepicker';
import '@kern-ui/datepicker/styles.css';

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
  isDateUnavailable={(date) => booked.has(toKey(date))}
  clearable
/>;
```

## Roadmap

- [x] Engine: civil dates, calendar math, ISO weeks, month grid
- [x] Engine: formatting and parsing through `Intl` (token patterns, month names)
- [x] Engine: presets, range and constraint helpers
- [ ] Engine: time zones and DST-safe conversions
- [ ] `Calendar`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `TimePicker`
- [ ] Headless hooks and compound primitives
- [ ] Locales: English (built in) and Russian
- [x] Documentation site with live playground
- [ ] Optional modules: recurrence, natural-language input, availability slots

## Repository layout

```
packages/
  datepicker/    @kern-ui/datepicker — engine, hooks, components and styles
apps/
  docs/          Documentation site with live examples (Next.js, static export)
```

## Development

Requires Node 22+ and pnpm 10 (Corepack picks the pinned version from `packageManager`).

```bash
pnpm install
pnpm test        # unit tests, also run under four time zones in CI
pnpm typecheck
pnpm lint
pnpm build
```

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before
opening a PR.

## License

[MIT](./LICENSE) © Dmitriy Zhuk
