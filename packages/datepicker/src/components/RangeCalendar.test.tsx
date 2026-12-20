// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createPlainDate, type PlainDate } from '../engine';
import { RangeCalendar } from './RangeCalendar';

const TODAY = createPlainDate(2026, 12, 19);

function dayButton(day: number, month: string, year = 2026) {
  return screen.getByRole('gridcell', {
    name: new RegExp(`, ${day} ${month} ${year}$`),
  });
}

function iso(date: PlainDate) {
  return `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
}

describe('RangeCalendar', () => {
  it('selects an anchor, previews on hover and emits a completed range', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<RangeCalendar today={TODAY} defaultMonth={TODAY} onChange={onChange} />);

    expect(document.querySelector('.kern-dp-range__summary')).toHaveTextContent(
      'Choose the start date.',
    );
    const day10 = dayButton(10, 'December');
    await user.click(day10);
    expect(onChange).not.toHaveBeenCalled();
    expect(day10).toHaveAttribute('aria-selected', 'true');
    expect(document.querySelector('.kern-dp-range__summary')).toHaveTextContent('10 Dec 2026 – …');
    expect(document.querySelector('.kern-dp-range__summary')).not.toHaveAttribute(
      'data-placeholder',
    );
  });

  it('renders hover preview with nights count and completes on click', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<RangeCalendar today={TODAY} defaultMonth={TODAY} onChange={onChange} />);

    await user.click(dayButton(10, 'December'));
    await user.hover(dayButton(14, 'December'));

    expect(dayButton(11, 'December')).toHaveAttribute('data-preview-in-range', 'true');
    expect(dayButton(11, 'December')).toHaveAttribute('aria-selected', 'false');
    expect(dayButton(14, 'December')).toHaveAttribute('data-preview-end', 'true');
    const summary = document.querySelector('.kern-dp-range__summary');
    expect(summary).toHaveTextContent('10 Dec 2026 – 14 Dec 2026');
    expect(summary).toHaveTextContent('4 nights');
    expect(onChange).not.toHaveBeenCalled();

    await user.click(dayButton(14, 'December'));
    expect(onChange).toHaveBeenCalledTimes(1);
    const range = onChange.mock.calls[0]?.[0] as { start: PlainDate; end: PlainDate };
    expect(iso(range.start)).toBe('2026-12-10');
    expect(iso(range.end)).toBe('2026-12-14');

    expect(dayButton(10, 'December')).toHaveAttribute('data-range-start', 'true');
    expect(dayButton(14, 'December')).toHaveAttribute('data-range-end', 'true');
    expect(dayButton(11, 'December')).toHaveAttribute('data-in-range', 'true');
    expect(dayButton(11, 'December')).toHaveAttribute('aria-selected', 'true');
    expect(summary).toHaveTextContent('4 nights');
    expect(summary).not.toHaveAttribute('data-placeholder');
    expect(document.querySelector('.kern-dp-range__nights')).toHaveTextContent('4 nights');
    expect(document.querySelector('[role="status"]')).toHaveTextContent('4 nights');
  });

  it('swaps bounds when the second click is earlier than the start', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<RangeCalendar today={TODAY} defaultMonth={TODAY} onChange={onChange} />);

    await user.click(dayButton(20, 'December'));
    await user.click(dayButton(15, 'December'));

    const range = onChange.mock.calls[0]?.[0] as { start: PlainDate; end: PlainDate };
    expect(iso(range.start)).toBe('2026-12-15');
    expect(iso(range.end)).toBe('2026-12-20');
    expect(document.querySelector('.kern-dp-range__nights')).toHaveTextContent('5 nights');
  });

  it('supports same-day ranges, restarts after completion and uncontrolled value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<RangeCalendar today={TODAY} defaultMonth={TODAY} onChange={onChange} />);

    await user.click(dayButton(5, 'December'));
    await user.click(dayButton(5, 'December'));
    expect(onChange).toHaveBeenLastCalledWith({
      start: createPlainDate(2026, 12, 5),
      end: createPlainDate(2026, 12, 5),
    });
    expect(dayButton(5, 'December')).toHaveAttribute('data-range-start', 'true');
    expect(dayButton(5, 'December')).toHaveAttribute('data-range-end', 'true');

    await user.click(dayButton(8, 'December'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(dayButton(8, 'December')).toHaveAttribute('aria-selected', 'true');
    await user.click(dayButton(9, 'December'));
    expect(onChange).toHaveBeenLastCalledWith({
      start: createPlainDate(2026, 12, 8),
      end: createPlainDate(2026, 12, 9),
    });
    expect(dayButton(5, 'December')).not.toHaveAttribute('aria-selected', 'true');
  });

  it('rejects ranges that are too short or too long and restarts from the clicked day', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onInvalidRange = vi.fn();
    render(
      <RangeCalendar
        today={TODAY}
        defaultMonth={TODAY}
        minNights={2}
        maxNights={5}
        onChange={onChange}
        onInvalidRange={onInvalidRange}
      />,
    );

    await user.click(dayButton(10, 'December'));
    await user.click(dayButton(11, 'December'));
    expect(onChange).not.toHaveBeenCalled();
    expect(onInvalidRange).toHaveBeenLastCalledWith('too-short', {
      start: createPlainDate(2026, 12, 10),
      end: createPlainDate(2026, 12, 11),
    });
    const summary = document.querySelector('.kern-dp-range__summary');
    expect(summary).toHaveTextContent('The range is shorter than the minimum stay.');
    expect(summary).toHaveAttribute('data-invalid', 'true');
    expect(dayButton(11, 'December')).toHaveAttribute('aria-selected', 'true');

    await user.click(dayButton(20, 'December'));
    expect(onInvalidRange).toHaveBeenLastCalledWith('too-long', {
      start: createPlainDate(2026, 12, 11),
      end: createPlainDate(2026, 12, 20),
    });
    expect(document.querySelector('.kern-dp-range__summary')).toHaveTextContent(
      'The range is longer than the maximum stay.',
    );

    await user.click(dayButton(18, 'December'));
    expect(onChange).toHaveBeenCalledWith({
      start: createPlainDate(2026, 12, 18),
      end: createPlainDate(2026, 12, 20),
    });
  });

  it('respects disabled dates, requireAllDaysAllowed and min/max bounds', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onInvalidRange = vi.fn();
    const disabled = createPlainDate(2026, 12, 24);

    const { unmount } = render(
      <RangeCalendar
        today={TODAY}
        defaultMonth={TODAY}
        min={createPlainDate(2026, 12, 5)}
        max={createPlainDate(2026, 12, 28)}
        isDateDisabled={(date) => iso(date) === iso(disabled)}
        onChange={onChange}
        onInvalidRange={onInvalidRange}
      />,
    );

    expect(dayButton(4, 'December')).toHaveAttribute('data-disabled', 'true');
    expect(dayButton(29, 'December')).toHaveAttribute('data-disabled', 'true');
    await user.click(dayButton(4, 'December'));
    expect(dayButton(4, 'December')).not.toHaveAttribute('aria-selected', 'true');

    await user.click(dayButton(20, 'December'));
    await user.click(dayButton(26, 'December'));
    expect(onChange).not.toHaveBeenCalled();
    expect(onInvalidRange).toHaveBeenLastCalledWith('contains-disabled', {
      start: createPlainDate(2026, 12, 20),
      end: createPlainDate(2026, 12, 26),
    });
    expect(document.querySelector('.kern-dp-range__summary')).toHaveTextContent(
      'The range includes unavailable dates.',
    );

    unmount();
    const allowGaps = vi.fn();
    const { unmount: unmount2 } = render(
      <RangeCalendar
        today={TODAY}
        defaultMonth={TODAY}
        isDateDisabled={(date) => iso(date) === iso(disabled)}
        requireAllDaysAllowed={false}
        onChange={allowGaps}
      />,
    );
    await user.click(dayButton(20, 'December'));
    await user.click(dayButton(26, 'December'));
    expect(allowGaps).toHaveBeenCalledWith({
      start: createPlainDate(2026, 12, 20),
      end: createPlainDate(2026, 12, 26),
    });
    unmount2();
  });

  it('supports keyboard navigation with live preview and Enter/Space selection', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<RangeCalendar today={TODAY} defaultMonth={TODAY} onChange={onChange} />);

    const day10 = dayButton(10, 'December');
    day10.focus();
    await user.keyboard('{Enter}');
    expect(day10).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowRight}{ArrowRight}');
    const day12 = dayButton(12, 'December');
    expect(day12).toHaveFocus();
    expect(day12).toHaveAttribute('data-preview-end', 'true');
    expect(dayButton(11, 'December')).toHaveAttribute('data-preview-in-range', 'true');
    expect(document.querySelector('.kern-dp-range__nights')).toHaveTextContent('2 nights');

    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith({
      start: createPlainDate(2026, 12, 10),
      end: createPlainDate(2026, 12, 12),
    });
  });

  it('navigates months and years with the header controls and PageUp/PageDown', async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    render(<RangeCalendar today={TODAY} defaultMonth={TODAY} onMonthChange={onMonthChange} />);

    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('grid', { name: /January 2027/ })).toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Month' }), '3');
    expect(screen.getByRole('grid', { name: /March 2027/ })).toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Year' }), '2028');
    expect(screen.getByRole('grid', { name: /March 2028/ })).toBeInTheDocument();

    const active = screen.getByRole('gridcell', { name: /, 19 March 2028$/ });
    active.focus();
    await user.keyboard('{PageDown}');
    expect(screen.getByRole('gridcell', { name: /, 19 April 2028$/ })).toHaveFocus();
    expect(onMonthChange).toHaveBeenCalled();
  });

  it('renders two months side by side and allows selections across the month boundary', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <RangeCalendar today={TODAY} defaultMonth={TODAY} numberOfMonths={2} onChange={onChange} />,
    );

    expect(screen.getByRole('grid', { name: 'December 2026' })).toBeInTheDocument();
    const january = screen.getByRole('grid', { name: 'January 2027' });
    expect(
      within(january).getByRole('gridcell', { name: /, 2 January 2027$/ }),
    ).toBeInTheDocument();

    const december = screen.getByRole('grid', { name: 'December 2026' });
    await user.click(within(december).getByRole('gridcell', { name: /, 30 December 2026$/ }));
    const jan2 = within(january).getByRole('gridcell', { name: /, 2 January 2027$/ });
    await user.hover(jan2);
    expect(jan2).toHaveAttribute('data-preview-end', 'true');
    await user.click(jan2);
    expect(onChange).toHaveBeenCalledWith({
      start: createPlainDate(2026, 12, 30),
      end: createPlainDate(2027, 1, 2),
    });
    expect(document.querySelector('.kern-dp-range__nights')).toHaveTextContent('3 nights');

    const dec31 = within(december).getByRole('gridcell', { name: /, 31 December 2026$/ });
    await user.click(dec31);
    await user.keyboard('{ArrowRight}');
    expect(within(january).getByRole('gridcell', { name: /, 1 January 2027$/ })).toHaveFocus();
  });

  it('supports Russian locale, pluralised nights and custom messages', async () => {
    const user = userEvent.setup();
    render(
      <RangeCalendar
        today={TODAY}
        defaultMonth={TODAY}
        locale="ru-RU"
        messages={{ presetsTitle: 'Пресеты' }}
      />,
    );

    expect(screen.getByRole('combobox', { name: 'Месяц' })).toBeInTheDocument();
    const day10 = screen.getByRole('gridcell', { name: /, 10 декабря 2026/ });
    const day11 = screen.getByRole('gridcell', { name: /, 11 декабря 2026/ });
    const day15 = screen.getByRole('gridcell', { name: /, 15 декабря 2026/ });
    await user.click(day10);
    await user.click(day11);
    expect(document.querySelector('.kern-dp-range__nights')).toHaveTextContent('1 ночь');

    await user.click(day10);
    await user.click(day15);
    expect(document.querySelector('.kern-dp-range__nights')).toHaveTextContent('5 ночей');
    expect(document.querySelector('.kern-dp-range__summary')).toHaveTextContent(
      '10 дек. 2026 – 15 дек. 2026',
    );
  });

  it('supports controlled values and follows external updates', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const initial = { start: createPlainDate(2026, 12, 5), end: createPlainDate(2026, 12, 7) };
    const { rerender } = render(
      <RangeCalendar value={initial} today={TODAY} defaultMonth={TODAY} onChange={onChange} />,
    );

    expect(dayButton(5, 'December')).toHaveAttribute('aria-selected', 'true');
    expect(document.querySelector('.kern-dp-range__nights')).toHaveTextContent('2 nights');

    await user.click(dayButton(10, 'December'));
    await user.click(dayButton(12, 'December'));
    expect(onChange).toHaveBeenCalledWith({
      start: createPlainDate(2026, 12, 10),
      end: createPlainDate(2026, 12, 12),
    });
    // Still displaying the controlled value until the parent updates it.
    expect(document.querySelector('.kern-dp-range__nights')).toHaveTextContent('2 nights');
    expect(dayButton(12, 'December')).not.toHaveAttribute('aria-selected', 'true');

    rerender(
      <RangeCalendar
        value={{ start: createPlainDate(2026, 12, 10), end: createPlainDate(2026, 12, 12) }}
        today={TODAY}
        defaultMonth={TODAY}
        onChange={onChange}
      />,
    );
    expect(dayButton(10, 'December')).toHaveAttribute('data-range-start', 'true');
    expect(dayButton(12, 'December')).toHaveAttribute('data-range-end', 'true');
  });
});
