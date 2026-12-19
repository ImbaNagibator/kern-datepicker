'use client';

import { useEffect, useState, type ReactNode } from 'react';

type Theme = 'light' | 'system' | 'dark';

/** Must match the pre-paint script in app/layout.tsx. */
const STORAGE_KEY = 'kern-dp-docs-theme';

const OPTIONS: Array<{ value: Theme; label: string; icon: ReactNode }> = [
  {
    value: 'light',
    label: 'Light theme',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
        <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M8 1.5v1.25M8 13.25v1.25M1.5 8h1.25M13.25 8h1.25M3.4 3.4l.9.9M11.7 11.7l.9.9M12.6 3.4l-.9.9M4.3 11.7l-.9.9"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    value: 'system',
    label: 'System theme',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
        <rect
          x="1.75"
          y="2.75"
          width="12.5"
          height="8.5"
          rx="1.25"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M5.5 13.5h5M8 11.25v2.25"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    value: 'dark',
    label: 'Dark theme',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
        <path
          d="M13.2 9.6A5.5 5.5 0 0 1 6.4 2.8a5.5 5.5 0 1 0 6.8 6.8Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

/**
 * Light / system / dark switch for the docs site. It flips the
 * data-kern-theme attribute on <html>, which is all the token stylesheet
 * needs, and remembers the choice in localStorage.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === 'light' || stored === 'system' || stored === 'dark') setTheme(stored);
    } catch {
      // Storage can be unavailable in private modes; the default still works.
    }
  }, []);

  const selectTheme = (next: Theme) => {
    setTheme(next);
    document.documentElement.setAttribute('data-kern-theme', next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not persisting the choice is harmless.
    }
  };

  return (
    <div className="dp-theme-toggle" role="group" aria-label="Colour theme">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className="dp-theme-toggle__option"
          aria-label={option.label}
          aria-pressed={theme === option.value}
          title={option.label}
          onClick={() => selectTheme(option.value)}
        >
          {option.icon}
        </button>
      ))}
    </div>
  );
}
