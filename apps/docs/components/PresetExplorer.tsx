'use client';

import { useEffect, useState } from 'react';
import {
  PRESET_NAMES,
  differenceInDays,
  formatPlainDate,
  fromISODateString,
  getPresetRange,
  plainDateFromDate,
  toISODateString,
  type PresetName,
} from '@kern-ui/datepicker';

const PRESET_LABELS: Record<PresetName, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  last7Days: 'Last 7 days',
  last30Days: 'Last 30 days',
  thisWeek: 'This week',
  lastWeek: 'Last week',
  thisMonth: 'This month',
  lastMonth: 'Last month',
  thisYear: 'This year',
  lastYear: 'Last year',
};

/**
 * Small live demo built on the published engine: pick a reference date and a
 * preset, and see the inclusive range the engine computes for it.
 */
export function PresetExplorer() {
  const [todayIso, setTodayIso] = useState('');
  const [preset, setPreset] = useState<PresetName>('last7Days');

  useEffect(() => {
    setTodayIso(toISODateString(plainDateFromDate(new Date())));
  }, []);

  const today = todayIso ? fromISODateString(todayIso) : null;

  return (
    <div className="explorer">
      <div className="explorer__controls">
        <label className="explorer__field">
          <span className="explorer__label">Reference date (&ldquo;today&rdquo;)</span>
          <input
            className="explorer__date"
            type="date"
            value={todayIso}
            onChange={(event) => setTodayIso(event.target.value)}
          />
        </label>
        <div className="explorer__presets" role="group" aria-label="Presets">
          {PRESET_NAMES.map((name) => (
            <button
              key={name}
              type="button"
              className="explorer__preset"
              aria-pressed={preset === name}
              onClick={() => setPreset(name)}
            >
              {PRESET_LABELS[name]}
            </button>
          ))}
        </div>
      </div>

      <div className="explorer__result" aria-live="polite">
        {today ? (
          <PresetResult preset={preset} today={today} />
        ) : (
          <p className="explorer__hint">Pick a valid date to see the range.</p>
        )}
      </div>
    </div>
  );
}

function PresetResult({
  preset,
  today,
}: {
  preset: PresetName;
  today: NonNullable<ReturnType<typeof fromISODateString>>;
}) {
  const range = getPresetRange(preset, today);
  const nights = differenceInDays(range.end, range.start);
  const start = formatPlainDate(range.start, 'EEEE, d MMMM yyyy');
  const end = formatPlainDate(range.end, 'EEEE, d MMMM yyyy');

  return (
    <>
      <p className="explorer__caption">{PRESET_LABELS[preset]}</p>
      <p className="explorer__range">
        {start} <span aria-hidden="true">→</span>
        <span className="dp-sr-only">to</span> {end}
      </p>
      <dl className="explorer__meta">
        <div>
          <dt>ISO</dt>
          <dd>
            {toISODateString(range.start)} … {toISODateString(range.end)}
          </dd>
        </div>
        <div>
          <dt>Nights between bounds</dt>
          <dd>{nights}</dd>
        </div>
        <div>
          <dt>Days included</dt>
          <dd>{nights + 1}</dd>
        </div>
      </dl>
    </>
  );
}
