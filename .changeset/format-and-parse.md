---
'@kern-ui/datepicker': minor
---

Add locale-aware formatting and parsing to the engine:

- `formatPlainDate(date, pattern, { locale })` formats civil dates with `yyyy`, `yy`, `MMMM`, `MMM`, `MM`, `M`, `dd`, `d`, `EEEE`, `EEE` and `EEEEE` tokens, quoted literals and month/weekday names from `Intl` (including genitive month forms such as Russian «12 марта 2026»).
- `parsePlainDate(input, pattern, { locale })` parses the same patterns back into a `PlainDate`, accepting localised month and weekday names case-insensitively and returning `null` for mismatches or impossible dates.
- `getWeekdayLabels({ locale, style, weekStartsOn })` returns localised weekday labels in display order for calendar headers.
