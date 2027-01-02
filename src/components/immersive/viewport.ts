import { capture, flip } from './louvers';
import shared from './stage.module.css';

type Scene = NonNullable<ReturnType<typeof capture>>;

// The original helper treats a detail page's outer div as a single band.
// Keep its styling context but copy only the sections crossing the viewport.
export function viewport(): Scene | null {
  const detail = document.querySelector<HTMLElement>('main > .detail-page, main > [data-service] > .detail-page');
  if (!detail) return capture();
  const width = document.documentElement.clientWidth;
  const height = innerHeight;
  const top = Math.max(0, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0);
  const bands: Scene['bands'] = [];
  for (const element of [...detail.querySelectorAll<HTMLElement>(':scope > section'), ...document.querySelectorAll<HTMLElement>('body > footer')]) {
    const rect = element.getBoundingClientRect();
    if (!rect.height || rect.bottom <= top || rect.top >= height) continue;
    const band = document.createElement('div');
    if (element.parentElement === detail) {
      band.className = detail.className;
      // Preserve the photographic backdrop on outgoing service bands.
      const layout = detail.parentElement;
      if (layout?.dataset.service) {
        band.classList.add(...layout.classList);
        band.dataset.service = layout.dataset.service;
      }
    }
    band.style.cssText = `position:absolute;width:${width}px;height:${rect.height}px;overflow:clip`;
    const copy = element.cloneNode(true) as HTMLElement;
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    // Keep srcset and sizes. Before the first paint currentSrc can still be
    // empty, and the fallback src on editorial images is the largest variant.
    copy.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
    band.append(copy);
    bands.push({ band, rect });
  }
  return bands.length ? { bands, width, height, top } : null;
}

export function reveal(source: Scene, x: number, reverse: boolean, signal: AbortSignal) {
  const destination = viewport();
  if (!destination || source.width !== destination.width || source.height !== destination.height) return;
  // Keep source pixels at their viewport coordinates even if the old header
  // had scrolled away. The newly visible masthead sits above the stage.
  source.top = destination.top = Math.max(source.top, destination.top);
  // Let secondary lazy images load with the real page. Only the primary
  // image needs to be ready before the louvers open.
  const images = destination.bands.flatMap(({ band }) =>
    Array.from(band.querySelectorAll<HTMLImageElement>('.services-hero-media img, .hero picture img')));
  const start = () => {
    if (signal.aborted) return;
    const stop = flip(source, destination, { x }, reverse);
    if (stop) signal.addEventListener('abort', stop, { once: true });
  };
  if (images.every(image => image.complete && image.naturalWidth)) return start();

  // Keep one static source plane while the visible destination assets decode.
  // A failed/slow image never blocks the committed route.
  const cover = document.createElement('div');
  cover.className = shared.stage;
  cover.dataset.louvers = '';
  cover.style.top = source.top + 'px';
  cover.style.background = 'var(--color-paper)';
  cover.inert = true;
  cover.setAttribute('aria-hidden', 'true');
  for (const { band, rect } of source.bands) {
    band.style.top = rect.top - source.top + 'px';
    cover.append(band);
  }
  let done = false;
  function release() {
    done = true;
    clearTimeout(timer);
    signal.removeEventListener('abort', release);
    cover.remove();
    cover.replaceChildren();
  }
  const timer = window.setTimeout(release, 350);
  signal.addEventListener('abort', release, { once: true });
  document.body.append(cover);
  void Promise.all(images.map(image => image.decode())).then(() => {
    if (done) return;
    release();
    start();
  }).catch(release);
}
