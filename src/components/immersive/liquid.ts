import type { viewport } from './viewport';
import styles from './liquid.module.css';

// Encode refraction and gravity once. The browser interpolates the small map
// over the snapshot, so no photograph or form pixels pass through canvas.
function flowMap(width: number, height: number, x: number, y: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width / 6);
  canvas.height = Math.ceil(height / 6);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No displacement map');
  const map = ctx.createImageData(canvas.width, canvas.height);
  const { sin, cos } = Math;
  for (let j = 0; j < canvas.height; j++) {
    for (let i = 0; i < canvas.width; i++) {
      const u = i * 6;
      const v = j * 6;
      const index = (j * canvas.width + i) * 4;
      const stream = u + 12 * sin(v / 94 + u / 70) + 5 * sin(v / 43);
      const wave = sin(Math.hypot(u - x, v - y) / 17 + sin(stream / 59));
      const pull = 64 + 27 * sin(stream / 49) + 19 * cos(stream / 21) + 9 * sin(stream / 9);
      map.data[index] = 128 + 9 * sin(v / 35 + stream / 42) + 5 * wave;
      map.data[index + 1] = 128 - pull * (.32 + .68 * v / height) + 8 * wave;
      map.data[index + 3] = 255;
    }
  }
  ctx.putImageData(map, 0, 0);
  return canvas.toDataURL();
}

export function melt(scene: NonNullable<ReturnType<typeof viewport>>, x: number, clientY: number,
  signal: AbortSignal, finish: () => void) {
  if (!CSS.supports('mask-image', 'radial-gradient(transparent, black)') ||
      typeof SVGFEDisplacementMapElement === 'undefined') return false;
  const { width, top, bands } = scene;
  const height = scene.height - top;
  const y = clientY - top;
  const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  const stage = document.createElement('div');
  stage.className = styles.stage;
  stage.setAttribute('aria-hidden', 'true');
  stage.style.top = top + 'px';
  stage.style.setProperty('--origin', x + 'px ' + y + 'px');
  stage.innerHTML = `<svg width="0" height="0" style="position:absolute">
    <defs><filter id="immersive-melt" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage preserveAspectRatio="none" result="flow"/>
      <feDisplacementMap in="SourceGraphic" in2="flow" scale="0" xChannelSelector="R" yChannelSelector="G"/>
    </filter></defs></svg>`;
  const displacement = stage.querySelector('feDisplacementMap')!;
  const image = stage.querySelector('feImage')!;
  image.addEventListener('error', finish, { signal });
  image.setAttribute('href', flowMap(width, height, x, y));

  const glass = document.createElement('div');
  glass.className = styles.glass;
  glass.inert = true;
  const surface = document.createElement('div');
  surface.className = styles.surface;
  for (const { band, rect } of bands) {
    band.style.top = rect.top - top + 'px';
    surface.append(band);
  }
  glass.append(surface);
  stage.append(glass);

  // Keep the real masthead in flow while the document moves beneath it.
  const header = top > 0 ? document.querySelector('header') : null;
  let frame = 0;
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    stage.remove();
    header?.classList.remove(styles.pinned);
    header?.style.removeProperty('--pin-top');
  }, { once: true });
  if (header) {
    header.style.setProperty('--pin-top', header.getBoundingClientRect().top + 'px');
    header.classList.add(styles.pinned);
  }
  document.body.append(stage);
  const start = performance.now();
  function draw(now: number) {
    const t = Math.max(0, (now - start) / 1080);
    if (t >= 1) return finish();
    const progress = t * t * (3 - 2 * t);
    glass.style.setProperty('--radius', (radius + 48) * progress + 'px');
    displacement.setAttribute('scale', String(Math.min(height, 850) * .76 * progress));
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  return true;
}
