'use client';

import { useEffect, useRef, useState } from 'react';

// Centstone homepage, https://centstone.com/ → Facts & Figures.
// Published values and labels checked 26 Dec 2026. No connection to portal inventory.
const figures = [
  [200, 'Happy Clients'],
  [350, 'Current Openings'],
  [600, 'Placed'],
  [20, 'Years of Experience'],
] as const;

export default function Numbers() {
  const list = useRef<HTMLUListElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!list.current || motion.matches || !('IntersectionObserver' in window)) return;
    let frame = 0;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      function tick(now: number) {
        const t = Math.min(1, Math.max(0, (now - start) / 1200));
        setProgress(1 - (1 - t) ** 2);
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    });
    function finish() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      setProgress(1);
    }
    observer.observe(list.current);
    motion.addEventListener('change', finish);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', finish);
    };
  }, []);

  return (
    <section className="numbers" aria-labelledby="numbers-title">
      <div className="frame">
        <h2 id="numbers-title">Centstone in numbers</h2>
        <ul ref={list}>
          {figures.map(([value, label]) => (
            <li key={label}>
              <span className="sr-only">{value}+ </span>
              <strong aria-hidden="true">
                <span style={{ minWidth: value.toString().length + 'ch' }}>{Math.floor(value * progress)}</span>+
              </strong>
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
