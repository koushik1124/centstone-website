import Image from 'next/image';
import Numbers from '@/components/Numbers';
import Hero from '@/components/Hero';
import WaysToHire from '@/components/WaysToHire';
import Industries from '@/components/Industries';
import HowHiringWorks from '@/components/HowHiringWorks';
import CandidateOpportunities from '@/components/CandidateOpportunities';
import EmployerInquiry from '@/components/EmployerInquiry';
import WhyCentstone from '@/components/WhyCentstone';
import { clients, whyCentstone } from '@/content/homepage.json';
import styles from './homepage.module.css';

const clientLogos: Record<string, string> = {
  'State of Delaware': 'state-of-delaware',
  Ucompli: 'ucompli',
  'Career Staff Unlimited': 'careerstaff-unlimited',
  'Quest Global': 'quest-global',
  'State of South Carolina': 'state-of-south-carolina',
};

export default function Home() {
  return (
    <>
      <Hero />
      <Numbers />
      <WhyCentstone benefits={whyCentstone} />
      <WaysToHire />
      <Industries />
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
