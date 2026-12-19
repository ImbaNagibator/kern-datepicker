---
'@kern-ui/datepicker': minor
---

Add the first React components on top of the engine: `Calendar` and `DatePicker`.

- **`Calendar`** — month grid with Intl-localised month and weekday names, month and year selects, previous/next navigation (disabled beyond `min`/`max`), full keyboard navigation (arrows, Home/End, PageUp/PageDown, Shift+PageUp/PageDown for years, Enter/Space to select), roving tabindex, `aria-current="date"` for today, optional ISO week numbers, outside-day and fixed-week options, and `isDateDisabled` support. Ships `enMessages` / `ruMessages` dictionaries and merges partial overrides.
- **`DatePicker`** — text input with a calendar popover (or uncontrolled `defaultValue`) built on `Calendar`. Users can pick a day or type a date in the configured token pattern (defaults to the locale's numeric format: `MM/dd/yyyy` for en-US, `dd.MM.yyyy` for ru-RU), press ArrowDown to jump into the grid, Escape to close with focus restored to the input, and click outside or tab out to dismiss. Includes min/max and custom disabled dates (typed dates are validated too), clearable button and Clear/Today footer actions, popover flip when space below is short, optional label/description/error wiring with generated ids, a hidden input with the ISO value when `name` is given, and full `ru-RU` localisation.
- **Packaging** — the main entry is marked `"use client"`, while the engine is also exposed as `@kern-ui/datepicker/engine` without the directive for server components and Node. `@kern-ui/datepicker/styles.css` ships token-driven styles that fall back to built-in light/dark values via `light-dark()` and inherit Kern UI `--kern-*` tokens when present. React and React DOM are peer dependencies (`>=18`).
