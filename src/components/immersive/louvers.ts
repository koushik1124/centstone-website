import { view } from '@/lib/fragments';
import shared from './stage.module.css';
import styles from './louvers.module.css';

export const capture = view;
type Scene = NonNullable<ReturnType<typeof view>>;

function layer(className: string, parent: HTMLElement) {
  const node = document.createElement('div');
  node.className = className;
  parent.append(node);
  return node;
}

// Reuse the visible bands for the last slice and the single incoming layer.
function paint(scene: Scene, container: HTMLElement, left: number, reuse: boolean) {
  for (const { band, rect } of scene.bands) {
    const slice = reuse ? band : band.cloneNode(true) as HTMLElement;
    slice.style.left = -left + 'px';
    slice.style.top = rect.top - scene.top + 'px';
    container.append(slice);
  }
}

export function flip(source: Scene, destination: Scene, origin: { x: number }, reverse: boolean) {
  const { width, height, top } = destination;
  if (source.width !== width || source.height !== height) return;
  const count = width < 768 ? 4 : width < 1120 ? 5 : 7;
  const stagger = 40;
  const duration = 635;
  const total = duration + (count - 1) * stagger;
  const stage = document.createElement('div');
  stage.className = shared.stage + ' ' + styles.louvers;
  stage.style.top = top + 'px';
  stage.dataset.louvers = '';
  stage.inert = true;
  stage.setAttribute('aria-hidden', 'true');

  const incoming = layer(styles.incoming, stage);
  paint(destination, incoming, 0, true);
  const shade = layer(styles.shade, incoming);
  const panels = Array.from({ length: count }, (_, index) => {
    const left = Math.round(width * index / count);
    const right = Math.round(width * (index + 1) / count);
    const slot = layer(styles.slot, stage);
    const rightHinge = (index % 2 === 1) !== reverse;
    if (rightHinge) slot.classList.add(styles.rightHinge);
    slot.style.left = left + 'px';
    slot.style.width = right - left + 'px';
    const blade = layer(styles.blade, slot);
    paint(source, layer(styles.surface, blade), left, index === count - 1);
    const edge = layer(styles.edge, slot);
    const lighting = layer(styles.lighting, blade);
    // Every center shares the same Y, so horizontal distance gives the same order.
    return { slot, blade, lighting, edge, direction: rightHinge ? -1 : 1,
      distance: Math.abs((left + right) / 2 - origin.x) };
  }).sort((a, b) => a.distance - b.distance);

  const animations: Animation[] = [];
  let timer = 0;
  function finish() {
    clearTimeout(timer);
    stage.remove();
    stage.replaceChildren();
    for (const animation of animations.splice(0)) animation.cancel();
  }
  try {
    document.body.append(stage);
    const camera: KeyframeAnimationOptions = {
      duration: total, easing: 'cubic-bezier(.38,0,.22,1)', fill: 'both',
    };
    animations.push(incoming.animate({ transform: ['scale(.95)', 'scale(1)'] }, camera));
    animations.push(shade.animate({ opacity: [.25, 0] }, camera));
    panels.forEach(({ slot, blade, lighting, edge, direction }, rank) => {
      // Pivot at the back of the 3px rim so adjacent hinges stay in their own slots.
      const pose = (angle: number, depth: number) =>
        `perspective(1400px) translateZ(-${depth + 3}px) rotateY(${direction * angle}deg) translateZ(3px)`;
      const timing: KeyframeAnimationOptions = {
        duration, delay: rank * stagger, fill: 'both', easing: 'cubic-bezier(.42,0,.28,1)',
      };
      const poses = [
        { transform: pose(0, 0) },
        { transform: pose(43, 180), offset: .4 },
        { transform: pose(89, 235) },
      ];
      animations.push(blade.animate(poses, timing));
      // Project the narrow side from the same pivot without making the whole
      // section a preserve-3d subtree. Only the leading edge faces the camera.
      animations.push(edge.animate(poses.map(({ transform, offset }) => ({
        transform: transform + ' rotateY(90deg)',
        offset,
      })), timing));
      animations.push(lighting.animate({ opacity: [0, .8, 1] }, timing));
      animations.push(slot.animate([
        { opacity: 1 }, { opacity: 1, offset: .82 }, { opacity: 0 },
      ], timing));
    });
    void Promise.all(animations.map(animation => animation.finished)).then(finish, finish);
    timer = window.setTimeout(finish, total + 300);
    return finish;
  } catch {
    finish();
  }
}
