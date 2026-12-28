import { OFFICE_LOCATIONS, getGoogleMapsSearchUrl } from '@/content/site';

export default function OfficeDirectory() {
  return (
    <section
      id="offices"
      className="frame office-directory"
      aria-labelledby="offices-title"
    >
      <div className="office-directory-intro">
        <h2 id="offices-title">Office locations</h2>
        <p>
          Choose an office for its address and directions.
        </p>
      </div>

      <div className="office-disclosure-list">
        {OFFICE_LOCATIONS.map((office, index) => (
          <details key={office.id} open={index === 0}>
            <summary>
              <span className="office-summary-text">
                <strong>{office.label}</strong>
                <span>{office.region}</span>
              </span>
              <span className="disclosure-mark" aria-hidden="true" />
            </summary>
            <div className="office-disclosure-body">
              <address>{office.address}</address>
              <a
                href={getGoogleMapsSearchUrl(office.address)}
                className="office-map-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Google Maps <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
