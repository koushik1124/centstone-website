import type { Metadata } from 'next';
import InteriorHero from '@/components/InteriorHero';
import Industries from '@/components/Industries';
import ResumeHandoffButton from '@/components/ResumeHandoffButton';
import { CONTACT_INFO } from '@/content/site';
import OpenPositions from './OpenPositions';
import snapshot from '@/content/careers.json';

export const metadata: Metadata = {
  title: 'Careers | Centstone Services',
  description:
    'Search selected healthcare positions by role, location and employment type, or share your resume with Centstone.',
};

export default function CareersPage() {
  return (
    <>
      <InteriorHero
        label="Careers"
        title="Find your next role."
        lead="Explore opportunities by role, location and employment type, or share your resume with our recruitment team."
        photo="/centstone/photos/careers-hero.webp"
        photoAlt="A professional carrying a portfolio walks through a sunlit office corridor."
        position="74% 11%"
      >
        <a className="button primary" href="/careers#open-positions">
          Explore Open Positions <span aria-hidden="true">→</span>
        </a>
        <ResumeHandoffButton />
      </InteriorHero>
      <OpenPositions jobs={snapshot.jobs} snapshotDate={snapshot.snapshotDate} />
      <div className="bg-white pt-[clamp(36px,6.25vw,96px)]">
        <Industries />
      </div>
      <section className="frame interior-discovery" aria-labelledby="apply-title">
        <div className="interior-discovery-head">
          <h2 id="apply-title">Found a job you like?</h2>
        </div>
        <div className="interior-discovery-body">
          <p>Ask our recruitment team whether the position is still open, what the schedule looks like and how to apply.</p>
          <a className="service-summary-link" href="#help-title">
            Contact a recruiter <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>
      <section className="teal-band general-resume-band" aria-labelledby="help-title">
        <div className="frame general-resume-grid">
          <div>
            <h2 id="help-title">Questions about a position?</h2>
            <p className="interior-lead interior-lead-light">
              Include the job title and location so we can find the right listing.
            </p>
          </div>
          <div className="recruitment-help">
            <a href={CONTACT_INFO.emailHref}>{CONTACT_INFO.email}</a>
            <a href={CONTACT_INFO.phoneHref}>{CONTACT_INFO.phone}</a>
          </div>
        </div>
      </section>
    </>
  );
}
