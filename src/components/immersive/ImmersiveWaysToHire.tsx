'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { SERVICES } from '@/content/services';
import { IMMERSIVE_TRANSITION_EVENT } from './ImmersiveHero';
import styles from './immersiveWaysToHire.module.css';

type Service = Pick<typeof SERVICES[number], 'name' | 'summary' | 'homepageAdvice' | 'href' | 'photo'>;

function Arrow() {
  return (
    <svg width="28" height="20" viewBox="0 0 28 20" fill="none" aria-hidden="true">
      <path d="M1 10h25m-9-9 9 9-9 9" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export default function ImmersiveWaysToHire({ services }: { services: Service[] }) {
  const row = useRef<HTMLDivElement>(null);
  const frozen = useRef(false);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const group = row.current!;
    const mobile = matchMedia('(width < 768px)');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const entrance: Animation[] = [];
    const saved = new Map<HTMLElement | SVGElement, string>();

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (motion.matches || frozen.current || !group.animate) return;
      Array.from(group.children).forEach((slot, index) => {
        entrance.push(slot.animate([
          { opacity: .25, transform: 'translateY(18px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 480, delay: index * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
      });
    }, { threshold: .08 });
    observer.observe(group);

    // Louver copies have transitions disabled. Bake the current interpolated
    // values into the copied markup, including partially expanded panels.
    function navigation(event: Event) {
      frozen.current = (event as CustomEvent<{ active: boolean }>).detail.active;
      if (frozen.current) {
        // Read everything before writing. commitStyles() can resolve a CSS
        // transition to its destination instead of the currently painted frame.
        const animations = group.getAnimations({ subtree: true });
        const snapshot = animations.flatMap(animation => {
          const target = (animation.effect as KeyframeEffect).target;
          if (!(target instanceof HTMLElement || target instanceof SVGElement)) return [];
          if (!saved.has(target)) saved.set(target, target.style.cssText);
          const computed = getComputedStyle(target);
          const properties = animation instanceof CSSTransition
            ? [animation.transitionProperty] : ['opacity', 'transform'];
          return properties.map(key => ({ target, key, value: computed.getPropertyValue(key) }));
        });
        for (const { target, key, value } of snapshot) {
          target.style.transition = 'none';
          target.style.setProperty(key, value);
        }
        animations.forEach(animation => animation.cancel());
      } else {
        for (const [element, css] of saved) element.style.cssText = css;
        saved.clear();
      }
    }

    function reset() {
      entrance.forEach(animation => animation.cancel());
      setActive(null);
    }
    window.addEventListener(IMMERSIVE_TRANSITION_EVENT, navigation);
    mobile.addEventListener('change', reset);
    motion.addEventListener('change', reset);
    return () => {
      observer.disconnect();
      entrance.forEach(animation => animation.cancel());
      window.removeEventListener(IMMERSIVE_TRANSITION_EVENT, navigation);
      mobile.removeEventListener('change', reset);
      motion.removeEventListener('change', reset);
    };
  }, []);

  return (
    <section id="services" className={`frame hiring ${styles.section}`} aria-labelledby="hiring-title">
      <div className={styles.heading}>
        <h2 id="hiring-title">Ways to hire</h2>
        <p>How long do you need help? Start there, then decide whether you want to hire permanently.</p>
      </div>
      <div ref={row} className={styles.row} data-expanded={active !== null}
        onPointerLeave={event => {
          if (!frozen.current && event.pointerType === 'mouse' && !row.current?.querySelector(':focus-visible')
              && matchMedia('(min-width: 768px)').matches) setActive(null);
        }}
        onBlur={event => {
          if (!frozen.current && !event.currentTarget.contains(event.relatedTarget)
              && matchMedia('(min-width: 768px)').matches) setActive(null);
        }}>
        {services.map(({ name, summary, homepageAdvice, href, photo }, i) => {
          const open = active === i;
          const id = 'way-' + i;
          const title = name.replace('Contract to Direct', 'Contract-to-Direct');
          const [focus] = photo.objectPosition.split(' ');
          return (
            <article key={href} className={styles.slot} data-open={open}
              onPointerMove={event => {
                if (!frozen.current && !open && event.pointerType === 'mouse' &&
                    matchMedia('(min-width: 768px)').matches) setActive(i);
              }}
              onFocus={event => {
                if (!frozen.current && event.target.matches(':focus-visible') &&
                    matchMedia('(min-width: 768px)').matches) setActive(i);
              }}>
              <div className={styles.panel}>
                <Image className={styles.photo} src={photo.src} alt={photo.alt}
                  width={photo.width} height={photo.height} unoptimized loading="lazy"
                  style={{ objectPosition: photo.objectPosition, left: focus, translate: `-${focus} 0` }} />
                <div className={styles.dim} />
                <span className={styles.number} aria-hidden="true">0{i + 1}</span>
                <h3>
                  <span className={styles.title}>{title}</span>
                  <button type="button" className={styles.toggle} aria-expanded={open}
                    aria-controls={id} onClick={() => { if (!frozen.current) setActive(open ? null : i); }}>
                    {title}<span aria-hidden="true">{open ? '−' : '+'}</span>
                  </button>
                </h3>
                <div id={id} className={styles.reveal}>
                  <div className={styles.description}>
                    <p><span className="sr-only">{summary}. </span>{homepageAdvice}</p>
                  </div>
                </div>
                <div className={styles.actions}>
                  <Link href={href} aria-label={`Explore ${title}`} className={styles.explore}>
                    <span>Explore</span><Arrow />
                  </Link>
                  <Link className={styles.discuss} href="/employers#inquiry">Discuss hiring needs</Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
