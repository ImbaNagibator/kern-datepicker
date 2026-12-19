// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createPlainDate } from '../engine';
import { DatePicker } from './DatePicker';

const d = (year: number, month: number, day: number) => createPlainDate(year, month, day);
/** 2026-03-12 is a Thursday. */
const TODAY = d(2026, 3, 12);

const day = (label: string) => screen.getByRole('gridcell', { name: label });
const dialog = () => screen.queryByRole('dialog');

describe('DatePicker', () => {
  describe('display format', () => {
    it('uses the locale numeric pattern by default', () => {
      const { unmount } = render(
        <DatePicker label="Start date" defaultValue={d(2026, 3, 12)} today={TODAY} />,
      );
      expect(screen.getByLabelText('Start date')).toHaveValue('03/12/2026');
      unmount();

      render(
        <DatePicker label="Дата" locale="ru-RU" defaultValue={d(2026, 3, 12)} today={TODAY} />,
      );
      expect(screen.getByLabelText('Дата')).toHaveValue('12.03.2026');
    });

    it('supports a custom token pattern', () => {
      render(
        <DatePicker
          label="Date"
          format="d MMMM yyyy"
          defaultValue={d(2026, 3, 12)}
          today={TODAY}
        />,
      );
      expect(screen.getByLabelText('Date')).toHaveValue('12 March 2026');
    });

    it('shows a localised placeholder when empty', () => {
      const { unmount } = render(<DatePicker label="Date" today={TODAY} />);
      expect(screen.getByPlaceholderText('Choose a date')).toBeInTheDocument();
      unmount();

      render(<DatePicker label="Дата" locale="ru-RU" today={TODAY} />);
      expect(screen.getByPlaceholderText('Выберите дату')).toBeInTheDocument();
    });
  });

  describe('picking with the mouse', () => {
    it('opens on input click, keeps focus in the input and selects a day', async () => {
      const user = userEvent.setup();
      render(<DatePicker label="Date" today={TODAY} />);
      const input = screen.getByLabelText('Date');

      await user.click(input);
      expect(dialog()).toBeInTheDocument();
      expect(input).toHaveFocus();
      expect(input).toHaveAttribute('aria-expanded', 'true');

      await user.click(day('Saturday, 21 March 2026'));
      expect(input).toHaveValue('03/21/2026');
      expect(dialog()).not.toBeInTheDocument();
      expect(input).toHaveFocus();
      expect(input).toHaveAttribute('aria-expanded', 'false');
    });

    it('opens from the trigger button and focuses the active day', async () => {
      const user = userEvent.setup();
      render(<DatePicker label="Date" today={TODAY} />);
      const input = screen.getByLabelText('Date');
      const trigger = screen.getByRole('button', { name: 'Open calendar' });
      expect(trigger).toHaveAttribute('aria-expanded', 'false');

      await user.click(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(day('Thursday, 12 March 2026')).toHaveFocus();

      await user.click(trigger);
      expect(dialog()).not.toBeInTheDocument();
      expect(input).toHaveFocus();
    });

    it('emits the new date in controlled mode without overriding the value prop', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<DatePicker label="Date" value={d(2026, 3, 12)} onChange={onChange} today={TODAY} />);

      await user.click(screen.getByLabelText('Date'));
      await user.click(day('Wednesday, 18 March 2026'));

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(d(2026, 3, 18));
      expect(screen.getByLabelText('Date')).toHaveValue('03/12/2026');
    });

    it('closes when the pointer goes down outside the widget', async () => {
      const user = userEvent.setup();
      render(<DatePicker label="Date" today={TODAY} />);

      await user.click(screen.getByRole('button', { name: 'Open calendar' }));
      expect(dialog()).toBeInTheDocument();

      await user.click(document.body);
      expect(dialog()).not.toBeInTheDocument();
    });
  });

  describe('keyboard and typing', () => {
    it('opens with ArrowDown, navigates the calendar and selects with Enter', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<DatePicker label="Date" value={d(2026, 3, 18)} onChange={onChange} today={TODAY} />);

      const input = screen.getByLabelText('Date');
      input.focus();
      await user.keyboard('{ArrowDown}');
      expect(dialog()).toBeInTheDocument();
      expect(day('Wednesday, 18 March 2026')).toHaveFocus();

      await user.keyboard('{ArrowRight}');
      expect(day('Thursday, 19 March 2026')).toHaveFocus();
      await user.keyboard('{Enter}');

      expect(onChange).toHaveBeenCalledWith(d(2026, 3, 19));
      expect(dialog()).not.toBeInTheDocument();
      expect(input).toHaveFocus();
    });

    it('closes with Escape and returns focus to the input', async () => {
      const user = userEvent.setup();
      render(<DatePicker label="Date" today={TODAY} />);
      const input = screen.getByLabelText('Date');

      await user.click(screen.getByRole('button', { name: 'Open calendar' }));
      expect(day('Thursday, 12 March 2026')).toHaveFocus();

      await user.keyboard('{Escape}');
      expect(dialog()).not.toBeInTheDocument();
      expect(input).toHaveFocus();
    });

    it('commits a typed date on Enter and closes the calendar', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<DatePicker label="Date" onChange={onChange} today={TODAY} />);
      const input = screen.getByLabelText('Date');

      await user.type(input, '03/25/2026{Enter}');
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(d(2026, 3, 25));
      expect(input).toHaveValue('03/25/2026');
      expect(dialog()).not.toBeInTheDocument();
    });

    it('commits a typed date in a custom format with month names', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <DatePicker
          label="Date"
          format="d MMMM yyyy"
          locale="ru-RU"
          onChange={onChange}
          today={TODAY}
        />,
      );

      await user.type(screen.getByLabelText('Date'), '12 марта 2026{Enter}');
      expect(onChange).toHaveBeenCalledWith(d(2026, 3, 12));
    });

    it('marks invalid text as invalid without emitting a change', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<DatePicker label="Date" onChange={onChange} today={TODAY} />);
      const input = screen.getByLabelText('Date');

      await user.type(input, 'not a date{Enter}');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(onChange).not.toHaveBeenCalled();
      expect(input).toHaveValue('not a date');
    });

    it('rejects typed dates outside min/max or disabled by a predicate', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <DatePicker
          label="Date"
          min={d(2026, 3, 10)}
          max={d(2026, 3, 20)}
          isDateDisabled={(date) => date.day === 15}
          onChange={onChange}
          today={TODAY}
        />,
      );
      const input = screen.getByLabelText('Date');

      await user.type(input, '03/09/2026{Enter}');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      await user.clear(input);
      await user.type(input, '03/15/2026{Enter}');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(onChange).not.toHaveBeenCalled();

      await user.clear(input);
      await user.type(input, '03/10/2026{Enter}');
      expect(onChange).toHaveBeenCalledWith(d(2026, 3, 10));
    });

    it('restores the previous value when invalid text loses focus', async () => {
      const user = userEvent.setup();
      render(<DatePicker label="Date" defaultValue={d(2026, 3, 12)} today={TODAY} />);
      const input = screen.getByLabelText('Date');

      await user.clear(input);
      await user.type(input, 'garbage');
      expect(input).toHaveValue('garbage');
      fireEvent.blur(input);

      expect(input).toHaveValue('03/12/2026');
      expect(input).not.toHaveAttribute('aria-invalid');
    });

    it('commits typed text on blur when the field is left', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<DatePicker label="Date" onChange={onChange} today={TODAY} />);
      const input = screen.getByLabelText('Date');

      await user.type(input, '03/22/2026');
      fireEvent.blur(input);
      expect(onChange).toHaveBeenCalledWith(d(2026, 3, 22));
      expect(input).toHaveValue('03/22/2026');
    });
  });

  describe('constraints, clear and today', () => {
    it('disables unavailable days in the calendar', async () => {
      const user = userEvent.setup();
      render(
        <DatePicker
          label="Date"
          min={d(2026, 3, 10)}
          max={d(2026, 3, 20)}
          isDateDisabled={(date) => date.day === 15}
          today={TODAY}
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Open calendar' }));
      expect(day('Monday, 9 March 2026')).toHaveAttribute('aria-disabled', 'true');
      expect(day('Sunday, 15 March 2026')).toHaveAttribute('aria-disabled', 'true');
      expect(day('Saturday, 21 March 2026')).toHaveAttribute('aria-disabled', 'true');
      expect(day('Tuesday, 10 March 2026')).not.toHaveAttribute('aria-disabled');
    });

    it('clears the value from the input clear button', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <DatePicker
          label="Date"
          clearable
          defaultValue={d(2026, 3, 12)}
          onChange={onChange}
          today={TODAY}
        />,
      );

      expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Clear' }));

      expect(onChange).toHaveBeenCalledWith(null);
      const input = screen.getByLabelText('Date');
      expect(input).toHaveValue('');
      expect(input).toHaveFocus();
      expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    });

    it('shows Today and Clear actions in the calendar footer', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <DatePicker
          label="Date"
          clearable
          defaultValue={d(2026, 3, 1)}
          onChange={onChange}
          today={TODAY}
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Open calendar' }));
      const firstDialog = screen.getByRole('dialog');
      expect(within(firstDialog).getByRole('button', { name: 'Today' })).toBeEnabled();
      expect(within(firstDialog).getByRole('button', { name: 'Clear' })).toBeEnabled();

      await user.click(within(firstDialog).getByRole('button', { name: 'Today' }));
      expect(onChange).toHaveBeenLastCalledWith(TODAY);
      expect(screen.getByLabelText('Date')).toHaveValue('03/12/2026');
      expect(dialog()).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Open calendar' }));
      const secondDialog = screen.getByRole('dialog');
      await user.click(within(secondDialog).getByRole('button', { name: 'Clear' }));
      expect(onChange).toHaveBeenLastCalledWith(null);
      expect(screen.getByLabelText('Date')).toHaveValue('');
      expect(dialog()).not.toBeInTheDocument();
    });

    it('disables Today when today is outside the allowed range', async () => {
      const user = userEvent.setup();
      render(<DatePicker label="Date" min={d(2026, 3, 20)} today={TODAY} />);

      await user.click(screen.getByRole('button', { name: 'Open calendar' }));
      expect(screen.getByRole('button', { name: 'Today' })).toBeDisabled();
    });

    it('hides the clear button when empty and never shows it without clearable', () => {
      const { unmount } = render(<DatePicker label="Date" clearable today={TODAY} />);
      expect(screen.getByRole('button', { name: 'Open calendar' })).toBeInTheDocument();
      // Only the calendar trigger is present while there is no value.
      expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
      unmount();

      render(<DatePicker label="Date" defaultValue={d(2026, 3, 12)} today={TODAY} />);
      expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    });
  });

  describe('form field integration', () => {
    it('connects label, description, required and error state', () => {
      const { rerender } = render(
        <DatePicker label="Start date" description="Pick a day" required today={TODAY} />,
      );
      const input = screen.getByRole('textbox', { name: 'Start date' });
      expect(input).toBeRequired();
      expect(input).toHaveAccessibleDescription('Pick a day');
      expect(input).not.toHaveAttribute('aria-invalid');

      rerender(
        <DatePicker
          label="Start date"
          description="Pick a day"
          error="Date is required"
          today={TODAY}
        />,
      );
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAccessibleDescription('Date is required');
      expect(screen.getByRole('alert')).toHaveTextContent('Date is required');
      expect(screen.queryByText('Pick a day')).not.toBeInTheDocument();
    });

    it('submits the ISO value through a hidden input when name is provided', () => {
      const { unmount } = render(
        <DatePicker label="Start date" name="start" defaultValue={d(2026, 3, 12)} today={TODAY} />,
      );
      const hidden = document.querySelector<HTMLInputElement>('input[type="hidden"][name="start"]');
      expect(hidden).toHaveValue('2026-03-12');
      unmount();

      render(<DatePicker label="Start date" name="start" today={TODAY} />);
      const emptyHidden = document.querySelector<HTMLInputElement>(
        'input[type="hidden"][name="start"]',
      );
      expect(emptyHidden).toHaveValue('');
    });

    it('respects a custom id', () => {
      render(<DatePicker label="Start date" id="booking-start" today={TODAY} />);
      expect(screen.getByLabelText('Start date')).toHaveAttribute('id', 'booking-start');
    });
  });

  describe('disabled and read-only states', () => {
    it('does not open when disabled or read-only', async () => {
      const user = userEvent.setup();
      const { unmount } = render(<DatePicker label="Date" disabled today={TODAY} />);
      const input = screen.getByLabelText('Date');
      expect(input).toBeDisabled();
      const trigger = screen.getByRole('button', { name: 'Open calendar' });
      expect(trigger).toBeDisabled();
      await user.click(input);
      expect(dialog()).not.toBeInTheDocument();
      unmount();

      render(<DatePicker label="Date" readOnly defaultValue={d(2026, 3, 12)} today={TODAY} />);
      const readOnlyInput = screen.getByLabelText('Date');
      expect(readOnlyInput).toHaveAttribute('readonly');
      await user.click(readOnlyInput);
      expect(dialog()).not.toBeInTheDocument();
      await user.keyboard('{ArrowDown}');
      expect(dialog()).not.toBeInTheDocument();
    });
  });

  describe('localisation and overrides', () => {
    it('uses Russian messages for ru locales', async () => {
      const user = userEvent.setup();
      render(<DatePicker label="Дата" locale="ru-RU" today={TODAY} />);

      const trigger = screen.getByRole('button', { name: 'Открыть календарь' });
      await user.click(trigger);

      expect(screen.getByRole('dialog', { name: 'Выберите дату' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Предыдущий месяц' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Сегодня' })).toBeInTheDocument();
      expect(day('четверг, 12 марта 2026')).toHaveFocus();
    });

    it('merges custom messages over the built-in dictionary', () => {
      render(
        <DatePicker
          label="Datum"
          locale="de-DE"
          messages={{ openCalendar: 'Kalender öffnen', placeholder: 'Datum wählen' }}
          today={TODAY}
        />,
      );
      expect(screen.getByRole('button', { name: 'Kalender öffnen' })).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Datum wählen')).toBeInTheDocument();
    });
  });
});
