'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { SERVICES } from '@/content/services';

export default function HiringModelComparison({ scenarios = false }: { scenarios?: boolean }) {
  const [active, setActive] = useState(0);
  const model = SERVICES[active];
  return (
    <section id="hiring-models" className="warm-band" aria-labelledby="models-title">
      <div className="frame interior-section model-explorer">
        <div>
          <h2 id="models-title">
            {scenarios ? 'What kind of hire do you need?' : 'Explore our hiring models'}
          </h2>
          <div className="model-choices" role="group" aria-labelledby="models-title">
            {SERVICES.map((service, index) => (
              <button key={service.slug} type="button" aria-pressed={index === active}
                aria-controls="model-answer" onClick={() => setActive(index)}>
                <span aria-hidden="true">0{index + 1}</span>
                {scenarios ? service.need : service.name}
              </button>
            ))}
          </div>
        </div>
        <div className="model-result">
          <div className="model-images">
            {SERVICES.map((service, index) => (
              <Image key={service.slug} alt="" fill unoptimized src={service.photo.src}
                data-active={active === index} style={{ objectPosition: service.photo.objectPosition }} />
            ))}
          </div>
          <div id="model-answer" aria-live="polite" aria-atomic="true">
            <div key={model.slug}>
              <h3>{scenarios && <span className="sr-only">Recommended model — </span>}{model.name}</h3>
              <p>{model.introDescription}</p>
              <p><b>Duration</b> {model.comparison.duration}</p>
              <p><b>Example</b> {model.comparison.scenario}</p>
              <Link className="service-summary-link" href={model.href}>
                View {model.shortName} details <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
