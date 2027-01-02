import Image from 'next/image';
import Numbers from '@/components/Numbers';
import { SERVICES } from '@/content/services';
import ImmersiveWaysToHire from './ImmersiveWaysToHire';
import ImmersiveIndustries from './ImmersiveIndustries';
import { INDUSTRIES } from '@/content/industries';
import HowHiringWorks from '@/components/HowHiringWorks';
import CandidateOpportunities from '@/components/CandidateOpportunities';
import EmployerInquiry from '@/components/EmployerInquiry';
import WhyCentstone from '@/components/WhyCentstone';
import { clients, whyCentstone } from '@/content/homepage.json';
import styles from '@/app/homepage.module.css';
import ImmersiveHero from './ImmersiveHero';
import engineering from './photos/engineering.webp';
import mentoring from './photos/mentoring.webp';
import handshake from './photos/handshake.webp';
import layout from './immersiveHome.module.css';

const hiringPhotos = {
  'contract-hiring': {
    ...engineering,
    alt: 'Two engineers inspecting a machined assembly together in a workshop',
    objectPosition: '51% 46%',
  },
  'contract-to-direct-hiring': {
    ...mentoring,
    alt: 'An employee and his manager reviewing work together on a laptop',
    objectPosition: '59% 38%',
  },
  'direct-hiring': {
    ...handshake,
    alt: 'A smiling candidate shaking hands with a recruiter after an interview',
    objectPosition: '63% 42%',
  },
};

const clientLogos: Record<string, string> = {
  'State of Delaware': 'state-of-delaware',
  Ucompli: 'ucompli',
  'Career Staff Unlimited': 'careerstaff-unlimited',
  'Quest Global': 'quest-global',
  'State of South Carolina': 'state-of-south-carolina',
};

export default function ImmersiveHome() {
  return (
    <>
      <ImmersiveHero />
      <Numbers />
      <WhyCentstone benefits={whyCentstone} />
      <ImmersiveWaysToHire services={SERVICES.map(({ name, summary, homepageAdvice, href, slug }) =>
        ({ name, summary, homepageAdvice, href, photo: hiringPhotos[slug] }))} />
      <div className={layout.industryBand}>
        <div className="frame">
          <ImmersiveIndustries items={INDUSTRIES.map(({ name, shortName, overview, href, photo }) =>
            ({ name, shortName, overview, href, photo }))} />
        </div>
      </div>
      <HowHiringWorks />
      <CandidateOpportunities />
      <section className={styles.clients} aria-labelledby="clients-title">
        <div className="frame">
          <h2 id="clients-title">Our Clients</h2>
          <ul>
            {clients.map(name => (
              <li key={name}>
                <Image
                  src={`/centstone/clients/${clientLogos[name]}.png`}
                  alt=""
                  width={310}
                  height={163}
                  loading="lazy"
                  fetchPriority="low"
                  unoptimized
                  className={name === 'Quest Global' ? styles.quest : undefined}
                />
                {name}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <EmployerInquiry />
    </>
  );
}
