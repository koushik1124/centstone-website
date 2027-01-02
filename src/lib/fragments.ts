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
