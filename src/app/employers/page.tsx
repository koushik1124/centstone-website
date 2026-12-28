import InteriorHero from '@/components/InteriorHero';
import type { Metadata } from 'next';
import Link from 'next/link';
import EmployerInquiry from '@/components/EmployerInquiry';
import HiringModelComparison from '@/components/HiringModelComparison';
import { EMPLOYER_FAQS, EMPLOYER_NEXT_STEPS } from '@/content/pages';
import { INDUSTRY_LINKS } from '@/content/site';

export const metadata: Metadata = {
  title: 'Employers | Centstone Services',
  description:
    'Compare three ways to hire and tell Centstone what you need in your next employee.',
};

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
    >
      <path d="M2 12h19m-8-8 8 8-8 8" />
    </svg>
  );
}

export default function EmployersPage() {
  return (
    <>
      <InteriorHero
        label="Employers"
        title="The right hire changes what comes next."
        lead="Cover a shift, add a specialist for a project or bring someone onto your team permanently."
        photo="/centstone/photos/employers.webp" position="68% 36%"
      >
        <a className="button primary" href="#inquiry">
          Share hiring requirements <Arrow />
        </a>
        <a className="button secondary" href="#hiring-models">
          Compare hiring models
        </a>
      </InteriorHero>

      <HiringModelComparison scenarios />

      <section
        className="frame interior-section"
        aria-labelledby="after-sharing-title"
      >
        <div className="interior-section-head">
          <h2 id="after-sharing-title">
            What happens next?
          </h2>
        </div>
        <ol className="interior-steps interior-steps-3">
          {EMPLOYER_NEXT_STEPS.map(({ number, title, description }) => (
            <li key={number} className="interior-step">
              <span className="step-number">{number}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="warm-band" aria-labelledby="employer-industries-title">
        <div className="frame interior-section">
          <div className="interior-section-head">
            <h2 id="employer-industries-title">Hiring in your industry</h2>
            <p>
              See which skills, credentials and working conditions to include in your job description.
            </p>
          </div>
          <ul className="sector-index">
            {INDUSTRY_LINKS.map(({ label, href }) => (
              <li key={label}>
                <Link href={href}>
                  <span>{label}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <EmployerInquiry />

      <section
        className="frame interior-faq"
        aria-labelledby="employer-faq-title"
      >
        <div className="interior-faq-intro">
          <h2 id="employer-faq-title">Employer FAQs</h2>
        </div>
        <div className="faq-list">
          {EMPLOYER_FAQS.map(({ question, answer }) => (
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
    </>
  );
}
