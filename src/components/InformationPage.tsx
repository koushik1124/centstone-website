import type { ReactNode } from 'react';
import Link from 'next/link';
import styles from './InformationPage.module.css';

type Props = {
  title: string;
  introduction: string;
  note?: string;
  sections: { heading: string; content: ReactNode }[];
};

export default function InformationPage({ title, introduction, note, sections }: Props) {
  return (
    <article className={`frame ${styles.page}`}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>
      <h1>{title}</h1>
      <p className={styles.intro}>{introduction}</p>
      {note && <p className={styles.note}>{note}</p>}
      {sections.map(({ heading, content }, index) => (
        <section key={heading}>
          <h2><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{heading}</h2>
          {content}
        </section>
      ))}
    </article>
  );
}
