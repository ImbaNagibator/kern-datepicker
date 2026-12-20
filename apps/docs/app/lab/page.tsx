import type { Metadata } from 'next';
import { KernLab } from '../../components/KernLab';

export const metadata: Metadata = {
  title: 'Kern Lab',
  description:
    'Interactive test bench for Calendar, DatePicker, DateRangePicker and RangeCalendar: isolated canvas, scenarios, viewports, backdrops and an event log.',
  alternates: { canonical: '/lab/' },
};

export default function LabPage() {
  return <KernLab />;
}
