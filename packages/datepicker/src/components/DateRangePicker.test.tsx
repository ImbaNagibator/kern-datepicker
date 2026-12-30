// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createPlainDate } from '../engine';
import { DateRangePicker } from './DateRangePicker';

const TODAY = createPlainDate(2026, 12, 19);

function day(name: RegExp) {
  return screen.getByRole('gridcell', { name });
}

describe('DateRangePicker', () => {
  it('renders two labelled inputs and opens the calendar popover on click', async () => {
    const user = userEvent.setup();
    render(<DateRangePicker today={TODAY} />);

    const start = screen.getByLabelText(/Start date/) as HTMLInputElement;
    const end = screen.getByLabelText(/End date/) as HTMLInputElement;
    expect(start).toHaveAttribute('placeholder', 'Start date');
    expect(end).toHaveAttribute('placeholder', 'End date');
    expect(start).toHaveAttribute('aria-haspopup', 'dialog');
    expect(start).toHaveAttribute('aria-expanded', 'false');

    await user.click(start);
    expect(start).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog', { name: 'Choose a date range' })).toBeInTheDocument();
    expect(screen.getByRole('grid', { name: /December 2026/ })).toBeInTheDocument();
  });

  it('picks a range in the calendar, closes the popover and formats the inputs', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <form data-testid="form">
        <DateRangePicker today={TODAY} onChange={onChange} name="stay" clearable />
      </form>,
    );

    const start = screen.getByLabelText(/Start date/) as HTMLInputElement;
    await user.click(start);
    await user.click(day(/, 10 December 2026$/));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText('Choose the end date:', { exact: false })).toBeInTheDocument();
    await user.click(day(/, 14 December 2026$/));

    expect(onChange).toHaveBeenCalledWith({
      start: createPlainDate(2026, 12, 10),
      end: createPlainDate(2026, 12, 14),
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(start).toHaveValue('12/10/2026');
    expect(screen.getByLabelText(/End date/)).toHaveValue('12/14/2026');
    expect(start).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
    expect(
      container.querySelector<HTMLInputElement>('input[type="hidden"][name="stay-start"]')?.value,
    ).toBe('2026-12-10');
    expect(
      container.querySelector<HTMLInputElement>('input[type="hidden"][name="stay-end"]')?.value,
    ).toBe('2026-12-14');
  });

  it('shows two months on desktop and allows selecting across the boundary', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker today={TODAY} numberOfMonths={2} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: 'Open calendar' }));
    const dialog = screen.getByRole('dialog', { name: 'Choose a date range' });
    expect(within(dialog).getByRole('grid', { name: 'December 2026' })).toBeInTheDocument();
    expect(within(dialog).getByRole('grid', { name: 'January 2027' })).toBeInTheDocument();

    const december = within(dialog).getByRole('grid', { name: 'December 2026' });
    const january = within(dialog).getByRole('grid', { name: 'January 2027' });
    await user.click(within(december).getByRole('gridcell', { name: /, 30 December 2026$/ }));
    await user.click(within(january).getByRole('gridcell', { name: /, 2 January 2027$/ }));
    expect(onChange).toHaveBeenCalledWith({
      start: createPlainDate(2026, 12, 30),
      end: createPlainDate(2027, 1, 2),
    });
    expect(screen.getByLabelText(/Start date/)).toHaveValue('12/30/2026');
    expect(screen.getByLabelText(/End date/)).toHaveValue('01/02/2027');
  });

  it('uses a single month on narrow screens via matchMedia', async () => {
    const user = userEvent.setup();
    const original = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      onchange: null,
      dispatchEvent: vi.fn(),
    })) as unknown as typeof window.matchMedia;
    try {
      render(<DateRangePicker today={TODAY} />);
      await user.click(screen.getByRole('button', { name: 'Open calendar' }));
      expect(screen.getAllByRole('grid')).toHaveLength(1);
    } finally {
      window.matchMedia = original;
    }
  });

  it('shows a localized rejection inside the calendar and restarts from the clicked day', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker today={TODAY} minNights={2} onChange={onChange} />);

    await user.click(screen.getByLabelText(/Start date/));
    await user.click(day(/, 10 December 2026$/));
    await user.click(day(/, 11 December 2026$/));
    expect(onChange).not.toHaveBeenCalled();
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('The range is shorter than the minimum stay.');
    expect(within(dialog).getByRole('gridcell', { name: /, 11 December 2026$/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await user.click(day(/, 13 December 2026$/));
    expect(onChange).toHaveBeenCalledWith({
      start: createPlainDate(2026, 12, 11),
      end: createPlainDate(2026, 12, 13),
    });
  });

  it('parses typed dates, validates them and reports errors', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker today={TODAY} onChange={onChange} />);

    const start = screen.getByLabelText(/Start date/) as HTMLInputElement;
    const end = screen.getByLabelText(/End date/) as HTMLInputElement;

    await user.type(start, '12/10/2026');
    await user.type(end, '12/14/2026{Enter}');
    expect(onChange).toHaveBeenCalledWith({
      start: createPlainDate(2026, 12, 10),
      end: createPlainDate(2026, 12, 14),
    });
    expect(start).toHaveValue('12/10/2026');
    expect(end).toHaveValue('12/14/2026');

    // Reversed dates are rejected.
    await user.clear(start);
    await user.type(start, '12/20/2026');
    await user.clear(end);
    await user.type(end, '12/10/2026{Enter}');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'The end date must not be before the start date.',
    );
    expect(start).toHaveAttribute('aria-invalid', 'true');
    expect(end).toHaveAttribute('aria-invalid', 'true');

    // Blur reverts invalid typed text to the last valid value.
    await user.tab();
    expect(start).toHaveValue('12/10/2026');
    expect(end).toHaveValue('12/14/2026');
    expect(start).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('validates manual input against night limits and syntax', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker today={TODAY} minNights={2} onChange={onChange} />);
    const start = screen.getByLabelText(/Start date/);
    const end = screen.getByLabelText(/End date/);

    await user.type(start, '12/10/2026');
    await user.type(end, '12/11/2026{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'The range is shorter than the minimum stay.',
    );
    expect(onChange).not.toHaveBeenCalled();

    await user.clear(start);
    await user.type(start, 'nope');
    await user.clear(end);
    await user.type(end, '12/14/2026{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a date in the format MM/dd/yyyy.');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('applies built-in presets, marks the active one and disables invalid presets', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { unmount } = render(
      <DateRangePicker today={TODAY} presets={['today', 'last7Days']} onChange={onChange} />,
    );

    await user.click(screen.getByRole('button', { name: 'Open calendar' }));
    const presets = screen.getByRole('group', { name: 'Quick ranges' });
    expect(within(presets).getByRole('button', { name: 'Today' })).toBeInTheDocument();
    await user.click(within(presets).getByRole('button', { name: 'Last 7 days' }));

    expect(onChange).toHaveBeenCalledWith({
      start: createPlainDate(2026, 12, 13),
      end: createPlainDate(2026, 12, 19),
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Start date/)).toHaveValue('12/13/2026');
    expect(screen.getByLabelText(/End date/)).toHaveValue('12/19/2026');

    await user.click(screen.getByRole('button', { name: 'Open calendar' }));
    expect(
      within(screen.getByRole('group', { name: 'Quick ranges' })).getByRole('button', {
        name: 'Last 7 days',
      }),
    ).toHaveAttribute('aria-pressed', 'true');
    unmount();

    render(
      <DateRangePicker
        today={TODAY}
        presets={[
          {
            label: 'Conference',
            range: { start: createPlainDate(2026, 12, 1), end: createPlainDate(2026, 12, 3) },
          },
        ]}
        min={createPlainDate(2026, 12, 10)}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Open calendar' }));
    expect(screen.getByRole('button', { name: /Conference/ })).toBeDisabled();
  });

  it('renders every built-in preset when presets is true and supports custom presets', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker today={TODAY} presets onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Open calendar' }));
    const group = screen.getByRole('group', { name: 'Quick ranges' });
    expect(within(group).getByRole('button', { name: 'This year' })).toBeInTheDocument();
    await user.click(within(group).getByRole('button', { name: 'This month' }));
    expect(onChange).toHaveBeenCalledWith({
      start: createPlainDate(2026, 12, 1),
      end: createPlainDate(2026, 12, 31),
    });
  });

  it('cycles the Today footer action, clears the range and returns focus', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const defaultValue = {
      start: createPlainDate(2026, 12, 10),
      end: createPlainDate(2026, 12, 14),
    };
    render(
      <DateRangePicker today={TODAY} defaultValue={defaultValue} clearable onChange={onChange} />,
    );

    const start = screen.getByLabelText(/Start date/);
    const end = screen.getByLabelText(/End date/);
    expect(start).toHaveValue('12/10/2026');
    expect(end).toHaveValue('12/14/2026');

    await user.click(screen.getByRole('button', { name: 'Open calendar' }));
    await user.click(screen.getByRole('button', { name: 'Today' }));
    expect(onChange).toHaveBeenLastCalledWith({ start: TODAY, end: TODAY });
    expect(start).toHaveValue('12/19/2026');

    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(start).toHaveValue('');
    expect(end).toHaveValue('');
    expect(start).toHaveFocus();
  });

  it('closes on Escape and outside clicks and returns focus to the active input', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <button type="button">Outside</button>
        <DateRangePicker today={TODAY} />
      </div>,
    );

    const end = screen.getByLabelText(/End date/);
    await user.click(end);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(end).toHaveFocus();

    await user.click(end);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Outside' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('connects labels, description, error, required and disabled states', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <DateRangePicker
        today={TODAY}
        label="Stay dates"
        description="Check-in and check-out."
        required
      />,
    );

    const start = screen.getByLabelText(/Start date/);
    expect(screen.getByRole('group', { name: 'Stay dates' })).toBeInTheDocument();
    expect(start).toBeRequired();
    expect(start).toHaveAccessibleDescription('Check-in and check-out.');
    expect(start).toHaveAttribute('aria-describedby');

    rerender(
      <DateRangePicker
        today={TODAY}
        label="Stay dates"
        description="Check-in and check-out."
        error="Pick both dates."
        invalid
        readOnly
      />,
    );
    expect(start).toHaveAttribute('aria-invalid', 'true');
    expect(start).toHaveAccessibleDescription('Pick both dates.');
    expect(screen.getByRole('alert')).toHaveTextContent('Pick both dates.');
    expect(start).toHaveAttribute('readonly');
    await user.click(start);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(
      <DateRangePicker today={TODAY} disabled defaultValue={{ start: TODAY, end: TODAY }} />,
    );
    expect(screen.getByLabelText(/Start date/)).toBeDisabled();
    expect(screen.getByLabelText(/End date/)).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Open calendar' })).toBeDisabled();
  });

  it('localizes labels, placeholders, nights, errors and presets in Russian', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DateRangePicker
        today={TODAY}
        locale="ru-RU"
        presets={['today']}
        onChange={onChange}
        defaultValue={{
          start: createPlainDate(2026, 12, 10),
          end: createPlainDate(2026, 12, 14),
        }}
      />,
    );

    const start = screen.getByLabelText(/Дата начала/) as HTMLInputElement;
    const end = screen.getByLabelText(/Дата окончания/) as HTMLInputElement;
    expect(start).toHaveValue('10.12.2026');
    expect(end).toHaveValue('14.12.2026');
    expect(start).toHaveAttribute('placeholder', 'Дата начала');

    await user.click(screen.getByRole('button', { name: 'Открыть календарь' }));
    const dialog = screen.getByRole('dialog', { name: 'Выберите диапазон дат' });
    expect(within(dialog).getByText('4 ночи')).toBeInTheDocument();
    expect(
      within(within(dialog).getByRole('group', { name: 'Быстрый выбор' })).getByRole('button', {
        name: 'Сегодня',
      }),
    ).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await user.clear(start);
    await user.type(start, '20.12.2026');
    await user.clear(end);
    await user.type(end, '10.12.2026{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Дата окончания не может быть раньше даты начала.',
    );
    expect(onChange).not.toHaveBeenCalled();
  });

  it('supports controlled values and external updates', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const initial = {
      start: createPlainDate(2026, 12, 5),
      end: createPlainDate(2026, 12, 7),
    };
    const { rerender } = render(
      <DateRangePicker today={TODAY} value={initial} onChange={onChange} />,
    );
    const start = screen.getByLabelText(/Start date/) as HTMLInputElement;
    const end = screen.getByLabelText(/End date/) as HTMLInputElement;
    expect(start).toHaveValue('12/05/2026');
    expect(end).toHaveValue('12/07/2026');

    await user.click(start);
    await user.click(day(/, 10 December 2026$/));
    await user.click(day(/, 12 December 2026$/));
    expect(onChange).toHaveBeenCalledWith({
      start: createPlainDate(2026, 12, 10),
      end: createPlainDate(2026, 12, 12),
    });
    // Controlled value did not change yet.
    expect(start).toHaveValue('12/05/2026');
    expect(end).toHaveValue('12/07/2026');

    rerender(
      <DateRangePicker
        today={TODAY}
        value={{ start: createPlainDate(2026, 12, 10), end: createPlainDate(2026, 12, 12) }}
        onChange={onChange}
      />,
    );
    expect(start).toHaveValue('12/10/2026');
    expect(end).toHaveValue('12/12/2026');
  });

  it('opens with ArrowDown, supports custom messages and format', async () => {
    const user = userEvent.setup();
    render(
      <DateRangePicker
        today={TODAY}
        format="yyyy-MM-dd"
        startLabel="From"
        endLabel="To"
        messages={{
          startLabel: 'Custom start',
          rangeErrors: { 'too-short': 'Too short custom' },
        }}
        minNights={2}
      />,
    );

    const from = screen.getByLabelText(/From/) as HTMLInputElement;
    await user.click(from);
    expect(screen.getAllByRole('grid').length).toBeGreaterThan(0);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('dialog', { name: 'Choose a date range' })).toBeInTheDocument();
    expect(screen.getAllByRole('grid').length).toBeGreaterThan(0);
    await user.keyboard('{Escape}');

    await user.type(from, '2026-12-10');
    await user.tab();
    const to = screen.getByLabelText(/To/);
    await user.type(to, '2026-12-11{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('Too short custom');
  });
});
