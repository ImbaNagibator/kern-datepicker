import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Kern Datepicker — React date and time picker without the date library',
    template: '%s · Kern Datepicker',
  },
  description:
    'An accessible, dependency-free date and time picker toolkit for React: civil-date engine, Intl formatting and parsing, range presets and constraint helpers, with a styled picker coming next.',
  applicationName: 'Kern Datepicker',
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
            <a className="dp-brand" href="#main">
              <span className="dp-brand__mark" aria-hidden="true">
                K
              </span>
              <span className="dp-brand__name">Kern Datepicker</span>
            </a>
            <nav className="dp-nav" aria-label="Primary">
              <a className="dp-nav__roadmap" href="#roadmap">
                Roadmap
              </a>
              <a href="#playground">Playground</a>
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
