import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="frame not-found-page" aria-labelledby="not-found-title">
      <p className="not-found-code" aria-hidden="true">
        404
      </p>
      <h1 id="not-found-title">Page not found.</h1>
      <p className="interior-lead">
        The page you requested does not exist or may have moved. Explore
        Centstone&rsquo;s staffing services, employer guide or job seeker
        resources below.
      </p>
      <div className="interior-actions">
        <Link className="button primary" href="/">
          Return home
        </Link>
        <Link className="button outline-dark" href="/services">
          View services
        </Link>
        <Link className="button outline-dark" href="/employers">
          Employers
        </Link>
      </div>
    </section>
  );
}
