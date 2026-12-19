# @kernui/datepicker

## 0.1.1

### Patch Changes

- 7e646aa: Give a standalone `<Calendar />` the shared token variables, typography and `color-scheme` rules directly on `.kern-dp-calendar`. Previously those declarations lived only on the `.kern-dp` wrapper rendered by `DatePicker`, so rendering `Calendar` on its own (for example in a custom popover) lost its `--_dp-*` values and dark-mode handling.
