'use client';

import { useLayoutEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { reveal, viewport } from './viewport';
import { melt } from './liquid';
import { shatter } from './glass';
import styles from './navigation.module.css';

const transitionEvent = 'immersive:transition';

function hasActiveLouverStage() {
  return document.body.querySelector('body > [data-louvers]') !== null;
}

function observe(paths: Set<string>, router: ReturnType<typeof useRouter>) {
  const events = new AbortController();
  const { signal } = events;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let effect: AbortController | undefined;
  let pending: {
    target: URL;
    source: ReturnType<typeof viewport>;
    x: number;
    water?: { y: number };
    reverse: boolean;
  } | undefined;
  let timer = 0;
  let stageTimer = 0;
  let stageObserver: MutationObserver | undefined;
  let transitionActive = false;
  let melting = false;

  function notify(active: boolean) {
    if (transitionActive === active) return;
    transitionActive = active;
    window.dispatchEvent(new CustomEvent(transitionEvent, { detail: { active } }));
  }

  function stopStageWatch() {
    clearTimeout(stageTimer);
    stageObserver?.disconnect();
    stageObserver = undefined;
  }

  function interrupt() {
    clearTimeout(timer);
    stopStageWatch();
    // An interaction can invalidate a snapshot while Next is still fetching.
    // Keep the destination so focus and scroll still work on commit.
    if (pending) pending.source = null;
    effect?.abort();
    melting = false;
    effect = undefined;
    notify(false);
  }

  function clear() {
    interrupt();
    pending = undefined;
  }

  function click(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey || !(event.target instanceof Element)) return;
    const trigger = event.target.closest('button[data-resume-trigger]');
    if (trigger) {
      const dialog = document.querySelector<HTMLDialogElement>('dialog.resume-dialog');
      if (!dialog || dialog.open || motion.matches || document.hidden || pending || melting) return;
      interrupt();
      const rect = trigger.getBoundingClientRect();
      const origin = event.detail ? { x: event.clientX, y: event.clientY }
        : { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      effect = new AbortController();
      timer = window.setTimeout(interrupt, 1800);
      try {
        shatter(dialog, origin, effect.signal, interrupt);
      } catch { interrupt(); }
      return; // Preserve the original React click and native dialog handling.
    }
    const link = event.target.closest('a[href]');
    if (!(link instanceof HTMLAnchorElement) || link.origin !== location.origin ||
        (link.target && link.target !== '_self') || link.hasAttribute('download') ||
        link.closest('dialog') || document.querySelector('dialog[open]')) return;

    const target = new URL(link.href);

    // Resolve inquiry anchors before ordinary route navigation, including
    // the selector's /employers?model=...#inquiry and the shared footer.
    const samePage = target.pathname === location.pathname;
    const water = target.hash === '#inquiry' && (target.pathname === '/employers' ||
      (samePage && !!document.getElementById('inquiry')));
    if (!paths.has(link.pathname) || (samePage && !water && target.hash)) return;
    event.preventDefault();
    event.stopPropagation();
    if (melting || (pending?.target.href === target.href && (pending.source || pending.water))) return;
    clear();
    const menu = link.closest('details');
    const bounds = link.getBoundingClientRect();
    const x = event.detail ? event.clientX : bounds.left + bounds.width / 2;
    if (menu?.closest('header')) {
      menu.querySelector('summary')?.focus({ preventScroll: true });
      menu.removeAttribute('open');
      // Cancel any in-flight smooth scroll to the expanded menu before sampling.
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    if (!water && target.href === location.href) {
      if (target.hash) document.getElementById(target.hash.slice(1))?.scrollIntoView();
      else window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (water || !samePage) {
      let source = null;
      notify(true);
      try {
        if (!motion.matches && !document.hidden && (water || (document.fonts?.status === 'loaded' &&
            typeof Element.prototype.animate === 'function'))) source = viewport();
      } catch { /* Navigation still proceeds. */ }
      pending = {
        target, source, x, reverse: location.pathname.startsWith(target.pathname + '/'),
        water: water ? { y: event.detail ? event.clientY : bounds.top + bounds.height / 2 } : undefined,
      };
      timer = window.setTimeout(interrupt, 4000);
    }
    try {
      if (water && samePage) {
        // A hash-only change doesn't trigger the pathname layout effect.
        if (target.href !== location.href) history.pushState(null, '', target.href);
        commit(target.pathname);
        return;
      }
      router.push(target.pathname + target.search + target.hash, { scroll: samePage });
    } catch {
      clear();
      location.assign(target.href);
    }
  }

  function commit(pathname: string) {
    const entry = pending;
    if (!entry || entry.target.pathname !== pathname) return;
    pending = undefined;
    clearTimeout(timer);
    const anchor = entry.target.hash && document.getElementById(entry.target.hash.slice(1));
    if (entry.water) {
      try {
        if (anchor && entry.source && !motion.matches && !document.hidden) {
          effect = new AbortController();
          melting = melt(entry.source, entry.x, entry.water.y, effect.signal, interrupt);
        }
      } catch { /* The committed form is usable without the effect. */ }
      if (melting) timer = window.setTimeout(interrupt, 1350);
      else interrupt();
      if (anchor) anchor.scrollIntoView({ behavior: 'instant' });
      const title = document.getElementById('inquiry-title');
      if (title && document.activeElement !== title) {
        title.tabIndex = -1;
        title.addEventListener('blur', () => title.removeAttribute('tabindex'), { once: true });
        title.focus({ preventScroll: true });
      }
      return;
    }
    if (anchor) anchor.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('main')?.focus({ preventScroll: true });
    if (!entry.source || motion.matches || document.hidden) {
      notify(false);
      return;
    }
    try {
      effect = new AbortController();
      reveal(entry.source, entry.x, entry.reverse, effect.signal);
      if (!hasActiveLouverStage()) {
        notify(false);
        return;
      }
      stopStageWatch();
      stageObserver = new MutationObserver(() => {
        queueMicrotask(() => {
          if (!hasActiveLouverStage()) {
            stopStageWatch();
            notify(false);
          }
        });
      });
      stageObserver.observe(document.body, { childList: true });
      stageTimer = window.setTimeout(() => {
        stopStageWatch();
        notify(false);
      }, 1500);
    } catch {
      clear();
    }
  }

  document.addEventListener('click', click, { capture: true, signal });
  window.addEventListener('popstate', clear, { capture: true, signal });
  window.addEventListener('pagehide', clear, { signal });
  window.addEventListener('resize', interrupt, { signal });
  window.addEventListener('wheel', interrupt, { signal, passive: true });
  window.addEventListener('touchmove', interrupt, { signal, passive: true });
  document.addEventListener('keydown', interrupt, { signal });
  document.addEventListener('submit', interrupt, { signal, capture: true });
  document.addEventListener('pointerdown', () => { if (effect && !melting) clear(); }, { signal });
  document.addEventListener('visibilitychange', interrupt, { signal });
  motion.addEventListener('change', interrupt, { signal });
  return { commit, dispose() { events.abort(); clear(); } };
}

export default function LouverNavigation({ paths }: { paths: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const navigation = useRef<ReturnType<typeof observe>>(undefined);
  useLayoutEffect(() => {
    navigation.current = observe(new Set(paths), router);
    return () => navigation.current?.dispose();
  }, [paths, router]);
  useLayoutEffect(() => { navigation.current?.commit(pathname); }, [pathname]);

  return <span hidden className={styles.marker} />;
}
