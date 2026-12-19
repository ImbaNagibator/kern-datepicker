# Contributing to Kern Datepicker

Thanks for taking the time to contribute. This document describes how the project is developed so
that changes are easy to review and quick to merge.

## Development setup

```bash
corepack enable
pnpm install
pnpm test
```

Useful commands:

| Command          | What it does                         |
| ---------------- | ------------------------------------ |
| `pnpm test`      | Runs the Vitest suite                |
| `pnpm typecheck` | Type-checks every package            |
| `pnpm lint`      | Runs ESLint                          |
| `pnpm build`     | Builds packages                      |
| `pnpm format`    | Formats the repository with Prettier |

The engine must stay deterministic across time zones. CI runs the test suite under `UTC`,
`Europe/Moscow`, `America/New_York` and `Asia/Kathmandu`; you can do the same locally:

```bash
TZ=America/New_York pnpm test
```

Tests must never depend on the machine's current time: pass the reference date explicitly.

## Branching

`main` is always green. Every change lands through a short-lived branch and a pull request:

- `feat/<slug>` for new features (`feat/datepicker-engine`)
- `fix/<slug>` for bug fixes (`fix/iso-week-year-boundary`)
- `docs/<slug>`, `chore/<slug>`, `ci/<slug>`, `test/<slug>`, `refactor/<slug>` for everything else

Keep branches focused on one thing and rebase on `main` instead of merging `main` into your branch.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(engine): add ISO week numbering
fix(format): use genitive month names in Russian
test(presets): cover ranges crossing a year boundary
```

Use the imperative mood and a lowercase subject. The body should explain _why_ the change is needed
when that is not obvious from the diff. Keep commits atomic: each one should build and pass tests.

## Adding or changing engine code

1. Keep `src/engine` free of React and of ambient time: every function takes a `PlainDate` and, when
   needed, a `today` argument.
2. Add tests for the happy path, boundaries and at least one failure case. Calendar logic lives and
   dies by its edge cases: leap years, month-end clamping, year boundaries and locale quirks.
3. Export new public helpers from `src/index.ts` with JSDoc on the public types.
4. Add a changeset (`pnpm changeset`) if the published package is affected.

## Pull requests

- Fill in the pull request template: what changed, how to test it, and any screenshots or recordings
  for visual changes.
- Make sure `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` pass locally.
- Keep unrelated refactors out of feature PRs.

## Code of Conduct

By participating in this project you agree to follow the [Code of Conduct](./CODE_OF_CONDUCT.md).
