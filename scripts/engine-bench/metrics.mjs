export function timings(frames) {
  const summary = {};
  for (const key of ['update', 'render', 'present', 'submit', 'fenceWait', 'total', 'gpu', 'interval']) {
    const series = frames.map(frame => frame[key]).filter(Number.isFinite).sort((a, b) => a - b);
    summary[key] = series.length ? [.5, .95, .99].map(q => +series[Math.ceil(q * series.length) - 1].toFixed(3)) : null;
  }
  return summary;
}

export function cpuDelta(before, after) {
  const ms = {};
  for (const { id, type, cpuTime } of after) {
    const process = before.find(p => p.id === id && p.type === type);
    if (process) ms[type] = (ms[type] ?? 0) + 1000 * (cpuTime - process.cpuTime);
  }
  return ms;
}

export function verify(a, b) {
  function inputs({ env, meta, drawingBuffer, captures, signatures }) {
    return [env.adapter, env.css, env.backing, env.dpr, env.samples, env.lightweight, env.shadowSize,
      meta.machine, meta.gifts, drawingBuffer, signatures, captures.map(c => [c.target, c.hash])];
  }
  if (JSON.stringify(inputs(a)) !== JSON.stringify(inputs(b))) throw Error('Mismatched input or render configuration');
  const work = result => result.frames.map(f => [f.target, f.color.triangles, f.shadow.triangles]);
  if (JSON.stringify(work(a)) !== JSON.stringify(work(b))) console.warn('Submitted triangle counts differ. Check captures.');
}
