import { links } from '@/content/navigation';
import InteriorHero from '@/components/InteriorHero';
import IndustryEditorial from './IndustryEditorial';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  INDUSTRIES,
  getIndustryBySlug,
  getOtherIndustries,
} from '@/content/industries';
import { getServiceBySlug } from '@/content/services';

export const dynamicParams = false;

export function generateStaticParams() {
  return INDUSTRIES.map(industry => ({ slug: industry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const industry = getIndustryBySlug(slug);
  if (!industry) {
    return { title: 'Industry not found | Centstone Services' };
  }
  return {
    title: industry.metaTitle,
    description: industry.metaDescription,
  };
}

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

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = getIndustryBySlug(slug);
  if (!industry) {
    notFound();
  }

  const otherIndustries = getOtherIndustries(industry.slug);

  return (
    <div className="detail-page detail-industry">
      <InteriorHero
        label={industry.name} parent="Industries"
        lead={industry.overview}
        photo={industry.photo.src} position={industry.photo.crop}
      >
        <Link className="button primary" href="/employers#inquiry">
          Discuss your hiring needs <Arrow />
        </Link>
        <Link className="button secondary" href={links.Careers}>
          View Open Positions <span aria-hidden="true">→</span>
        </Link>
      </InteriorHero>

      <IndustryEditorial industry={industry} />

      <section
        className="teal-band interior-section"
        aria-labelledby="industry-models-title"
      >
        <div className="frame">
          <div className="industry-models-head">
            <h2 id="industry-models-title">{industry.modelsHeading}</h2>
            <p className="interior-lead interior-lead-light">
              {industry.modelsLead}
            </p>
          </div>
          <div className="industry-models-grid">
            {industry.hiringModels.map((fit, idx) => {
              const service = getServiceBySlug(fit.slug);
              if (!service) return null;
              return (
                <article key={fit.slug} className="industry-model-item">
                  <span className="prepare-num">0{idx + 1}</span>
                  <h3>{service.name}</h3>
                  <p>{fit.context}</p>
                  <Link href={service.href} className="industry-model-link">
                    View {service.shortName} details <Arrow />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        className="frame dual-cta-band"
        aria-labelledby="industry-cta-title"
      >
        <div>
          <h2 id="industry-cta-title">{industry.ctaHeading}</h2>
          <p>
            {industry.ctaLead}
          </p>
        </div>
        <div className="dual-cta-actions">
          <Link href="/employers#inquiry" className="button primary">
            Discuss your hiring needs <Arrow />
          </Link>
          <Link href={links.Careers} className="button outline-dark">
            View Open Positions <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section
        className="frame interior-faq"
        aria-labelledby="industry-faq-title"
      >
        <div className="interior-faq-intro">
          <h2 id="industry-faq-title">{industry.faqHeading}</h2>
        </div>
        <div className="faq-list">
          {industry.faqs.map(({ question, answer }) => (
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

      <section
        className="warm-band"
        aria-labelledby="other-industries-title"
      >
        <div className="frame interior-section">
          <div className="other-industries-head">
            <h2 id="other-industries-title">Explore other industries</h2>
            <Link href="/industries" className="other-industries-all">
              All industries <Arrow />
            </Link>
          </div>
          <ul className="sector-index">
            {otherIndustries.map(other => (
              <li key={other.slug}>
                <Link href={other.href}>
                  <span>{other.name}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
