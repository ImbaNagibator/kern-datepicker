# @kernui/datepicker

[![npm version](https://img.shields.io/npm/v/@kernui/datepicker.svg?label=@kernui/datepicker)](https://www.npmjs.com/package/@kernui/datepicker)
[![CI](https://github.com/ImbaNagibator/kern-datepicker/actions/workflows/ci.yml/badge.svg)](https://github.com/ImbaNagibator/kern-datepicker/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Dates, ranges and time zones — without the date library. Accessible, dependency-free date and time
picker components for React, built on a pure TypeScript engine with zero runtime dependencies.

```bash
pnpm add @kernui/datepicker
# npm install @kernui/datepicker · yarn add @kernui/datepicker · bun add @kernui/datepicker
```

```tsx
import { useState } from 'react';
import { DatePicker, type PlainDate } from '@kernui/datepicker';
import '@kernui/datepicker/styles.css';

export function StartDateField() {
  const [date, setDate] = useState<PlainDate | null>(null);

  return <DatePicker label="Start date" name="start" clearable value={date} onChange={setDate} />;
}
```

`DatePicker` supports typing dates in the locale pattern, full keyboard navigation, `min` / `max`
and custom disabled dates, clearable, label/description/error wiring and English/Russian UI
messages. `Calendar` is exported on its own for custom popovers.

Styles read Kern UI's `--kern-*` tokens with built-in light and dark fallbacks. The root entry is
marked `"use client"`; for server components or Node, import engine functions from
`@kernui/datepicker/engine`.

- [Documentation](https://imbanagibator.github.io/kern-datepicker/) ·
  [Components](https://imbanagibator.github.io/kern-datepicker/components/) ·
  [Engine API](https://imbanagibator.github.io/kern-datepicker/engine/)
- [Source, issues and roadmap](https://github.com/ImbaNagibator/kern-datepicker)
- [Kern UI](https://github.com/ImbaNagibator/kern-ui) — sibling component pack that shares the
  same tokens

MIT © Dmitriy Zhuk
