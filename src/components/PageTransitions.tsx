'use client';

import { useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { animateWave, layer, view } from '@/lib/fragments';

// Observe the router. Never intercept navigation, write history state or wait
// for an animation to finish before allowing the next page to render.
function observeRoutes() {
  if (!window.matchMedia || !window.AbortController || !('inert' in HTMLElement.prototype)) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const historyEntries = (window as Window & {
    navigation?: { currentEntry?: { index: number } };
  }).navigation;
  if (!historyEntries?.currentEntry || typeof Element.prototype.animate !== 'function') return;

  let path = location.pathname;
  let index = historyEntries.currentEntry.index;
  const positions = new Map<number, number>();
  let pending: {
    scene: NonNullable<ReturnType<typeof view>>;
    to: string;
    back: boolean;
    restore?: number;
  } | undefined;
  let overlay: HTMLElement | undefined;
  let timeout = 0;
  let frame = 0;
  let animations: Animation[] = [];

  function clear() {
    cancelAnimationFrame(frame);
    clearTimeout(timeout);
    pending = undefined;
    overlay?.remove();
    overlay = undefined;
    for (const animation of animations) animation.cancel();
    animations = [];
  }

  function prepare(to: string, next?: number) {
    clear();
    if (to === path || motion.matches || document.hidden || document.querySelector('dialog[open]')) return;
    try {
      positions.set(index, window.scrollY);
      const scene = view();
      if (!scene) return;
      pending = {
        scene, to,
        back: next !== undefined && next < index,
        restore: next === undefined ? undefined : positions.get(next) };
      timeout = window.setTimeout(clear, 3000);
    } catch {
      clear();
    }
  }

  function click(event: MouseEvent) {
    if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!(link instanceof HTMLAnchorElement) || link.hasAttribute('download') ||
      (link.target && link.target !== '_self') || link.origin !== location.origin) return;
    index = historyEntries?.currentEntry?.index ?? index;
    prepare(link.pathname);
    // Closing the mobile menu can start a scroll to the main element.
    // Keep the masthead in place for top-level navigation, never for hashes.
    if (pending && !link.hash && link.closest('header')) pending.restore = 0;
  }

  function traverse() {
    const next = historyEntries?.currentEntry?.index;
    if (next !== undefined) prepare(location.pathname, next);
    index = next ?? index;
  }

  function commit() {
    path = location.pathname;
    index = historyEntries?.currentEntry?.index ?? index;
    const entry = pending;
    if (!entry || entry.to !== path || motion.matches) return clear();
    pending = undefined;
    clearTimeout(timeout);
    frame = requestAnimationFrame(() => {
      try {
        const { scene, back, restore } = entry;
        if (restore !== undefined) {
          window.scrollTo({ top: restore, behavior: 'instant' });
        }
        const destination = back ? view() : null;
        if (back && !destination) return;
        const top = Math.max(scene.top, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0);
        const host = document.createElement('div');
        host.inert = true;
        host.setAttribute('aria-hidden', 'true');
        host.dataset.wave = back ? 'back' : 'forward';
        overlay = host;
        const plane = layer(destination ?? scene, true, top);
        if (back) {
          const base = layer(scene, false, top);
          host.append(base);
          animations.push(base.animate([{ opacity: 1 }, { opacity: 1, offset: 0.76 }, { opacity: 0 }], {
            duration: scene.width < 768 ? 490 : 650, easing: 'ease-in', fill: 'both',
          }));
        }
        host.append(plane);
        document.body.append(host);
        animations.push(...animateWave(plane, back));
        const finish = () => { if (overlay === host) clear(); };
        void Promise.all(animations.map(animation => animation.finished)).then(finish, finish);
        timeout = window.setTimeout(finish, 1100);
      } catch {
        clear();
      }
    });
  }

  const controller = new AbortController();
  const { signal } = controller;
  document.addEventListener('click', click, { signal });
  window.addEventListener('popstate', traverse, { capture: true, signal });
  window.addEventListener('resize', clear, { signal });
  window.addEventListener('pagehide', clear, { signal });
  document.addEventListener('visibilitychange', clear, { signal });
  motion.addEventListener('change', clear, { signal });
  return { commit, dispose() { controller.abort(); clear(); } };
}

export default function PageTransitions() {
  const pathname = usePathname();
  const observer = useRef<ReturnType<typeof observeRoutes>>(undefined);
  useLayoutEffect(() => {
    try {
      observer.current = observeRoutes();
    } catch {
      // Enhancement only. App Router keeps ownership of the original links.
      return;
    }
    return () => observer.current?.dispose();
  }, []);
  useLayoutEffect(() => { observer.current?.commit(); }, [pathname]);
  return null;
}
