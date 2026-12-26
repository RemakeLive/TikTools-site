import type { Box } from './engine/physics.ts';

// Rasterize the existing heading once per layout, at collision resolution.
// Each run of ink becomes a rounded shelf across the depth of the pit.
function letters(element: Element): DOMRect[] {
  const bounds = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const cell = Math.max(3, Math.round(parseFloat(style.fontSize) / 16));
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(bounds.width / cell) + 2;
  canvas.height = Math.ceil(bounds.height / cell) + 2;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return [bounds];
  context.scale(1 / cell, 1 / cell);
  const range = document.createRange();
  const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const node = texts.currentNode;
    const font = getComputedStyle(node.parentElement!);
    context.font = font.font || `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
    let offset = 0;
    for (const letter of node.textContent ?? '') {
      range.setStart(node, offset);
      offset += letter.length;
      if (!letter.trim()) continue;
      range.setEnd(node, offset);
      const { left, top, width, height } = range.getBoundingClientRect();
      if (!width) continue;
      const ink = context.measureText(letter);
      const ascent = ink.fontBoundingBoxAscent ?? parseFloat(font.fontSize) * .8;
      const descent = ink.fontBoundingBoxDescent ?? parseFloat(font.fontSize) * .2;
      const baseline = top + (height + ascent - descent) / 2;
      context.fillText(letter, left - bounds.left + cell, baseline - bounds.top + cell);
    }
  }

  const { width, height } = canvas;
  let pixels: Uint8ClampedArray;
  try {
    pixels = context.getImageData(0, 0, width, height).data;
  } catch {
    // Canvas readback can be disabled by privacy settings.
    return [bounds];
  }
  const found: DOMRect[] = [];
  for (let y = 0; y < height; y++) {
    let start = -1;
    for (let x = 0; x <= width; x++) {
      if (x < width && pixels[4 * (y * width + x) + 3]! > 80) {
        if (start < 0) start = x;
      } else if (start >= 0) {
        found.push(new DOMRect(bounds.left + (start - 1) * cell, bounds.top + (y - 1) * cell, (x - start) * cell, cell));
        start = -1;
      }
    }
  }
  return found.length ? found : [bounds];
}

export function measureShelves(shelves: Iterable<HTMLElement>, frame: DOMRect): Box[] {
  return [...shelves].flatMap((shelf) => {
    const spelled = shelf.dataset.shelf === 'letters';
    const corner = spelled ? 3 : parseFloat(getComputedStyle(shelf).borderTopLeftRadius) || 0;
    return (spelled ? letters(shelf) : [shelf.getBoundingClientRect()]).filter(({ width }) => width > 0).map((rect) => ({
      left: rect.left - frame.left,
      right: rect.right - frame.left,
      top: frame.bottom - rect.top,
      bottom: frame.bottom - rect.bottom,
      round: Math.min(corner, rect.width / 2, rect.height / 2),
    }));
  });
}
