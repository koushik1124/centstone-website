'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { INDUSTRIES } from '@/content/industries';
import { IMMERSIVE_TRANSITION_EVENT } from './ImmersiveHero';
import styles from './immersiveIndustries.module.css';

type Industry = Pick<typeof INDUSTRIES[number], 'name' | 'shortName' | 'overview' | 'href' | 'photo'>;
const featured = 4;
const initial = 2;

export default function ImmersiveIndustries({ items }: { items: Industry[] }) {
  const [expanded, setExpanded] = useState(false);
  const [scene, setScene] = useState({ active: initial, previous: initial, direction: 1 });
  const { active, previous, direction } = scene;
  const section = useRef<HTMLElement>(null);
  const intent = useRef(0);
  const requested = useRef(initial);
  const version = useRef(0);
  const frozen = useRef(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const wrap = (index: number) => (index + items.length) % items.length;
  const trio = (index: number) => [wrap(index - 1), index, wrap(index + 1)];
  const visible = trio(active);
  const selected = items[active];

  useEffect(() => {
    if (previous === active) return;
    const timer = window.setTimeout(() => {
      setScene(current => ({ ...current, previous: current.active }));
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 620);
    return () => clearTimeout(timer);
  }, [active, previous]);

  useEffect(() => {
    const node = section.current!;
    const saved = new Map<HTMLElement, string>();
    const sequence = version;
    function navigation(event: Event) {
      frozen.current = (event as CustomEvent<{ active: boolean }>).detail.active;
      if (!frozen.current) {
        for (const [target, css] of saved) target.style.cssText = css;
        saved.clear();
        return;
      }
      clearTimeout(intent.current);
      sequence.current++;
      requested.current = Number(node.dataset.active);
      // The louver snapshot disables transitions, so copy the painted pose.
      const poses = new Map<HTMLElement, [string, string]>();
      for (const animation of node.getAnimations({ subtree: true })) {
        const target = (animation.effect as KeyframeEffect).target;
        if (!(target instanceof HTMLElement) || poses.has(target)) continue;
        const css = getComputedStyle(target);
        poses.set(target, [css.transform, css.opacity]);
      }
      for (const [target, [transform, opacity]] of poses) {
        saved.set(target, target.style.cssText);
        Object.assign(target.style, { transition: 'none', transform, opacity });
      }
    }
    window.addEventListener(IMMERSIVE_TRANSITION_EVENT, navigation);
    return () => {
      clearTimeout(intent.current);
      sequence.current++;
      window.removeEventListener(IMMERSIVE_TRANSITION_EVENT, navigation);
    };
  }, []);

  async function select(index: number) {
    clearTimeout(intent.current);
    if (frozen.current) return;
    const next = wrap(index);
    requested.current = next;
    const token = ++version.current;
    if (next === active) return;
    // Keep the old trio visible while decoding. A newer request always wins.
    const decoded = await Promise.allSettled(trio(next).map(i => {
      const image = new window.Image();
      image.src = items[i].photo.src;
      return image.decode();
    }));
    if (token !== version.current || frozen.current) return;
    if (decoded[1].status === 'rejected') {
      requested.current = active;
      return;
    }
    setScene({ active: next, previous: active, direction: wrap(next - active) <= items.length / 2 ? 1 : -1 });
  }

  function step(delta: number) {
    void select(requested.current + delta);
  }

  return (
    <section ref={section} id="industries" className={`industries ${styles.section}`}
      aria-labelledby="industries-title" data-active={active}>
      <div className={styles.gallery} role="group" aria-label="Industry photographs">
        <div className={styles.stage}
          onTouchStart={event => {
            const touch = event.touches[0];
            swipe.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
          }}
          onTouchCancel={() => { swipe.current = null; }}
          onTouchEnd={event => {
            const start = swipe.current;
            swipe.current = null;
            if (!start) return;
            const touch = event.changedTouches[0];
            const dx = touch.clientX - start.x;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(touch.clientY - start.y) * 1.4) {
              step(dx < 0 ? 1 : -1);
            }
          }}>
          {Array.from(new Set([...visible, ...trio(previous)])).map(index => {
            const item = items[index];
            const offset = visible.indexOf(index) - 1;
            const exiting = offset === -2;
            const side = exiting ? -direction : offset || direction;
            return (
              <div key={item.href} className={styles.slide} data-side={side}
                data-center={offset === 0} data-exit={exiting} aria-hidden={offset !== 0}>
                <Image src={item.photo.src} alt={item.photo.alt} width={item.photo.width}
                  height={item.photo.height} unoptimized loading="lazy" style={{ objectPosition: item.photo.crop }} />
                <div className={styles.shade} />
              </div>
            );
          })}
          {[-1, 1].map(delta => (
            <button key={delta} type="button" className={styles.preview}
              aria-label={`Show ${items[wrap(active + delta)].name}`} onClick={() => step(delta)} />
          ))}
        </div>
        <div className={styles.caption}>
          <Link href={selected.href} aria-label={`Explore ${selected.name}`}>
            Explore {selected.shortName} <span aria-hidden="true">→</span>
          </Link>
          <div className={styles.controls}>
            <button type="button" aria-label="Previous industry" onClick={() => step(-1)}>←</button>
            <button type="button" aria-label="Next industry" onClick={() => step(1)}>→</button>
          </div>
        </div>
        <p className={styles.overview} aria-live="polite" aria-atomic="true">
          <span className="sr-only">{selected.name}. </span>{selected.overview}
        </p>
      </div>
      <div className="sector-copy">
        <h2 id="industries-title">Industries</h2>
        <ul id="sector-list" onPointerLeave={() => clearTimeout(intent.current)}>
          {items.slice(0, expanded ? items.length : featured).map((item, index) => (
            <li key={item.href}>
              <Link className={styles.choice} href={item.href} data-selected={index === active}
                onFocus={event => { if (event.currentTarget.matches(':focus-visible')) void select(index); }}
                onPointerEnter={event => {
                  if (event.pointerType !== 'mouse') return;
                  clearTimeout(intent.current);
                  intent.current = window.setTimeout(() => void select(index), 110);
                }}>
                <span>{item.shortName}</span><i aria-hidden="true">→</i>
              </Link>
            </li>
          ))}
        </ul>
        <div className="sector-footer-actions">
          <button className="all-industries" type="button" aria-expanded={expanded} aria-controls="sector-list"
            onClick={event => {
              if (expanded && requested.current >= featured) void select(initial);
              setExpanded(!expanded);
              if (!expanded && event.detail === 0) {
                requestAnimationFrame(() => section.current?.querySelectorAll<HTMLAnchorElement>('li a')[featured]?.focus());
              }
            }}>
            {expanded ? 'Show fewer' : 'All industries'}
          </button>
          <Link className="sector-overview-link" href="/industries">
            Industries overview <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
