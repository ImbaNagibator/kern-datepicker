import type { Metadata } from 'next';
import Link from 'next/link';
import { ApiList } from '../../components/ApiList';
import { ENGINE_SECTIONS, FORMAT_TOKENS } from '../../lib/engine-docs';

export const metadata: Metadata = {
  title: 'Engine API',
  description:
    'Reference for the @kernui/datepicker engine: civil dates and arithmetic, ISO weeks and month grids, Intl formatting and parsing, presets and range constraints.',
  alternates: { canonical: '/engine/' },
};

export default function EnginePage() {
  return (
    <div className="dp-container engine">
      <div className="engine__layout">
        <aside className="engine__aside">
          <nav className="engine__toc" aria-label="On this page">
            <p className="engine__toc-title">On this page</p>
            <ul>
              {ENGINE_SECTIONS.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="engine__content">
          <header className="engine__head">
            <nav className="engine__breadcrumbs" aria-label="Breadcrumb">
              <Link href="/">Kern Datepicker</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Engine API</span>
            </nav>
            <p className="dp-kicker">Engine API</p>
            <h1 className="engine__title">The engine behind the picker</h1>
            <p className="engine__lead">
              The engine is the pure TypeScript layer that Calendar and DatePicker are built on — no
              React, no date library and no ambient clock. Every export below is grouped by module,
              with signatures generated from source and a runnable example for each area.
            </p>
            <p className="engine__note">
              The components live in <code>@kernui/datepicker</code>; see the{' '}
              <Link href="/#roadmap">roadmap</Link> for what is next. The engine can also be used on
              its own: import from <code>@kernui/datepicker/engine</code> in any JavaScript
              environment, with or without React.
            </p>
          </header>

          {ENGINE_SECTIONS.map((section) => (
            <section
              className="engine__section"
              id={section.id}
              key={section.id}
              aria-labelledby={`${section.id}-title`}
            >
              <h2 className="engine__section-title" id={`${section.id}-title`}>
                {section.title}
              </h2>
              <p className="engine__intro">{section.intro}</p>

              {section.id === 'format' ? (
                <div
                  className="token-table-scroll"
                  tabIndex={0}
                  role="region"
                  aria-label="Format tokens"
                >
                  <table className="token-table">
                    <caption>
                      Tokens for the reference date 2026-03-05 (a Thursday). Quoted text such as{' '}
                      <code>&apos;г.&apos;</code> is copied literally; <code>MMM</code>,{' '}
                      <code>MMMM</code>, <code>EEE</code> and <code>EEEE</code> are matched
                      case-insensitively when parsing.
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Token</th>
                        <th scope="col">Meaning</th>
                        <th scope="col">en-US</th>
                        <th scope="col">ru-RU</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FORMAT_TOKENS.map((row) => (
                        <tr key={row.token}>
                          <td>
                            <code>{row.token}</code>
                          </td>
                          <td>{row.meaning}</td>
                          <td>
                            <code>{row.en}</code>
                          </td>
                          <td>
                            <code>{row.ru}</code>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}

              {section.examples.map((example) => (
                <div className="engine__example" key={example.label}>
                  <p className="dp-code__label">{example.label}</p>
                  <pre className="dp-code">
                    <code>{example.code}</code>
                  </pre>
                </div>
              ))}

              {section.modules.map((module) => (
                <div className="engine__module" key={module.id}>
                  <h3 className="engine__module-title">{module.title}</h3>
                  <p className="engine__module-lead">{module.lead}</p>
                  <ApiList modules={[module.id]} />
                </div>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
