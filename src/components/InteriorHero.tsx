import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

type Props = {
  photo: string;
  photoAlt?: string;
  position: string;
  label: string;
  parent?: 'Services' | 'Industries';
  title?: string;
  lead: string;
  children: ReactNode;
};

export default function InteriorHero({ photo, photoAlt = '', position, label, parent, title, lead, children }: Props) {
  return (
    <section className="services-hero" aria-labelledby="page-heading">
      <div className="services-hero-media">
        <Image src={photo} alt={photoAlt} fill preload unoptimized style={{ objectFit: 'cover', objectPosition: position }} />
      </div>
      <div className="frame services-hero-inner">
        <div className="services-hero-copy">
          <nav className="breadcrumb breadcrumb-light" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            {parent && <>
              <Link href={'/' + parent.toLowerCase()}>{parent}</Link>
              <span aria-hidden="true">/</span>
            </>}
            <span aria-current="page">{label}</span>
          </nav>
          <h1 id="page-heading">{title ?? label}</h1>
          <p className="interior-lead interior-lead-light">{lead}</p>
          <div className="interior-actions">{children}</div>
        </div>
      </div>
    </section>
  );
}
