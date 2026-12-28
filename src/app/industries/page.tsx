import { links } from '@/content/navigation';
import InteriorHero from '@/components/InteriorHero';
import type { Metadata } from 'next';
import Link from 'next/link';
import IndustriesExplorer from '@/components/IndustriesExplorer';
import { SERVICES } from '@/content/services';

export const metadata: Metadata = {
  title: 'Industries | Centstone Services',
  description:
    'Explore roles and hiring needs across nine industries, from healthcare and technology to manufacturing.',
};

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
    >
      <path d="M2 12h19m-8-8 8 8-8 8" />
    </svg>
  );
}

export default function IndustriesPage() {
  return (
    <>
      <InteriorHero
        label="Industries"
        title="Nine industries. Different hiring needs."
        lead="See which skills, schedules and qualifications matter in your field."
        photo="/centstone/photos/manufacturing.webp" position="78% 32%"
      >
        <a className="button primary" href="#explore-industries">
          Explore industries <Arrow />
        </a>
        <Link className="button secondary" href="/employers#inquiry">
          Discuss your hiring needs
        </Link>
      </InteriorHero>

      <IndustriesExplorer />

      <section
        className="warm-band"
        aria-labelledby="industries-models-title"
      >
        <div className="frame interior-section">
          <div className="interior-section-head">
            <h2 id="industries-models-title">
              How long will you need help?
            </h2>
            <p>
              Covering a leave of absence calls for a different plan than hiring a department head. Compare your options.
            </p>
          </div>
          <div className="service-summary-grid">
            {SERVICES.map((service, index) => (
              <article key={service.slug} className="service-summary-item">
                <span className="step-number">0{index + 1}</span>
                <h3>{service.name}</h3>
                <p className="service-summary-theme">{service.theme}</p>
                <p className="service-summary-copy">
                  {service.comparison.bestSuitedFor}
                </p>
                <Link href={service.href} className="service-summary-link">
                  View {service.shortName} details <Arrow />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className="frame dual-cta-band"
        aria-labelledby="industries-cta-title"
      >
        <div>
          <h2 id="industries-cta-title">Hiring or looking for work?</h2>
          <p>
            Tell us about an open role on your team or see who’s hiring in your field.
          </p>
        </div>
        <div className="dual-cta-actions">
          <Link href="/employers#inquiry" className="button primary">
            Discuss your hiring needs <Arrow />
          </Link>
          <Link href={links.Careers} className="button outline-dark">
            View Open Positions <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
