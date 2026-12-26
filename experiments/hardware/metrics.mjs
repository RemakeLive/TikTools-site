export function summary(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  const q = p => sorted[Math.ceil(sorted.length * p) - 1] ?? null;
  return { n: sorted.length, p50: q(.5), p95: q(.95), p99: q(.99), worst: q(1) };
}

// Both targets use premultiplied RGBA. Count pure-transparent regions separately.
export function difference(reference, pixels) {
  if (pixels.length !== reference.length || pixels.length % 4) throw Error('Mismatched backing dimensions');
  let changed = 0, outliers = 0, total = 0, peak = 0, union = 0, overlap = 0, visible = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const a = reference[i + 3] > 8, b = pixels[i + 3] > 8;
    if (a || b) union++;
    if (a && b) overlap++;
    if (b) visible++;
    let max = 0;
    for (let j = i; j < i + 4; j++) {
      const delta = Math.abs(pixels[j] - reference[j]);
      total += delta;
      max = Math.max(max, delta);
    }
    peak = Math.max(peak, max);
    if (max) changed++;
    if (max > 8) outliers++;
  }
  if (!union || !visible) throw Error('Empty output');
  return { visible, changed, outliers, peak, mae: total / pixels.length, silhouetteIoU: overlap / union };
}
