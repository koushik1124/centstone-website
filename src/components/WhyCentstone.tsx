'use client';

import Image from 'next/image';
import { useState } from 'react';
import styles from '@/app/homepage.module.css';

const audiences = {
  employers: {
    heading: 'For Employers',
    question: 'Looking for your next opportunity?',
    action: 'See why job seekers choose us',
    photo: 'why-employers',
    alt: 'Three hiring managers discussing their recruitment needs.',
    icons: [
      'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21a7 7 0 0 1 11-6M15 18l2 2 5-6',
      'M21 6a9 3 0 1 1-18 0 9 3 0 1 1 18 0ZM3 6v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
      'M14 21H4V3h11l4 4v4M8 8h5M8 12h3M20 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm-1 3 3 3',
      'M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6',
      'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 14l4-4M9 2h6M12 2v4M18 8l2-2',
      'M12 4H3v14h18v-7M8 22h8M12 18v4M18 1q0 5-5 5 5 0 5 5 0-5 5-5-5 0-5-5ZM7 10h3M7 14h7',
    ],
  },
  jobSeekers: {
    heading: 'For Job Seekers',
    question: 'Building your team?',
    action: 'See why employers choose us',
    photo: 'why-job-seekers',
    alt: 'A job seeker speaking with a recruiter across a desk.',
    icons: [
      'M2 7h20v14H2ZM8 7V3h8v4M8 14l3 3 5-6',
      'M3 21 20 4M8 4h12v12M4 4v6M1 7h6',
      'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9M12 6v2m0 8v2',
      'M12 21 4 13C-2 6 7 0 12 6c5-6 14 0 8 7ZM12 9v6m-3-3h6',
      'M2 8h20v4H2ZM4 12v9h16v-9M12 8v13M12 8C0 8 7-4 12 8c12 0 5-12 0 0Z',
      'M3 11 12 3l9 8M5 10v11h14V10M10 21v-7h4v7',
    ],
  },
};

type Audience = keyof typeof audiences;
const groups: Audience[] = ['employers', 'jobSeekers'];

export default function WhyCentstone({ benefits }: { benefits: Record<Audience, string[]> }) {
  const [active, setActive] = useState<Audience>('employers');

  return (
    <section className={`frame ${styles.why}`} aria-labelledby="why-title">
      <div>
        <h2 id="why-title">Why Centstone</h2>
        <div className={styles.stack} id="benefits" aria-live="polite" aria-atomic="true">
          {groups.map(group => (
            <div key={group} aria-hidden={active !== group}>
              <h3>{audiences[group].heading}</h3>
              <ul>
                {benefits[group].map((benefit, index) => (
                  <li key={benefit}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d={audiences[group].icons[index]} />
                    </svg>
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <button type="button" className={styles.stack} aria-controls="benefits"
          onClick={() => setActive(current => current === 'employers' ? 'jobSeekers' : 'employers')}>
          {groups.map(group => (
            <span key={group} aria-hidden={active !== group}>
              {audiences[group].question}
              <strong>{audiences[group].action} <span aria-hidden="true">→</span></strong>
            </span>
          ))}
        </button>
      </div>
      <div className={styles.photos}>
        {groups.map(group => (
          <Image key={group} src={`/centstone/photos/${audiences[group].photo}.webp`}
            width={1254} height={1254} loading="lazy" unoptimized
            alt={audiences[group].alt} aria-hidden={active !== group} />
        ))}
      </div>
    </section>
  );
}
