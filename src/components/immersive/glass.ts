import { glassTexture } from './glassTexture';
import styles from './glass.module.css';

type Point = { x: number; y: number };
const random = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (value: number) => Math.max(0, Math.min(1, value));

function fracture(w: number, h: number, origin: Point, low: boolean) {
  const rays = w < 768 ? (low ? 5 : 7) : w < 1120 ? (low ? 6 : 8) : (low ? 8 : 12);
  const rim = [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }];
  // Retain all four corners while splitting the long edges irregularly.
  while (rim.length < rays) {
    let longest = 0;
    let at = 0;
    rim.forEach((a, i) => {
      const b = rim[(i + 1) % rim.length];
      const length = Math.hypot(a.x - b.x, a.y - b.y) * random(.75, 1.25);
      if (length > longest) { longest = length; at = i; }
    });
    const a = rim[at], b = rim[(at + 1) % rim.length];
    const f = random(.27, .73);
    rim.splice(at + 1, 0, { x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) });
  }

  // Adjacent polygons share every joint, including the wraparound seam.
  const spokes = rim.map(end => {
    const joint = (f: number) => ({
      x: origin.x + (end.x - origin.x) * f,
      y: origin.y + (end.y - origin.y) * f,
    });
    return w < 768 ? [origin, joint(random(.14, .38)), end]
      : [origin, joint(random(.07, .23)), joint(random(.34, .68)), end];
  });
  return spokes.flatMap((ray, i) => {
    const next = spokes[(i + 1) % rays];
    return ray.slice(1).map((tip, j) => {
      const points = j ? [ray[j], tip, next[j + 1], next[j]] : [origin, tip, next[1]];
      const xs = points.map(point => point.x), ys = points.map(point => point.y);
      const left = Math.floor(Math.min(...xs)), top = Math.floor(Math.min(...ys));
      const bounds = [left, top, Math.ceil(Math.max(...xs)) - left, Math.ceil(Math.max(...ys)) - top] as const;
      const cx = points.reduce((s, p) => s + p.x, 0) / points.length;
      const cy = points.reduce((s, p) => s + p.y, 0) / points.length;
      const dx = cx - origin.x, dy = cy - origin.y;
      const distance = Math.hypot(dx, dy);
      const force = random(65, 165) / Math.max(distance, 1);
      return {
        points, bounds, cx, cy, delay: 250 + 110 * distance / Math.hypot(w, h) + random(0, 18),
        vx: dx * force, vy: dy * force - random(55, 145), vz: random(-190, 165),
        rx: random(-2.3, 2.3), ry: random(-2.6, 2.6), rz: random(-.85, .85),
        fall: h * random(.72, 1.26), light: random(-1, 1),
      };
    });
  });
}

function paint(ctx: CanvasRenderingContext2D, texture: HTMLCanvasElement,
  pieces: ReturnType<typeof fracture>, origin: Point, ms: number) {
  const { width, height } = texture;
  const impact = ms < 250;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  if (impact) {
    // A single uninterrupted image prevents antialias seams at rest.
    ctx.drawImage(texture, 0, 0);
    ctx.beginPath();
    ctx.arc(origin.x, origin.y, 4 + Math.hypot(width, height) * (ms / 235) ** 3, 0, Math.PI * 2);
    ctx.clip();
  }
  for (const p of pieces) {
    const t = clamp((ms - p.delay) / (940 - p.delay));
    const spin = t * (1.35 - .35 * t);
    const ax = p.rx * spin, ay = p.ry * spin, az = p.rz * spin;
    const sx = Math.sin(ax), sy = Math.sin(ay);
    const cx = Math.cos(ax), cy = Math.cos(ay);
    const depth = 1400 / (1400 - p.vz * spin);
    ctx.save();
    ctx.translate(p.cx + p.vx * spin, p.cy + p.vy * spin + p.fall * t * t);
    ctx.rotate(az);
    // Project the rotated local X/Y axes. Clip and texture share this
    // transform so text and photographs stay fixed to their shard.
    ctx.transform(cy * depth, 0, sx * sy * depth, cx * depth, 0, 0);
    ctx.translate(-p.cx, -p.cy);
    ctx.beginPath();
    for (const point of p.points) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    ctx.globalAlpha = clamp((1 - t) / .28);
    if (!impact) {
      ctx.save();
      ctx.clip();
      ctx.drawImage(texture, ...p.bounds, ...p.bounds);
      ctx.restore();
      const sheen = Math.abs(Math.sin(ay - ax + p.light));
      const light = ctx.createLinearGradient(p.cx - 120, p.cy - 160, p.cx + 120, p.cy + 160);
      light.addColorStop(0, 'rgba(30,48,58,.14)');
      light.addColorStop(.19 + .6 * sheen, 'rgba(236,248,255,' + (.22 * sheen * spin) + ')');
      light.addColorStop(1, 'rgba(55,76,88,.06)');
      ctx.fillStyle = light;
      ctx.fill();
    }
    ctx.lineWidth = 1.5 + 1.7 * Math.abs(sy);
    ctx.strokeStyle = 'rgba(12,27,36,.32)';
    ctx.stroke();
    ctx.lineWidth = .75;
    ctx.strokeStyle = 'rgba(235,249,255,.78)';
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function shatter(dialog: HTMLDialogElement, origin: Point, signal: AbortSignal, finish: () => void) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !canvas.showPopover || document.fonts.status !== 'loaded') return finish();
  canvas.className = styles.sheet;
  canvas.popover = 'manual';
  canvas.setAttribute('aria-hidden', 'true');
  const w = canvas.width = document.documentElement.clientWidth;
  const h = canvas.height = innerHeight;
  const offset = scrollY;
  const started = performance.now();
  let frame = 0;
  let texture: HTMLCanvasElement | undefined;
  const timeout = window.setTimeout(finish, 700);
  signal.addEventListener('abort', () => {
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    dialog.classList.remove(styles.waiting, styles.reveal);
    canvas.remove();
    canvas.width = 0;
    if (texture) texture.width = 0;
  }, { once: true });
  dialog.addEventListener('close', finish, { once: true, signal });

  // Let React open and focus its original dialog, keeping the live page
  // visible until a complete texture can replace it in a single paint.
  dialog.classList.add(styles.waiting);
  glassTexture(w, h, signal).then(source => {
    if (signal.aborted) return;
    texture = source;
    if (!dialog.open || offset !== scrollY) return finish();
    clearTimeout(timeout);
    const pieces = fracture(w, h, origin, navigator.hardwareConcurrency <= 4 || performance.now() - started > 220);
    let start: number | undefined;
    const draw = (now: number) => {
      start ??= now;
      const ms = now - start;
      if (!dialog.open || ms >= 950) return finish();
      try {
        paint(ctx, source, pieces, origin, ms);
        if (!canvas.isConnected) {
          document.body.append(canvas);
          canvas.showPopover();
          dialog.classList.replace(styles.waiting, styles.reveal);
          // Keep the page concealed until the native dialog closes, even
          // after releasing the texture and canvas.
          dialog.classList.add(styles.covered);
          dialog.addEventListener('close', () => {
            dialog.classList.remove(styles.covered);
            if (dialog.isConnected && scrollY !== offset && innerHeight === h && document.documentElement.clientWidth === w) {
              window.scrollTo({ top: offset, behavior: 'instant' });
            }
          }, { once: true });
        }
        frame = requestAnimationFrame(draw);
      } catch { finish(); }
    };
    frame = requestAnimationFrame(draw);
  }).catch(() => { if (!signal.aborted) finish(); });
}

