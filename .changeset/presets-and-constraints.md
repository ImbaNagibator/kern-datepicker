---
'@kern-ui/datepicker': minor
---

Add range presets and constraint helpers to the engine:

- `getPresetRange` / `getPresetRanges` compute inclusive ranges for `today`, `yesterday`, `last7Days`, `last30Days`, `thisWeek`, `lastWeek`, `thisMonth`, `lastMonth`, `thisYear` and `lastYear`, with a configurable first day of the week.
- `isDateAllowed` and `clampDate` apply `min`, `max` and custom disabled-date rules.
- `validateRange` and `isRangeAllowed` report `incomplete`, `reversed`, `disabled`, `contains-disabled`, `too-short` and `too-long` for range pickers with `minNights`, `maxNights` and optional skipping of disabled interior days.
- `countNights`, `normalizeRange`, `getRangeDays`, `isDateInRange` and `nextRangeOnSelect` cover the remaining range state logic, including swap-on-earlier-click selection.
