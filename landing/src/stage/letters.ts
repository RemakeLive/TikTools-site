import type { Box } from './physics.ts';

const ideograph = /[\u2e80-\u9fff\uff00-\uffef]/;
let ruler: CanvasRenderingContext2D | null | undefined;

function letters(element: Element): DOMRect[] {
  ruler ??= document.createElement('canvas').getContext('2d');
  if (!ruler) return [];
  ruler.font = getComputedStyle(element).font;
  const found: DOMRect[] = [];
  const range = document.createRange();
  const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const node = texts.currentNode;
    const text = node.textContent ?? '';
    for (let i = 0; i < text.length; i++) {
      const letter = text[i]!;
      if (!letter.trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const { left, top, width, height } = range.getBoundingClientRect();
      if (!width) continue;
      const ink = ruler.measureText(letter);
      const baseline = top + (height - ink.fontBoundingBoxAscent - ink.fontBoundingBoxDescent) / 2 + ink.fontBoundingBoxAscent;
      const crest = ideograph.test(letter) ? top + height * .12 : baseline - ink.actualBoundingBoxAscent;
      found.push(new DOMRect(left + 1, crest, width - 2, baseline - crest));
    }
  }
  return found;
}

export function measureShelves(shelves: Iterable<HTMLElement>, frame: DOMRect): Box[] {
  return [...shelves].flatMap((shelf) => {
    const spelled = shelf.dataset.shelf === 'letters';
    const corner = spelled ? 3 : parseFloat(getComputedStyle(shelf).borderTopLeftRadius);
    return (spelled ? letters(shelf) : [shelf.getBoundingClientRect()]).filter(({ width }) => width > 0).map((rect) => ({
      left: rect.left - frame.left,
      right: rect.right - frame.left,
      top: frame.bottom - rect.top,
      bottom: frame.bottom - rect.bottom,
      round: Math.min(corner, rect.width / 2, rect.height / 2),
    }));
  });
}
