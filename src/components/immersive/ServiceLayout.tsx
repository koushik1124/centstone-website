'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from './service.module.css';

export default function ServiceLayout({ slug, children }: { slug: string; children: ReactNode }) {
  const page = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = page.current?.querySelector('.editorial-checklist');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (!list || reduced.matches || !window.IntersectionObserver || !Element.prototype.animate) return;

    const entrances: Animation[] = [];
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      Array.from(list.children).forEach((row, index) => {
        entrances.push(row.animate([
          { opacity: .35, transform: 'translateX(-10px)' },
          { opacity: 1, transform: 'none' },
        ], { duration: 420, delay: index * 65, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)' }));
      });
    });
    observer.observe(list);
    function stop() {
      observer.disconnect();
      entrances.forEach(animation => animation.cancel());
    }
    reduced.addEventListener('change', stop);
    return () => {
      reduced.removeEventListener('change', stop);
      stop();
    };
  }, [slug]);

  return <div ref={page} className={styles.page} data-service={slug}>
    <div className="detail-page detail-service">{children}</div>
  </div>;
}
