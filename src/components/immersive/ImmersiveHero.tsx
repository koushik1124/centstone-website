'use client';

import Link from 'next/link';
import { links } from '@/content/navigation';
import { useEffect, useRef, useState } from 'react';
import styles from './immersiveHero.module.css';

const scenes = ['Healthcare', 'Aerospace', 'Technology', 'Manufacturing'];
const interval = 5000;
const perspective = 1600;

export const IMMERSIVE_TRANSITION_EVENT = 'immersive:transition';

interface MotionProfile {
  enabled: boolean;
  overscan: number;
  maxShiftX: number;
  maxShiftY: number;
  maxRotateY: number;
  maxRotateX: number;
  sheenRangeX: number;
  sheenRangeY: number;
  allowTouch: boolean;
}

const DISABLED_PROFILE: MotionProfile = {
  enabled: false,
  overscan: 1,
  maxShiftX: 0,
  maxShiftY: 0,
  maxRotateY: 0,
  maxRotateX: 0,
  sheenRangeX: 0,
  sheenRangeY: 0,
  allowTouch: false,
};

function readMotionProfile(): MotionProfile {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const portrait = matchMedia('(max-aspect-ratio: 1/1)').matches;
  const width = window.innerWidth;
  if (reduced || portrait || width < 768) return DISABLED_PROFILE;

  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (width >= 1024 && finePointer) {
    return {
      enabled: true,
      overscan: 1.075,
      maxShiftX: 12,
      maxShiftY: 9,
      maxRotateY: 2.2,
      maxRotateX: 1.8,
      sheenRangeX: 26,
      sheenRangeY: 22,
      allowTouch: false,
    };
  }

  // Tablet / hybrid devices: gentler movement with light touch/mouse response.
  return {
    enabled: true,
    overscan: 1.065,
    maxShiftX: 7,
    maxShiftY: 5,
    maxRotateY: 1.3,
    maxRotateX: 1.0,
    sheenRangeX: 18,
    sheenRangeY: 14,
    allowTouch: true,
  };
}

function hasActiveLouverStage() {
  return document.body.querySelector('body > [data-louvers]') !== null;
}

function clampUnit(value: number) {
  return Math.max(-1, Math.min(1, value));
}

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"
      fill="none" stroke="currentColor" strokeWidth="2.25">
      <path d="M2 12h19m-8-8 8 8-8 8" />
    </svg>
  );
}

