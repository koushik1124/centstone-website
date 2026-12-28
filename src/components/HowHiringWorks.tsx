'use client';

import { useEffect, useRef } from 'react';
import { HIRING_STEPS } from '@/content/site';

export default function HowHiringWorks() {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;

    const rect = list.getBoundingClientRect();
    // Leave content visible immediately if already in or above the viewport.
    if (rect.top < window.innerHeight * 0.96) return;

    list.dataset.reveal = 'pending';

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          list.dataset.reveal = 'visible';
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(list);

    function handleMotionChange() {
      if (motion.matches) {
        list!.dataset.reveal = 'visible';
        observer.disconnect();
      }
    }

    motion.addEventListener('change', handleMotionChange);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <section
      id="process"
      className="frame process"
      aria-labelledby="process-title"
    >
      <h2 id="process-title">How hiring works</h2>
      <ol ref={listRef} className="steps">
        {HIRING_STEPS.map(({ number, title, description }, index) => (
          <li
            key={number}
            className="step"
            style={{ '--step-index': index } as React.CSSProperties}
          >
            <div className="step-head">
              <span className="step-number">{number}</span>
              {index < HIRING_STEPS.length - 1 && (
                <span className="step-connector" aria-hidden="true" />
              )}
            </div>
            <div className="step-body">
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
