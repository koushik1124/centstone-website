import Image from 'next/image';
import type { IndustryRecord } from '@/content/industries';
import { industryEditorial } from '@/content/industryEditorial';
import RevealSection from './RevealSection';
import styles from './editorial.module.css';

type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

function editorialFor(industry: IndustryRecord) {
  if (industry.slug !== 'healthcare') return industryEditorial[industry.slug];

  const dimensions = { width: 1536, height: 1024 };
  return {
    introHeading: industry.introHeading,
    introParagraphs: industry.introParagraphs,
    rolesHeading: industry.rolesHeading,
    approachHeading: industry.considerationsHeading,
    approachLead: industry.considerationsLead,
    teamPhoto: { ...industry.editorialPhotos.expertise, ...dimensions },
    rolesPhoto: { ...industry.editorialPhotos.roles, ...dimensions },
  };
}

function Photograph({ photo }: { photo: Photo }) {
  return (
    <Image
      className={styles.photo}
      src={photo.src}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      sizes="(max-width: 767px) 91vw, (max-width: 1860px) 44vw, 820px"
      loading="lazy"
    />
  );
}

export default function IndustryEditorial({ industry }: { industry: IndustryRecord }) {
  const editorial = editorialFor(industry);

  return (
    <>
      <RevealSection labelledBy="industry-intro-title">
        <div className={`frame interior-section ${styles.split}`}>
          <div className="interior-discovery-head">
            <h2 id="industry-intro-title">{editorial.introHeading}</h2>
            <div className={`interior-discovery-body ${styles.copy}`}>
              {editorial.introParagraphs.map(text => <p key={text}>{text}</p>)}
            </div>
          </div>
          <Photograph photo={editorial.teamPhoto} />
        </div>
      </RevealSection>

      <RevealSection labelledBy="role-categories-title" className="warm-band">
        <div className={`frame interior-section ${styles.split} ${styles.roles}`}>
          <Photograph photo={editorial.rolesPhoto} />
          <div>
            <h2 className="service-fit-title" id="role-categories-title">
              {editorial.rolesHeading}
            </h2>
            <ul className="editorial-checklist">
              {industry.roleCategories.map(role => <li key={role}>{role}</li>)}
            </ul>
          </div>
        </div>
      </RevealSection>

      <RevealSection labelledBy="considerations-title" className={`frame interior-section ${styles.approach}`}>
        <h2 className="service-fit-title" id="considerations-title">
          {editorial.approachHeading}
        </h2>
        <p className="industry-note">{editorial.approachLead}</p>
        <ul className="editorial-checklist">
          {industry.considerations.map(item => <li key={item}>{item}</li>)}
        </ul>
      </RevealSection>
    </>
  );
}
