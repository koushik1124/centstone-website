import { links } from '@/content/navigation';
import InteriorHero from '@/components/InteriorHero';
import type { Metadata } from 'next';
import Link from 'next/link';
import ResumeHandoffButton from '@/components/ResumeHandoffButton';
import { JOB_SEEKER_FAQS, JOB_SEEKER_STEPS } from '@/content/pages';
import { CONTACT_INFO, INDUSTRY_LINKS } from '@/content/site';

export const metadata: Metadata = {
  title: 'Job Seekers | Centstone Services',
  description:
    'Explore selected openings, connect with a recruiter and share your resume.',
};

export default function JobSeekersPage() {
  return (
    <>
      <InteriorHero
        label="Job Seekers"
        title="Find work that fits your life."
        lead="Explore roles by location and employment type, or tell a recruiter what you’re looking for."
        photo="/centstone/photos/executive-staffing.webp" position="57% 24%"
      >
        <Link className="button primary" href={links.Careers}>
          View Open Positions <span aria-hidden="true">→</span>
        </Link>
        <ResumeHandoffButton label="Submit Resume" variant="secondary" />
      </InteriorHero>

      <section
        className="warm-band"
        aria-labelledby="seeker-industries-title"
      >
        <div className="frame interior-section">
          <div className="interior-section-head">
            <h2 id="seeker-industries-title">
              Explore your field
            </h2>
            <p>
              See what employers look for and which experience to highlight on your resume.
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

      <section
        className="frame interior-section"
        aria-labelledby="how-to-apply-title"
      >
        <div className="interior-section-head">
          <h2 id="how-to-apply-title">How to get started</h2>

        </div>
        <ol className="interior-steps interior-steps-4">
          {JOB_SEEKER_STEPS.map(({ number, title, description }) => (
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

      <section
        className="teal-band general-resume-band"
        aria-labelledby="general-resume-title"
      >
        <div className="frame general-resume-grid">
          <div>
            <h2 id="general-resume-title">Don’t see a match?</h2>
            <p className="interior-lead interior-lead-light">
              Share your resume with our recruitment team for consideration when suitable opportunities become available.
            </p>
          </div>
          <div className="general-resume-action">
            <ResumeHandoffButton label="Submit Resume" variant="secondary" />
          </div>
        </div>
      </section>

      <section
        className="frame interior-faq"
        aria-labelledby="seeker-faq-title"
      >
        <div className="interior-faq-intro">
          <h2 id="seeker-faq-title">Candidate FAQs</h2>
          <p>
            Have a question about a job? Email{' '}
            <a href={CONTACT_INFO.emailHref}>{CONTACT_INFO.email}</a> or call{' '}
            <a href={CONTACT_INFO.phoneHref}>{CONTACT_INFO.phone}</a>.
          </p>
        </div>
        <div className="faq-list">
          {JOB_SEEKER_FAQS.map(({ question, answer }) => (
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
