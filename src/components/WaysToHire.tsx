import Link from 'next/link';
import { SERVICES } from '@/content/services';

export default function WaysToHire() {
  return (
    <section id="services" className="frame hiring" aria-labelledby="hiring-title">
      <div>
        <h2 id="hiring-title"><span aria-hidden="true">01</span> Ways to hire</h2>
        <p>How long do you need help? Start there, then decide whether you want to hire permanently.</p>
      </div>
      <div className="models">
        {SERVICES.map(({ shortName, summary, homepageAdvice, slug, href }) => (
          <details key={slug}>
            <summary>
              <strong>{shortName}</strong>
              {summary}
              <span className="disclosure-mark" aria-hidden="true" />
            </summary>
            <div className="model-guide">
              <p>{homepageAdvice}</p>
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                <Link href={href}>{shortName} details</Link>
                <Link href="/employers#inquiry">Discuss hiring needs</Link>
              </div>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
