import ServiceLayout from '@/components/immersive/ServiceLayout';
import InteriorHero from '@/components/InteriorHero';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SERVICES, getServiceBySlug } from '@/content/services';

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICES.map(service => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) {
    return { title: 'Service not found | Centstone Services' };
  }
  return {
    title: service.metaTitle,
    description: service.metaDescription,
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

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) {
    notFound();
  }

  return (
    <ServiceLayout slug={slug}>
      <InteriorHero
        label={service.name} parent="Services"
        lead={service.introDescription}
        photo={service.photo.src} position={service.photo.objectPosition}
      >
        <Link className="button primary" href="/employers#inquiry">
          Share hiring requirements <Arrow />
        </Link>
        <a className="button secondary" href="#compare-models">
          Other hiring models
        </a>
      </InteriorHero>

      <section
        className="frame interior-discovery"
        aria-labelledby="service-explanation-title"
      >
        <div className="interior-discovery-head">
          <h2 id="service-explanation-title">{service.explanationHeading}</h2>
        </div>
        <div className="interior-discovery-body">
          {service.explanationParagraphs.map(paragraph => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section
        className="warm-band"
        aria-labelledby="when-it-makes-sense-title"
      >
        <div className="frame interior-section service-fit-grid">
          <div>
            <h2 id="when-it-makes-sense-title" className="service-fit-title">
              {service.fitHeading}
            </h2>
            <ul className="editorial-checklist">
              {service.whenItMakesSense.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <aside
            className="illustrative-scenario"
            aria-labelledby="scenario-title"
          >
            <p className="illustrative-label">{service.scenarioLabel}</p>
            <h3 id="scenario-title">{service.illustrativeScenario.title}</h3>
            <p>{service.illustrativeScenario.description}</p>
          </aside>
        </div>
      </section>

      <section
        className="frame interior-section"
        aria-labelledby="service-process-title"
      >
        <div className="interior-section-head">
          <h2 id="service-process-title">{service.processHeading}</h2>
        </div>
        <ol className="interior-steps interior-steps-3">
          {service.process.map(({ number, title, description }) => (
            <li key={number} className="interior-step">
              <span className="step-number">{number}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        className="teal-band interior-section"
        aria-labelledby="prepare-title"
      >
        <div className="frame service-prepare-grid">
          <div className="service-prepare-intro">
            <h2 id="prepare-title">{service.prepareHeading}</h2>
            <p className="interior-lead interior-lead-light">
              {service.prepareLead}
            </p>
          </div>
          <ul className="prepare-list">
            {service.preparation.map((item, idx) => (
              <li key={item}>
                <span className="prepare-num">0{idx + 1}</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="frame interior-faq"
        aria-labelledby="service-faq-title"
      >
        <div className="interior-faq-intro">
          <h2 id="service-faq-title">{service.faqHeading}</h2>
        </div>
        <div className="faq-list">
          {service.faqs.map(({ question, answer }) => (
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
        id="compare-models"
        className="warm-band"
        aria-labelledby="compare-alternatives-title"
      >
        <div className="frame interior-section">
          <h2 id="compare-alternatives-title">Other ways to hire</h2>
          <div className="model-alternatives">
            {SERVICES.filter(option => option.slug !== service.slug).map(option => (
              <Link key={option.slug} href={option.href}>
                <strong>{option.name} <span aria-hidden="true">→</span></strong>
                {option.comparison.bestSuitedFor}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section
        className="frame service-bottom-cta"
        aria-labelledby="service-cta-title"
      >
        <div>
          <h2 id="service-cta-title">{service.ctaHeading}</h2>
          <p>
            {service.ctaLead}
          </p>
        </div>
        <div className="service-bottom-actions">
          <Link href="/employers#inquiry" className="button primary">
            Share hiring requirements <Arrow />
          </Link>
          <Link href="/services#hiring-selector" className="button outline-dark">
            Find your hiring model
          </Link>
        </div>
      </section>
    </ServiceLayout>
  );
}