export default function ImmersiveHero() {
  const heroRef = useRef<HTMLElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const decoded = useRef<HTMLImageElement | null>(null);

  const [current, setCurrent] = useState(0);
  const [next, setNext] = useState(1);
  const [running, setRunning] = useState(false);
  const [fading, setFading] = useState(false);

  // Refs exclusively drive pointer parallax and sheen — zero React re-renders per frame.
  const triggerResetRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const plane = planeRef.current;
    const sheen = sheenRef.current;
    if (!hero || !plane || !sheen) return;

    const motionMq = matchMedia('(prefers-reduced-motion: reduce)');
    const portraitMq = matchMedia('(max-aspect-ratio: 1/1)');
    const fineMq = matchMedia('(hover: hover) and (pointer: fine)');

    let profile = readMotionProfile();
    let onscreen = false;
    let navSuspended = hasActiveLouverStage();
    let hovered = false;
    let rafId = 0;
    let lastTime = 0;
    let resetBlend = 0; // 0 = follow pointer target, >0 = gentle slide transition perspective reset

    let currentX = 0;
    let currentY = 0;
    let currentSheen = 0;
    let targetX = 0;
    let targetY = 0;
    let targetSheen = 0;
    let cachedRect: DOMRect | null = null;

    function updateRunning() {
      const active = onscreen && !document.hidden && !motionMq.matches && !navSuspended;
      if (hero) hero.dataset.running = String(active);
      setRunning(active);
    }

    function applyTransforms(x: number, y: number, sheenOpacity: number) {
      if (!plane || !sheen) return;
      if (!profile.enabled) {
        plane.style.transform = '';
        sheen.style.opacity = '0';
        sheen.style.transform = 'translate3d(0, 0, 0)';
        return;
      }
      const tx = (-x * profile.maxShiftX).toFixed(2);
      const ty = (-y * profile.maxShiftY).toFixed(2);
      const ry = (x * profile.maxRotateY).toFixed(3);
      const rx = (-y * profile.maxRotateX).toFixed(3);
      plane.style.transform =
        `perspective(${perspective}px) translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg) scale(${profile.overscan})`;

      const sx = (x * profile.sheenRangeX).toFixed(2);
      const sy = (y * profile.sheenRangeY).toFixed(2);
      sheen.style.transform = `translate3d(${sx}%, ${sy}%, 0)`;
      sheen.style.opacity = sheenOpacity.toFixed(3);
    }

    function setCompositorHint(active: boolean) {
      if (!plane || !sheen) return;
      plane.dataset.active = active ? 'true' : 'false';
      sheen.dataset.active = active ? 'true' : 'false';
    }

    function cancelLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
      setCompositorHint(false);
    }

    function step(now: number) {
      if (navSuspended || !onscreen || document.hidden || !profile.enabled) {
        cancelLoop();
        return;
      }

      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;

      // Gentle temporary damping toward neutral on slide change so transitions feel composed.
      let goalX = targetX;
      let goalY = targetY;
      let goalSheen = targetSheen;
      if (resetBlend > 0) {
        resetBlend = Math.max(0, resetBlend - dt * 2.1);
        const calm = 1 - resetBlend * 0.55;
        goalX *= calm;
        goalY *= calm;
        goalSheen *= calm;
      }

      const lambda = hovered ? 7.5 : 4.5;
      const factor = 1 - Math.exp(-lambda * dt);

      currentX += (goalX - currentX) * factor;
      currentY += (goalY - currentY) * factor;
      currentSheen += (goalSheen - currentSheen) * factor;

      const settled =
        resetBlend === 0 &&
        Math.abs(goalX - currentX) < 0.001 &&
        Math.abs(goalY - currentY) < 0.001 &&
        Math.abs(goalSheen - currentSheen) < 0.002;

      if (settled) {
        currentX = goalX;
        currentY = goalY;
        currentSheen = goalSheen;
        applyTransforms(currentX, currentY, currentSheen);
        cancelLoop();
        return;
      }

      applyTransforms(currentX, currentY, currentSheen);
      rafId = requestAnimationFrame(step);
    }

    function ensureLoop() {
      if (rafId || navSuspended || !onscreen || document.hidden || !profile.enabled) return;
      lastTime = 0;
      setCompositorHint(true);
      rafId = requestAnimationFrame(step);
    }

    function resetImmediate() {
      cancelLoop();
      hovered = false;
      resetBlend = 0;
      targetX = 0;
      targetY = 0;
      targetSheen = 0;
      currentX = 0;
      currentY = 0;
      currentSheen = 0;
      cachedRect = null;
      applyTransforms(0, 0, 0);
    }

    function handlePointerEnter() {
      if (!profile.enabled || navSuspended || !onscreen || document.hidden || !hero) return;
      cachedRect = hero.getBoundingClientRect();
    }

    function handlePointerMove(event: PointerEvent) {
      if (!profile.enabled || navSuspended || !onscreen || document.hidden || !hero) return;
      if (event.pointerType === 'touch' && !profile.allowTouch) return;

      const rect = cachedRect ?? hero.getBoundingClientRect();
      cachedRect = rect;
      if (!rect.width || !rect.height) return;

      hovered = true;
      targetX = clampUnit(((event.clientX - rect.left) / rect.width) * 2 - 1);
      targetY = clampUnit(((event.clientY - rect.top) / rect.height) * 2 - 1);
      targetSheen = event.pointerType === 'touch' ? 0.6 : 1;
      ensureLoop();
    }

    function handlePointerLeave() {
      hovered = false;
      cachedRect = null;
      targetX = 0;
      targetY = 0;
      targetSheen = 0;
      if (profile.enabled && !navSuspended && onscreen && !document.hidden) {
        ensureLoop();
      }
    }

    function handlePointerCancel() {
      handlePointerLeave();
    }

    function handleResize() {
      cachedRect = null;
      const nextProfile = readMotionProfile();
      const changedMode =
        nextProfile.enabled !== profile.enabled ||
        nextProfile.overscan !== profile.overscan ||
        nextProfile.maxShiftX !== profile.maxShiftX;
      profile = nextProfile;
      if (!profile.enabled) {
        resetImmediate();
      } else if (changedMode && !navSuspended) {
        applyTransforms(currentX, currentY, currentSheen);
      }
      updateRunning();
    }

    function handleVisibility() {
      if (document.hidden) {
        cancelLoop();
        cachedRect = null;
      }
      updateRunning();
    }

    function handleLouverTransition(event: Event) {
      const detail = (event as CustomEvent<{ active?: boolean }>).detail;
      const active = Boolean(detail?.active);
      navSuspended = active;
      if (active) {
        // Freeze the exact visual composition immediately before viewport() capture.
        cancelLoop();
        cachedRect = null;
        const incomingEl = plane?.querySelector<HTMLElement>('picture.incoming');
        if (incomingEl) {
          incomingEl.style.opacity = getComputedStyle(incomingEl).opacity;
          incomingEl.style.transform = getComputedStyle(incomingEl).transform;
        }
        if (hero) hero.dataset.running = 'false';
        setRunning(false);
      } else {
        const incomingEl = plane?.querySelector<HTMLElement>('picture.incoming');
        if (incomingEl) {
          incomingEl.style.opacity = '';
          incomingEl.style.transform = '';
        }
        updateRunning();
        if (profile.enabled && onscreen && !document.hidden) {
          if (hovered) {
            ensureLoop();
          } else if (currentX !== 0 || currentY !== 0 || currentSheen !== 0) {
            targetX = 0;
            targetY = 0;
            targetSheen = 0;
            ensureLoop();
          }
        }
      }
    }

    triggerResetRef.current = () => {
      if (!profile.enabled || navSuspended || !onscreen || document.hidden) return;
      if (!hovered && currentX === 0 && currentY === 0 && currentSheen === 0) return;
      resetBlend = 1;
      ensureLoop();
    };

    const observer = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      if (!onscreen) {
        cancelLoop();
        cachedRect = null;
      }
      updateRunning();
    });

    observer.observe(hero);
    hero.addEventListener('pointerenter', handlePointerEnter, { passive: true });
    hero.addEventListener('pointermove', handlePointerMove, { passive: true });
    hero.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    hero.addEventListener('pointercancel', handlePointerCancel, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener(IMMERSIVE_TRANSITION_EVENT, handleLouverTransition);
    motionMq.addEventListener('change', handleResize);
    portraitMq.addEventListener('change', handleResize);
    fineMq.addEventListener('change', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      triggerResetRef.current = null;
      cancelLoop();
      observer.disconnect();
      hero.removeEventListener('pointerenter', handlePointerEnter);
      hero.removeEventListener('pointermove', handlePointerMove);
      hero.removeEventListener('pointerleave', handlePointerLeave);
      hero.removeEventListener('pointercancel', handlePointerCancel);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener(IMMERSIVE_TRANSITION_EVENT, handleLouverTransition);
      motionMq.removeEventListener('change', handleResize);
      portraitMq.removeEventListener('change', handleResize);
      fineMq.removeEventListener('change', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      // A slow image misses this tick. Keep the opaque current frame underneath.
      const image = decoded.current;
      if (image?.isConnected && image.complete && image.naturalWidth) {
        triggerResetRef.current?.();
        setFading(true);
      }
    }, interval);
    return () => window.clearInterval(timer);
  }, [running]);

  function skipUnavailable() {
    setNext(index => (index + 1) % scenes.length);
  }

  return (
    <section
      className={`hero ${styles.immersiveHero}`}
      aria-labelledby="headline"
      ref={heroRef}
      data-running={running}
      data-depth-mode="whole-image-perspective"
    >
      <div className={styles.mediaStage} aria-hidden="true">
        <div className={styles.photoPlane} ref={planeRef}>
          {(next !== current && (running || fading) ? [current, next] : [current]).map(index => {
            const path = '/centstone/photos/' + scenes[index].toLowerCase();
            const incoming = index !== current;
            return (
              <picture
                key={index}
                data-scene={index}
                className={incoming ? (fading ? `incoming ${styles.slideIncoming}` : 'waiting') : undefined}
                onAnimationEnd={event => {
                  if (!incoming || event.target !== event.currentTarget) return;
                  decoded.current = null;
                  setCurrent(index);
                  setNext((index + 1) % scenes.length);
                  setFading(false);
                }}
              >
                <source media="(max-aspect-ratio: 1/1)" srcSet={path + '-mobile.webp'} />
                <img
                  src={path + '.webp'}
                  width="1672"
                  height="941"
                  alt=""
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
                  onError={incoming ? skipUnavailable : undefined}
                />
              </picture>
            );
          })}
        </div>
      </div>
      <div className={styles.depthShade} aria-hidden="true" />
      <div className={styles.sheen} ref={sheenRef} aria-hidden="true" />
      <div className="frame">
        <div className={`intro ${styles.copyLayer}`}>
          <h1 id="headline">The right people.<br />The next step<br />forward.</h1>
          <p>Staffing for healthcare, technology, engineering and more.</p>
          <div className="actions flex flex-wrap">
            <a className={`button primary ${styles.ctaPrimary}`} href="#inquiry">
              Hire Talent <Arrow />
            </a>
            <Link className={`button secondary ${styles.ctaSecondary}`} href={links.Careers}>
              Find Jobs <Arrow />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
