'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { INDUSTRIES } from '@/content/industries';
import IndustryPhoto, { useIndustrySelection } from '@/components/IndustryPhoto';

const featured = 4;
const initial = 2;

export default function Industries() {
  const [expanded, setExpanded] = useState(false);
  const { photo, selected, selectIndustry, preview } = useIndustrySelection(initial, '(width < 56rem)');
  const hoverTimer = useRef<number | undefined>(undefined);
  const active = selected;

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  function cancelHover() {
    window.clearTimeout(hoverTimer.current);
  }

  function select(index: number) {
    cancelHover();
    selectIndustry(index);
  }

  return (
    <section
      id="industries"
      className="industries"
      data-expanded={expanded}
      aria-labelledby="industries-title"
    >
      <div className="sector-photo" ref={photo}>
        <IndustryPhoto activeIndex={active} initialIndex={initial} />
      </div>
      <div className="sector-copy">
        <h2 id="industries-title">Industries</h2>
        <ul id="sector-list" onPointerLeave={cancelHover}>
          {INDUSTRIES.slice(0, expanded ? INDUSTRIES.length : featured).map(
            (industry, index) => (
              <li
                key={industry.slug}
                onPointerEnter={event => {
                  if (event.pointerType !== 'mouse') return;
                  cancelHover();
                  hoverTimer.current = window.setTimeout(
                    () => selectIndustry(index),
                    90
                  );
                }}
              >
                <button
                  type="button"
                  aria-pressed={index === active}
                  onFocus={() => select(index)}
                  onClick={() => select(index)}
                >
                  <span>{industry.shortName}</span>
                </button>
                {index === active && preview}
                {index === active && (
                  <Link
                    href={industry.href}
                    aria-label={`Explore ${industry.name}`}
                    onFocus={() => select(index)}
                  >
                    →
                  </Link>
                )}
              </li>
            )
          )}
        </ul>
        <div className="sector-footer-actions">
          <button
            className="all-industries"
            type="button"
            aria-controls="sector-list"
            aria-expanded={expanded}
            onClick={event => {
              if (expanded && selected >= featured) select(initial);
              setExpanded(!expanded);
              if (!expanded && event.detail === 0) {
                requestAnimationFrame(() =>
                  document
                    .querySelectorAll<HTMLButtonElement>('#sector-list button')
                    [featured]?.focus()
                );
              }
            }}
          >
            {expanded ? 'Show fewer' : 'All industries'}{' '}
            <span aria-hidden="true">{expanded ? '↑' : '→'}</span>
          </button>
          <Link href="/industries" className="sector-overview-link">
            Industries overview <span aria-hidden="true">→</span>
          </Link>
        </div>
        <noscript>
          <Link href="/industries">View all industries</Link>
        </noscript>
      </div>
    </section>
  );
}
