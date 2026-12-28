'use client';

import Link from 'next/link';
import { links } from '@/content/navigation';
import { useEffect, useRef, useState } from 'react';

const scenes = ['Healthcare', 'Aerospace', 'Technology', 'Manufacturing'];
const interval = 5000;

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"
      fill="none" stroke="currentColor" strokeWidth="2.25">
      <path d="M2 12h19m-8-8 8 8-8 8" />
    </svg>
  );
}

export default function Hero() {
  const hero = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const [next, setNext] = useState(1);
  const [running, setRunning] = useState(false);
  const [fading, setFading] = useState(false);
  const decoded = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let onscreen = false;
    function visibility() {
      setRunning(onscreen && !document.hidden && !motion.matches);
    }
    const observer = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      visibility();
    });
    observer.observe(hero.current!);
    motion.addEventListener('change', visibility);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', visibility);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      // A slow image misses this tick. Keep the opaque current frame underneath.
      const image = decoded.current;
      if (image?.isConnected && image.complete && image.naturalWidth) {
        setFading(true);
      }
    }, interval);
    return () => window.clearInterval(timer);
  }, [running]);

  function skipUnavailable() {
    setNext(index => (index + 1) % scenes.length);
  }

  return (
    <section className="hero" aria-labelledby="headline" ref={hero} data-running={running}>
      {(next !== current && (running || fading) ? [current, next] : [current]).map(index => {
        const path = '/centstone/photos/' + scenes[index].toLowerCase();
        const incoming = index !== current;
        return (
          <picture key={index} data-scene={index}
            className={incoming ? (fading ? 'incoming' : 'waiting') : undefined}
            onAnimationEnd={() => {
              decoded.current = null;
              setCurrent(index);
              setNext((index + 1) % scenes.length);
              setFading(false);
            }}>
            <source media="(max-aspect-ratio: 1/1)" srcSet={path + '-mobile.webp'} />
            <img src={path + '.webp'} width="1672" height="941" alt=""
              fetchPriority={incoming ? 'low' : 'high'}
              onLoad={async event => {
                if (!incoming) return;
                const image = event.currentTarget;
                const source = image.currentSrc;
                try {
                  await image.decode();
                  if (image.isConnected && image.currentSrc === source) decoded.current = image;
                } catch {
                  if (image.isConnected && image.currentSrc === source) skipUnavailable();
                }
              }}
              onError={incoming ? skipUnavailable : undefined} />
          </picture>
        );
      })}
      <div className="frame">
        <div className="intro">
          <h1 id="headline">The right people.<br />The next step<br />forward.</h1>
          <p>Staffing for healthcare, technology, engineering and more.</p>
          <div className="actions flex flex-wrap">
            <a className="button primary" href="#inquiry">Hire Talent <Arrow /></a>
            <Link className="button secondary" href={links.Careers}>Find Jobs <Arrow /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
