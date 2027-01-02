'use client';

import Image from 'next/image';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { INDUSTRIES } from '@/content/industries';
import { IMMERSIVE_TRANSITION_EVENT } from './ImmersiveHero';
import styles from './filmReel.module.css';

const count = INDUSTRIES.length;
const angle = 360 / count;
const wrap = (n: number) => ((n % count) + count) % count;

function nearest(position: number, index: number) {
  return index + count * Math.round((position - index) / count);
}

export default function FilmReel({ selected, select }: {
  selected: number;
  select: (index: number) => void;
}) {
  const rotor = useRef<HTMLDivElement>(null);
  const [center, setCenter] = useState(selected);
  const position = useRef(selected);
  const frame = useRef(0);
  const frozen = useRef(false);
  const drag = useRef<{ id: number; x: number; start: number; pitch: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  // Track a continuous angle across the 9-to-1 seam. React only changes
  // the mounted photographs when a frame crosses the midpoint.
  const paint = useCallback((value: number) => {
    const old = Math.round(position.current);
    position.current = value;
    if (rotor.current) rotor.current.style.transform =
      `translateZ(calc(-1 * var(--radius))) rotateY(${-value * angle}deg)`;
    if (old !== Math.round(value)) setCenter(wrap(Math.round(value)));
  }, []);

  const settle = useCallback((index: number) => {
    cancelAnimationFrame(frame.current);
    if (frozen.current) return;
    const start = position.current;
    const target = nearest(start, index);
    // Warm only the frames about to enter along the shorter arc.
    const step = Math.sign(target - start);
    for (let i = Math.round(start); i !== target; i += step) {
      const image = new window.Image();
      image.src = INDUSTRIES[wrap(i + 2 * step)].photo.src;
    }
    if (target === start || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      paint(target);
      return;
    }
    const duration = 480 + 72 * Math.abs(target - start);
    const began = performance.now();
    function tick(now: number) {
      const t = Math.max(0, Math.min(1, (now - began) / duration));
      paint(start + (target - start) * t * t * (3 - 2 * t));
      if (t < 1) frame.current = requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
  }, [paint]);

  useLayoutEffect(() => {
    function navigation(event: Event) {
      frozen.current = (event as CustomEvent<{ active: boolean }>).detail.active;
      drag.current = null;
      cancelAnimationFrame(frame.current);
      if (!frozen.current) settle(selected);
    }
    if (!drag.current) settle(selected);
    window.addEventListener(IMMERSIVE_TRANSITION_EVENT, navigation);
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener(IMMERSIVE_TRANSITION_EVENT, navigation);
    };
  }, [selected, settle]);

  function choose(index: number) {
    if (frozen.current) return;
    if (index === selected) settle(index);
    else select(index);
  }

  return (
    <div className={styles.reel} role="group" aria-label="Industry film reel"
      onPointerDown={event => {
        if (frozen.current || !event.isPrimary || event.button !== 0) return;
        suppressClick.current = false;
        drag.current = { id: event.pointerId, x: event.clientX, start: position.current,
          pitch: event.currentTarget.clientWidth * .55, moved: false };
      }}
      onPointerMove={event => {
        const current = drag.current;
        if (!current || current.id !== event.pointerId) return;
        const dx = current.x - event.clientX;
        if (!current.moved) {
          if (Math.abs(dx) < 7) return;
          current.moved = true;
          current.start = position.current;
          event.currentTarget.setPointerCapture(event.pointerId);
          cancelAnimationFrame(frame.current);
        }
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) paint(current.start + dx / current.pitch);
      }}
      onPointerUp={event => {
        const current = drag.current;
        if (!current || current.id !== event.pointerId) return;
        drag.current = null;
        if (!current.moved) return;
        suppressClick.current = true;
        const distance = (current.x - event.clientX) / current.pitch;
        const steps = Math.abs(distance) < .18 ? 0 : Math.sign(distance) * Math.max(1, Math.round(Math.abs(distance)));
        choose(wrap(Math.round(current.start) + steps));
      }}
      onPointerCancel={() => { drag.current = null; settle(selected); }}
      onClickCapture={event => {
        if (suppressClick.current && event.detail) event.stopPropagation();
      }}>
      <div ref={rotor} className={styles.rotor}>
        {[-1, 0, 1].map(offset => {
          const index = wrap(center + offset);
          const item = INDUSTRIES[index];
          return (
            <div className={styles.cell} key={item.slug} aria-hidden={offset !== 0}
              style={{ transform: `rotateY(${index * angle}deg) translateZ(var(--radius))` }}>
              <Image src={item.photo.src} alt={item.photo.alt} width={item.photo.width}
                height={item.photo.height} style={{ objectPosition: item.photo.crop }}
                draggable={false} unoptimized loading="eager" />
            </div>
          );
        })}
      </div>
      {[-1, 1].map(delta => (
        <button key={delta} type="button" className={styles.neighbor}
          aria-label={`Show ${INDUSTRIES[wrap(selected + delta)].name}`}
          onClick={() => choose(wrap(selected + delta))} />
      ))}
    </div>
  );
}
