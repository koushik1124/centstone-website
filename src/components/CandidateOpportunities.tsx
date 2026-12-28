import Link from 'next/link';
import { links } from '@/content/navigation';
import Image from 'next/image';
import ResumeHandoffButton from '@/components/ResumeHandoffButton';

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

export default function CandidateOpportunities() {
  return (
    <section
      id="opportunities"
      className="opportunities"
      aria-labelledby="opportunities-title"
    >
      <div className="opportunities-media" aria-hidden="true">
        <Image
          src="/centstone/photos/technology.webp"
          alt=""
          width={1672}
          height={941}
          loading="lazy"
          unoptimized
          className="opportunities-img"
        />
      </div>

      <div className="frame opportunities-inner">
        <div className="opportunities-content">
          <h2 id="opportunities-title">Looking for work?</h2>
          <div className="opportunities-actions">
            <Link className="button primary" href={links.Careers}>
              Browse jobs <Arrow />
            </Link>
            <ResumeHandoffButton label="Submit Resume" variant="secondary" />
          </div>
          <noscript>
            <p className="opportunities-noscript">
              Enable JavaScript to open the resume form, or visit{' '}
              <Link href={links.Careers}>Careers</Link> to find job listings.
            </p>
          </noscript>
        </div>
      </div>
    </section>
  );
}
