import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { ThemeToggle } from '../components/ThemeToggle';
import { SITE_URL } from '../lib/site';
import '@kernui/datepicker/styles.css';
import './globals.css';

const DESCRIPTION =
  'An accessible, dependency-free date and time picker toolkit for React: civil-date engine, Intl formatting and parsing, Calendar, DatePicker, DateRangePicker and RangeCalendar with two-month range grids, presets and constraint helpers.';

const SITE_TITLE = 'Kern Datepicker — React date and time picker without the date library';

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: {
    default: SITE_TITLE,
    template: '%s · Kern Datepicker',
  },
  description: DESCRIPTION,
  applicationName: 'Kern Datepicker',
  keywords: [
    'react',
    'datepicker',
    'date picker',
    'date range picker',
    'calendar',
    'time zones',
    'intl',
    'typescript',
    'accessible',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Kern Datepicker',
    locale: 'en_US',
    url: '/',
    title: SITE_TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: `${SITE_URL}/og.png`,
        width: 1200,
        height: 630,
        alt: 'Kern Datepicker — dates, ranges and time zones without the date library',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: DESCRIPTION,
    images: [`${SITE_URL}/og.png`],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f0e6' },
    { media: '(prefers-color-scheme: dark)', color: '#14120f' },
  ],
};

// Applied before first paint so the page does not flash the wrong palette.
// ThemeToggle reads the same storage key.
const themeScript = `(function(){try{var t=localStorage.getItem('kern-dp-docs-theme')||'system';document.documentElement.setAttribute('data-kern-theme',t);}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="dp-skip" href="#main">
          Skip to content
        </a>
        <header className="dp-header">
          <div className="dp-container dp-header__inner">
            <Link className="dp-brand" href="/">
              <span className="dp-brand__mark" aria-hidden="true">
                K
              </span>
              <span className="dp-brand__name">Kern Datepicker</span>
            </Link>
            <div className="dp-header__right">
              <nav className="dp-nav" aria-label="Primary">
                <Link href="/components/">Components</Link>
                <Link className="dp-nav__lab" href="/lab/">
                  Lab
                </Link>
                <Link className="dp-nav__roadmap" href="/#roadmap">
                  Roadmap
                </Link>
                <Link href="/engine/">Engine API</Link>
                <a
                  className="dp-nav__github"
                  href="https://github.com/ImbaNagibator/kern-datepicker"
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub
                </a>
              </nav>
              <ThemeToggle />
            </div>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="dp-footer">
          <div className="dp-container dp-footer__inner">
            <p>
              MIT © 2026 Dmitriy Zhuk ·{' '}
              <a href="https://github.com/ImbaNagibator/kern-datepicker">Source on GitHub</a>
            </p>
            <p>Early development — APIs may change before 1.0.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
