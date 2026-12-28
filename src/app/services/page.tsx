import InteriorHero from '@/components/InteriorHero';
import type { Metadata } from 'next';
import Link from 'next/link';
import HiringModelComparison from '@/components/HiringModelComparison';
import HiringModelSelector from '@/components/HiringModelSelector';
import { SERVICES_OVERVIEW_FAQS } from '@/content/services';

export const metadata: Metadata = {
  title: 'Services | Centstone Services',
  description:
    'Compare contract, contract-to-direct and direct hiring based on your timeline and plans for the role.',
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

export default function ServicesPage() {
  return (
    <>
      <InteriorHero
        label="Services"
        title="Three ways to build your team."
        lead="Hire for a project, work together before making an offer or fill a permanent position now."
        photo="/centstone/photos/aerospace.webp" position="78% 28%"
      >
        <a className="button primary" href="#hiring-selector">
          Find your hiring model <Arrow />
        </a>
        <Link className="button secondary" href="/employers#inquiry">
          Share hiring requirements
        </Link>
      </InteriorHero>

      <HiringModelComparison />
      <HiringModelSelector />

      <section
        className="frame interior-faq"
        aria-labelledby="services-faq-title"
      >
        <div className="interior-faq-intro">
          <h2 id="services-faq-title">Questions about hiring</h2>
        </div>
        <div className="faq-list">
          {SERVICES_OVERVIEW_FAQS.map(({ question, answer }) => (
            <details key={question}>
              <summary>
                <span>{question}</span>
                <span className="disclosure-mark" aria-hidden="true" />
              </summary>
              <div className="faq-answer">
                <p>{answer}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      <section
        className="teal-band general-resume-band"
        aria-labelledby="services-cta-title"
      >
        <div className="frame general-resume-grid">
          <div>
            <h2 id="services-cta-title">Ready to discuss a role?</h2>
            <p className="interior-lead interior-lead-light">
              Start with the work you need done and when you need someone to start.
            </p>
          </div>
          <div className="general-resume-action">
            <Link href="/employers#inquiry" className="button primary">
              Share hiring requirements <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
