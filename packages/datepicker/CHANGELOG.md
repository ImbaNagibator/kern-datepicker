# @kernui/datepicker

## 0.2.0

### Minor Changes

- b635e51: Add `RangeCalendar` and `DateRangePicker`, plus the Kern Atelier visual refresh.

  - `RangeCalendar`: one- or two-month range grid with a single roving-focus model across months,
    hover and keyboard preview ribbon, automatic ordering of reversed picks, min/max dates, custom
    disabled dates, `minNights` / `maxNights`, `requireAllDaysAllowed`, nights summary and a polite
    live region for selections and rejection reasons.
  - `DateRangePicker`: two labelled inputs with one shared popover, responsive two-month desktop /
    one-month mobile layout, built-in or custom presets (`presets`), typed input parsed and validated
    against the range limits, clearable, read-only/disabled/required/error wiring, hidden
    `${name}-start` and `${name}-end` ISO inputs, Escape/outside-click dismissal returning focus to the
    active input, and `DateRangePickerMessages` with English and Russian dictionaries (pluralised
    nights, preset labels, range errors).
  - Range visuals: ink endpoints, cobalt continuous ribbon, hatched hover preview, today marker,
    nights chip and ticket-style presets built on `data-range-*` / `data-preview-*` attributes and
    tokens.
  - Kern Atelier palette refresh for the shared stylesheet tokens (warm paper, ink, vermilion
    accent, cobalt range tokens, serif token) with fallbacks for standalone use.

## 0.1.1

### Patch Changes

- 7e646aa: Give a standalone `<Calendar />` the shared token variables, typography and `color-scheme` rules directly on `.kern-dp-calendar`. Previously those declarations lived only on the `.kern-dp` wrapper rendered by `DatePicker`, so rendering `Calendar` on its own (for example in a custom popover) lost its `--_dp-*` values and dark-mode handling.
