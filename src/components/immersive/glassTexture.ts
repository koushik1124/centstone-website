// SVG image documents cannot load external resources. Embed only the visible
// page's own assets and the Latin face used by the public pages.
async function inline(url: string, signal: AbortSignal) {
  const response = await fetch(url, { mode: 'same-origin', cache: 'force-cache', signal });
  if (!response.ok) throw new Error('Unavailable page asset');
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function stylesheet(signal: AbortSignal) {
  const rules: string[] = [];
  let font = '';
  for (const sheet of document.styleSheets) {
    if (sheet.disabled) continue;
    for (const rule of sheet.cssRules) {
      if (rule instanceof CSSFontFaceRule) {
        const src = rule.cssText.match(/url\("([^"]*manrope-latin-wght[^"]*)"\)/i)?.[1];
        if (src) font = rule.cssText.replace(src, await inline(new URL(src, sheet.href || location.href).href, signal));
      } else rules.push(rule.cssText);
    }
  }
  if (!font) throw new Error('Missing page font');
  return font + rules.join('\n') + '*{transition:none!important;animation:none!important}';
}

export async function glassTexture(width: number, height: number, signal: AbortSignal) {
  const body = document.createElement('body');
  body.style.cssText = 'position:relative;margin:0;background:white;width:100%;height:100%';
  const style = document.createElement('style');
  body.append(style);
  const work = [stylesheet(signal).then(css => { style.textContent = css; })];

  // Capture in viewport coordinates before showModal changes focus. Unlike
  // louver bands this includes the header and the live job search controls.
  for (const element of document.querySelectorAll<HTMLElement>('body > header, main > section, main > div, body > footer')) {
    const rect = element.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= height || !rect.height) continue;
    const copy = element.cloneNode(true) as HTMLElement;
    Object.assign(copy.style, {
      position: 'absolute', margin: '0', top: rect.top + 'px', left: rect.left + 'px', width: rect.width + 'px',
    });
    copy.querySelectorAll('script,link,source,dialog').forEach(node => node.remove());
    // The portrait layout depends on a filename selector lost on embedding.
    const media = element.querySelector('.services-hero-media');
    const frame = copy.querySelector<HTMLElement>('.services-hero-media');
    if (media && frame) {
      const live = getComputedStyle(media);
      frame.style.left = live.left;
      frame.style.maskImage = live.maskImage;
    }
    const originals = element.querySelectorAll('img');
    copy.querySelectorAll('img').forEach((image, i) => {
      const original = originals[i];
      if (!original.complete || !original.naturalWidth) throw new Error('Image still loading');
      image.removeAttribute('srcset');
      image.removeAttribute('loading');
      work.push(inline(original.currentSrc, signal).then(data => { image.src = data; }));
    });
    copy.querySelectorAll('input').forEach(input => { input.defaultValue = input.value; });
    copy.querySelectorAll('option').forEach(option => { option.defaultSelected = option.selected; });
    const buttons = element.querySelectorAll('button');
    copy.querySelectorAll('button').forEach((button, i) => {
      const live = getComputedStyle(buttons[i]);
      Object.assign(button.style, {
        color: live.color, backgroundColor: live.backgroundColor, borderColor: live.borderColor,
        outline: live.outline, outlineOffset: live.outlineOffset, boxShadow: live.boxShadow,
      });
    });
    body.append(copy);
  }
  await Promise.all(work);
  signal.throwIfAborted();
  const html = new XMLSerializer().serializeToString(body);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <foreignObject width="100%" height="100%">${html}</foreignObject></svg>`;
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await image.decode();
  signal.throwIfAborted();
  const texture = document.createElement('canvas');
  texture.width = width;
  texture.height = height;
  const ctx = texture.getContext('2d');
  if (!ctx) throw new Error('No texture context');
  ctx.drawImage(image, 0, 0);
  return texture;
}
