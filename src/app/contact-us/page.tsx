import { links } from '@/content/navigation';
import InteriorHero from '@/components/InteriorHero';
import type { Metadata } from 'next';
import Link from 'next/link';
import EmployerInquiry from '@/components/EmployerInquiry';
import OfficeDirectory from '@/components/OfficeDirectory';
import ResumeHandoffButton from '@/components/ResumeHandoffButton';
import { CONTACT_INFO } from '@/content/site';

export const metadata: Metadata = {
  title: 'Contact Us | Centstone Services',
  description:
    'Contact Centstone by phone or email and find the address of your nearest office.',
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

export default function ContactUsPage() {
  return (
    <>
      <InteriorHero
        label="Contact us"
        title="Let’s start a conversation."
        lead="Reach our recruiters about a position you need to fill or a job you’re interested in."
        photo="/centstone/photos/finance.webp" position="56% 32%"
      >
        <a className="button primary" href="#inquiry">
          Share hiring requirements <Arrow />
        </a>
        <a className="button secondary" href="#offices">
          Office locations
        </a>
      </InteriorHero>

      <section className="warm-band" aria-labelledby="contact-paths-title">
        <div className="frame interior-section">
          <div className="interior-section-head">
            <h2 id="contact-paths-title">How can we help?</h2>
          </div>

          <div className="contact-paths-grid">
            <article className="contact-path-item">
              <span className="step-number">01</span>
              <h3>I need to hire</h3>
              <p>
                Tell us the job title, location and skills you need. For a direct response, call or email our team.
              </p>
              <div className="contact-path-actions">
                <a href="#inquiry" className="service-summary-link">
                  Describe your hiring needs <Arrow />
                </a>
              </div>
            </article>

            <article className="contact-path-item">
              <span className="step-number">02</span>
              <h3>I’m looking for work</h3>
              <p>
                Get help with your application or browse jobs in your field.
              </p>
              <div className="contact-path-actions">
                <Link href="/job-seekers" className="contact-text-link">
                  Job Seekers guide →
                </Link>
                <Link href={links.Careers} className="contact-text-link">
                  View Open Positions <span aria-hidden="true">→</span>
                </Link>
                <ResumeHandoffButton
                  label="Submit Resume"
                  variant="outline-dark"
                  className="contact-resume-btn"
                />
              </div>
            </article>

            <article className="contact-path-item">
              <span className="step-number">03</span>
              <h3>Other questions</h3>
              <p>
                Email or call us for help reaching the right office.
              </p>
              <div className="contact-path-direct">
                <a href={CONTACT_INFO.emailHref}>{CONTACT_INFO.email}</a>
                <a href={CONTACT_INFO.phoneHref}>{CONTACT_INFO.phone}</a>
              </div>
            </article>
          </div>
        </div>
      </section>

      <EmployerInquiry />

      <OfficeDirectory />
    </>
  );
}
