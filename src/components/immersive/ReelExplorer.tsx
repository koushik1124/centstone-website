'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { INDUSTRIES } from '@/content/industries';
import FilmReel from './FilmReel';
import { useIndustrySelection } from '@/components/IndustryPhoto';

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

export default function IndustriesExplorer() {
  const { photo, selected, selectIndustry, preview } = useIndustrySelection(0, '(width < 60rem)');
  const hoverTimer = useRef<number | undefined>(undefined);
  const activeIndustry = INDUSTRIES[selected];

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
      id="explore-industries"
      className="explorer-section"
      aria-labelledby="explorer-heading"
    >
      <div className="frame explorer-grid">
        <div className="explorer-stage">
          <div className="explorer-photo" ref={photo}>
            <FilmReel selected={selected} select={select} />
          </div>
          <div className="explorer-caption" aria-live="polite">
            <p className="explorer-caption-count">
              0{selected + 1} / 0{INDUSTRIES.length}
            </p>
            <h2 id="explorer-heading">{activeIndustry.name}</h2>
            <p className="explorer-caption-copy">{activeIndustry.overview}</p>
            <div className="explorer-caption-actions">
              <Link href={activeIndustry.href} className="button primary">
                Explore {activeIndustry.shortName} <Arrow />
              </Link>
              <Link href="/employers#inquiry" className="button outline-dark">
                Discuss a role
              </Link>
            </div>
          </div>
        </div>

        <div className="explorer-list-wrap">
          <p className="explorer-list-label">Select an industry</p>
          <ul
            className="explorer-list"
            onPointerLeave={cancelHover}
            aria-label="Industries served"
          >
            {INDUSTRIES.map((industry, index) => {
              const isSelected = index === selected;
              return (
                <li
                  key={industry.slug}
                  className={isSelected ? 'is-selected' : undefined}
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
                    aria-pressed={isSelected}
                    onFocus={() => select(index)}
                    onClick={() => select(index)}
                  >
                    <span className="explorer-item-head">
                      <span className="explorer-item-num">0{index + 1}</span>
                      <span className="explorer-item-name">{industry.name}</span>
                    </span>
                    <span className="explorer-item-desc">
                      {industry.overview}
                    </span>
                  </button>
                  <Link
                    href={industry.href}
                    className="explorer-item-link"
                    aria-label={`Open ${industry.name} page`}
                    onFocus={() => select(index)}
                  >
                    {isSelected && preview}
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
