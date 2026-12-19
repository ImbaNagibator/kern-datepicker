// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createPlainDate, getMonthGrid } from '../engine';
import { Calendar } from './Calendar';

const d = (year: number, month: number, day: number) => createPlainDate(year, month, day);
/** 2026-03-12 is a Thursday. */
const TODAY = d(2026, 3, 12);

const day = (label: string) => screen.getByRole('gridcell', { name: label });
const monthSelect = () => screen.getByRole('combobox', { name: 'Month' });
const yearSelect = () => screen.getByRole('combobox', { name: 'Year' });

describe('Calendar', () => {
  it('renders a localised grid with weekday headers, today and the selected day', () => {
    render(<Calendar value={d(2026, 3, 18)} today={TODAY} />);

    expect(screen.getByRole('grid', { name: 'March 2026' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((node) => node.textContent)).toEqual([
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
    ]);
    // Six week rows plus the weekday header row.
    expect(screen.getAllByRole('row')).toHaveLength(7);

    const todayCell = day('Thursday, 12 March 2026');
    expect(todayCell).toHaveAttribute('aria-current', 'date');
    expect(todayCell).toHaveAttribute('tabindex', '-1');

    const selectedCell = day('Wednesday, 18 March 2026');
    expect(selectedCell).toHaveAttribute('aria-selected', 'true');
    expect(selectedCell).toHaveAttribute('tabindex', '0');
    expect(selectedCell).toHaveTextContent('18');
  });

  it('calls onSelect for allowed days and ignores disabled ones', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <Calendar
        today={TODAY}
        min={d(2026, 3, 10)}
        max={d(2026, 3, 20)}
        isDateDisabled={(date) => date.day === 15}
        onSelect={onSelect}
      />,
    );

    await user.click(day('Thursday, 12 March 2026'));
    expect(onSelect).toHaveBeenLastCalledWith(d(2026, 3, 12));

    const beforeMin = day('Monday, 9 March 2026');
    const blocked = day('Sunday, 15 March 2026');
    const afterMax = day('Saturday, 21 March 2026');
    for (const cell of [beforeMin, blocked, afterMax]) {
      expect(cell).toHaveAttribute('aria-disabled', 'true');
      await user.click(cell);
    }
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('chooses a sensible initial focus when the selected day or today is unavailable', () => {
    const { unmount } = render(
      <Calendar today={TODAY} isDateDisabled={(date) => date.day <= 12} />,
    );
    // Today is disabled, so focus lands on the first selectable day of the month.
    expect(day('Friday, 13 March 2026')).toHaveAttribute('tabindex', '0');
    unmount();

    render(
      <Calendar
        today={TODAY}
        month={d(2026, 3, 1)}
        value={d(2026, 3, 10)}
        isDateDisabled={(date) => date.day === 10}
      />,
    );
    // Selected day is disabled, so today in the visible month wins.
    expect(day('Thursday, 12 March 2026')).toHaveAttribute('tabindex', '0');
  });

  it('moves focus with arrow keys, Home/End and selects with Enter or Space', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Calendar today={TODAY} onSelect={onSelect} />);

    day('Thursday, 12 March 2026').focus();
    await user.keyboard('{ArrowRight}');
    expect(day('Friday, 13 March 2026')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(day('Friday, 20 March 2026')).toHaveFocus();
    expect(day('Friday, 20 March 2026')).toHaveAttribute('tabindex', '0');
    await user.keyboard('{Home}');
    expect(day('Monday, 16 March 2026')).toHaveFocus();
    await user.keyboard('{End}');
    expect(day('Sunday, 22 March 2026')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(day('Sunday, 15 March 2026')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenLastCalledWith(d(2026, 3, 15));
    await user.keyboard('{ArrowLeft}');
    await user.keyboard(' ');
    expect(onSelect).toHaveBeenLastCalledWith(d(2026, 3, 14));
  });

  it('changes months with PageUp/PageDown and years with Shift+PageUp/PageDown', async () => {
    const user = userEvent.setup();
    render(<Calendar today={d(2026, 3, 31)} />);

    day('Tuesday, 31 March 2026').focus();
    await user.keyboard('{PageDown}');
    // 31 March + 1 month clamps to 30 April.
    expect(day('Thursday, 30 April 2026')).toHaveFocus();
    expect(screen.getByRole('grid', { name: 'April 2026' })).toBeInTheDocument();
    expect(monthSelect()).toHaveValue('4');

    await user.keyboard('{PageUp}');
    expect(day('Monday, 30 March 2026')).toHaveFocus();
    expect(screen.getByRole('grid', { name: 'March 2026' })).toBeInTheDocument();

    await user.keyboard('{Shift>}{PageDown}{/Shift}');
    expect(day('Tuesday, 30 March 2027')).toHaveFocus();
    expect(yearSelect()).toHaveValue('2027');
  });

  it('navigates months with the header buttons and reports month changes', async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    render(<Calendar today={TODAY} onMonthChange={onMonthChange} />);

    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('grid', { name: 'April 2026' })).toBeInTheDocument();
    expect(monthSelect()).toHaveValue('4');
    expect(onMonthChange).toHaveBeenLastCalledWith(d(2026, 4, 1));

    await user.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(screen.getByRole('grid', { name: 'March 2026' })).toBeInTheDocument();
    expect(onMonthChange).toHaveBeenLastCalledWith(d(2026, 3, 1));
  });

  it('disables month navigation beyond min and max', () => {
    const { unmount } = render(<Calendar today={TODAY} min={d(2026, 3, 5)} />);
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeEnabled();
    unmount();

    render(<Calendar today={TODAY} max={d(2026, 3, 20)} />);
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
  });

  it('changes the visible month and year through the selects', async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    render(<Calendar today={TODAY} onMonthChange={onMonthChange} />);

    await user.selectOptions(monthSelect(), '12');
    expect(screen.getByRole('grid', { name: 'December 2026' })).toBeInTheDocument();
    expect(onMonthChange).toHaveBeenLastCalledWith(d(2026, 12, 1));

    await user.selectOptions(yearSelect(), '2028');
    expect(screen.getByRole('grid', { name: 'December 2028' })).toBeInTheDocument();
    expect(day('Sunday, 31 December 2028')).toBeInTheDocument();
    expect(onMonthChange).toHaveBeenLastCalledWith(d(2028, 12, 1));
  });

  it('respects a controlled month and does not move on its own', async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    render(<Calendar today={TODAY} month={d(2026, 3, 1)} onMonthChange={onMonthChange} />);

    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(onMonthChange).toHaveBeenCalledWith(d(2026, 4, 1));
    expect(screen.getByRole('grid', { name: 'March 2026' })).toBeInTheDocument();
  });

  it('shows ISO week numbers when asked', () => {
    render(<Calendar today={TODAY} showWeekNumbers />);
    expect(screen.getByRole('columnheader', { name: 'Wk' })).toBeInTheDocument();

    const expected = getMonthGrid(2026, 3, { weekStartsOn: 1, fixedWeeks: true });
    const rowHeaders = screen.getAllByRole('rowheader').map((node) => node.textContent);
    expect(rowHeaders).toEqual(expected.map((week) => String(week.weekNumber)));
  });

  it('can hide outside days and can render unfixed weeks', () => {
    const { unmount } = render(<Calendar today={d(2027, 2, 10)} defaultMonth={d(2027, 2, 1)} />);
    // February 2027 starts on a Monday and has 28 days; fixedWeeks adds two rows.
    expect(screen.getAllByRole('row')).toHaveLength(7);
    expect(day('Monday, 1 March 2027')).toBeInTheDocument();
    unmount();

    render(
      <Calendar
        today={d(2027, 2, 10)}
        defaultMonth={d(2027, 2, 1)}
        fixedWeeks={false}
        showOutsideDays={false}
      />,
    );
    expect(screen.getAllByRole('row')).toHaveLength(5);
    expect(
      screen.queryByRole('gridcell', { name: 'Monday, 1 March 2027' }),
    ).not.toBeInTheDocument();
  });

  it('localises names, labels and messages', () => {
    const { unmount } = render(<Calendar today={TODAY} locale="ru-RU" />);
    expect(screen.getByRole('button', { name: 'Предыдущий месяц' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Следующий месяц' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((node) => node.textContent)).toEqual([
      'пн',
      'вт',
      'ср',
      'чт',
      'пт',
      'сб',
      'вс',
    ]);
    expect(screen.getByRole('grid', { name: 'март 2026 г.' })).toBeInTheDocument();
    expect(day('четверг, 12 марта 2026')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Месяц' })).toBeInTheDocument();
    unmount();

    render(
      <Calendar
        today={TODAY}
        locale="de-DE"
        messages={{ previousMonth: 'Zurück', nextMonth: 'Weiter' }}
      />,
    );
    expect(screen.getByRole('button', { name: 'Zurück' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Weiter' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader')[0]).toHaveTextContent('Mo');
  });

  it('supports a Sunday first day of the week', () => {
    render(<Calendar today={TODAY} weekStartsOn={0} />);
    expect(screen.getAllByRole('columnheader').map((node) => node.textContent)).toEqual([
      'Sun',
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
    ]);
  });

  it('uses the real clock for today when no today prop is passed', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 12, 10, 0, 0));
    try {
      render(<Calendar />);
      expect(day('Thursday, 12 March 2026')).toHaveAttribute('aria-current', 'date');
    } finally {
      vi.useRealTimers();
    }
  });
});
