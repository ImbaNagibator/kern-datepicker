import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="dp-not-found">
      <div className="dp-container dp-not-found__inner">
        <p className="dp-kicker">404</p>
        <h1 className="dp-not-found__title">This date is not on the calendar.</h1>
        <p className="dp-lead">
          The page may have moved, or the link is outdated. Try the overview or jump straight into
          the engine reference.
        </p>
        <div className="dp-actions">
          <Link className="dp-button" href="/">
            Back to overview
          </Link>
          <Link className="dp-button dp-button--outline" href="/engine/">
            Engine API
          </Link>
        </div>
      </div>
    </section>
  );
}
