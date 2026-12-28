// Only visible section bands are painted. The live route, header and form
// controls always stay in React's tree. No pixels or field values are read.
function visualCopy(node: Node): Node | null {
  if (node.nodeType === Node.TEXT_NODE) return node.cloneNode();
  if (!(node instanceof Element) || node.matches(
    'script, style, link, template, noscript, dialog, source, .waiting, .pending, [hidden]'
  )) return null;

  // Never clone live controls. Preserve only their empty layout boxes.
  if (node.matches('input, textarea, select, [contenteditable]')) {
    const blank = document.createElement('div');
    const { width, height } = node.getBoundingClientRect();
    blank.style.cssText = `width:${width}px;height:${height}px;border:1px solid #626262;background:white`;
    return blank;
  }

  const copy = node.cloneNode(false) as Element;
  copy.removeAttribute('id');
  copy.removeAttribute('autofocus');
  if (copy instanceof HTMLImageElement && node instanceof HTMLImageElement) {
    copy.removeAttribute('srcset');
    copy.loading = 'eager';
    if (node.currentSrc) copy.src = node.currentSrc;
  }
  if (copy instanceof HTMLElement) {
    if (node.matches('.sector-photo, .explorer-stage') && node.parentElement) {
      const offset = node.getBoundingClientRect().top - node.parentElement.getBoundingClientRect().top;
      copy.style.position = 'relative';
      copy.style.top = offset + 'px';
    }
    if (node.matches('.incoming, .revealing')) copy.style.opacity = getComputedStyle(node).opacity;
  }
  for (const child of node.childNodes) {
    const part = visualCopy(child);
    if (part) copy.appendChild(part);
  }
  return copy;
}

function box(left: number, top: number, width: number, height: number) {
  const element = document.createElement('div');
  element.style.cssText = `position:absolute;overflow:clip;left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
  return element;
}

export function view() {
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  const top = Math.max(0, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0);
  const bands = [];
  for (const element of document.querySelectorAll<HTMLElement>('main > :not(script,style,link), body > footer')) {
    const rect = element.getBoundingClientRect();
    if (!rect.height || rect.bottom <= top || rect.top >= height) continue;
    const source = visualCopy(element);
    if (!(source instanceof HTMLElement)) continue;
    // Preserve the original containing block for centered, max-width frames.
    const band = box(0, rect.top, width, rect.height);
    band.append(source);
    bands.push({ band, rect });
  }
  if (!bands.length || height <= top) return null;
  return { bands, width, height, top };
}

type View = NonNullable<ReturnType<typeof view>>;

export function layer(scene: View, tiled: boolean, top: number) {
  const { width, height, bands } = scene;
  const columns = tiled ? (width < 768 ? 3 : 6) : 1;
  const rows = tiled ? 4 : 1;
  const plane = box(0, top, width, height - top);
  plane.style.background = tiled ? '' : 'white';
  for (let y = 0; y < rows; y++) {
    const start = Math.round((height - top) * y / rows);
    const end = Math.round((height - top) * (y + 1) / rows);
    for (let x = 0; x < columns; x++) {
      const left = Math.round(width * x / columns);
      const right = Math.round(width * (x + 1) / columns);
      const tile = box(left, start, right - left, end - start);
      tile.style.background = 'white';
      for (const { band, rect } of bands) {
        if (rect.top >= top + end || rect.bottom <= top + start) continue;
        const piece = band.cloneNode(true) as HTMLElement;
        piece.style.left = -left + 'px';
        piece.style.top = rect.top - top - start + 'px';
        tile.append(piece);
      }
      plane.append(tile);
    }
  }
  return plane;
}

export function animateWave(plane: HTMLElement, back: boolean) {
  const columns = plane.childElementCount / 4;
  const mobile = columns === 3;
  const total = mobile ? (back ? 490 : 430) : (back ? 650 : 550);
  const stagger = Math.round(total * 0.53);

  return Array.from(plane.children, (tile, i) => {
    const x = i % columns;
    const y = Math.floor(i / columns) - 1.5;
    // The two center rows lead the wave like the tip of the brand arrow.
    const phase = (x + Math.abs(y) - 0.5) / columns;
    const dx = (mobile ? 6 : 10) + (mobile ? 3 : 6) * phase;
    const pose = {
      transform: `translate(${dx}px, ${y * (mobile ? 3 : 5)}px) rotate(${y * (mobile ? 0.38 : 0.72)}deg)`,
      opacity: 0,
    };
    const rest = { transform: 'none', opacity: 1 };
    // Compress the translucent interval so successive headlines rarely overlap.
    const frames = [rest, { opacity: 0.96, offset: 0.28 }, { opacity: 0.04, offset: 0.72 }, pose];
    return tile.animate(frames, {
      direction: back ? 'reverse' : 'normal',
      duration: total - stagger,
      delay: Math.round((back ? 1 - phase : phase) * stagger),
      easing: 'cubic-bezier(.42,0,.58,1)',
      fill: 'both',
    });
  });
}
