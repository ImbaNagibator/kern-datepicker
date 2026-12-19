import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Kern Datepicker — React date and time picker without the date library',
    template: '%s · Kern Datepicker',
  },
  description:
    'An accessible, dependency-free date and time picker toolkit for React: civil-date engine, Intl formatting and parsing, range presets and constraint helpers, with a styled picker coming next.',
  applicationName: 'Kern Datepicker',
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafafa' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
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
            <nav className="dp-nav" aria-label="Primary">
              <Link className="dp-nav__roadmap" href="/#roadmap">
                Roadmap
              </Link>
              <Link href="/engine/">Engine API</Link>
              <a
                href="https://github.com/ImbaNagibator/kern-datepicker"
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </a>
            </nav>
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
