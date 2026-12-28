type Sample = { boundingClientRect: { height: number }; intersectionRect: { height: number } };

/** The observer watches just the demo window. A smooth scroll can batch several crossings. */
export function demoInView(samples: readonly Sample[], viewportHeight: number): boolean {
  const latest = samples.at(-1);
  if (!latest) return false;
  const available = Math.min(viewportHeight, latest.boundingClientRect.height);
  return available > 0 && latest.intersectionRect.height >= .85 * available;
}
