/** A ribbon is a cubic Bézier cross section at each x. Varying the control
 * points along its length folds the mesh without moving the message above it. */
type Band = [number, number, number, number];

function section(x: number, t: number, pulse: number): Band {
  const edge = Math.abs(x * 2 - 1);
  const phase = 9 * x + .6 * Math.sin(t * .68);
  const center = .52 + .062 * Math.sin(phase + t) - .19 * edge * edge;
  const swell = .07 + .18 * edge + pulse;
  return [
    center + swell * Math.sin(phase + 1.1 + t * .64),
    center + swell * 1.45 * Math.sin(phase - t * .85),
    center + swell * 1.65 * Math.sin(phase * 1.32 + 1.8 + t * .53),
    center + swell * Math.sin(phase * 1.5 + 4 - t * .73),
  ];
}

// The row's cubic weights do not change while the canvas is the same size.
type Weights = { u: number; v: number; cubedU: number; cubedV: number };
const weights = (v: number): Weights => {
  const u = 1 - v;
  return { u, v, cubedU: u ** 3, cubedV: v ** 3 };
};
function at([a, b, c, d]: Band, { u, v, cubedU, cubedV }: Weights) {
  return a * cubedU + 3 * b * u * u * v + 3 * c * u * v * v + d * cubedV;
}

export function mountWaves(canvas: HTMLCanvasElement, initiallyPaused?: boolean) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;
  // The docs directory still follows the OS independently. The landing
  // supplies its explicit motion state and updates it through pause().
  const systemMotion = initiallyPaused === undefined ? matchMedia('(prefers-reduced-motion: reduce)') : undefined;
  let visible = false;
  let stopped = initiallyPaused ?? false;
  let frame = 0;
  let last = 0;
  let elapsed = 0;
  let fired = -10;
  let width = 0, height = 0;
  let ink: CanvasGradient;
  let dark = false;
  let columns = 0, rows = 0, dx = 0;
  let lines: { weight: Weights; opacity: number; lineWidth: number }[] = [];
  let dots: { weight: Weights; size: number }[] = [];
  const trails = Array.from({ length: 14 }, (_, n) => weights(((n * 13) % 17) / 17));

  function paint() {
    if (!width || !height) return;
    const t = elapsed * .74;
    const age = elapsed - fired;
    const bands: Band[] = [];
    for (let i = 0; i <= columns; i++) {
      const x = i / columns;
      const distance = Math.abs(x - .5);
      const pulse = age < 1.1 ? .13 * Math.exp(-200 * (distance - age * .64) ** 2) : 0;
      bands.push(section(x, t, pulse));
    }
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    // A fine screen of spaced dots follows the folds, like a waveform display.
    for (const { weight, opacity, lineWidth } of lines) {
      ctx.globalAlpha = opacity * (dark ? 1 : .86);
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      for (let i = 0; i <= columns; i++) {
        ctx.lineTo(i * dx, height * at(bands[i]!, weight));
      }
      ctx.stroke();
    }
    ctx.globalAlpha = dark ? .72 : .56;
    for (const { weight, size } of dots) {
      for (let i = 0; i <= columns; i++) {
        const y = height * at(bands[i]!, weight);
        ctx.fillRect(i * dx, y, size, size);
      }
    }
    // Event trails move from both edges toward the alert. A replay sends
    // a faster wave back out through the same paths.
    ctx.globalAlpha = 1;
    for (let n = 0; n < 14; n++) {
      const direction = n % 2 ? 1 : -1;
      const progress = (elapsed * (.10 + (n % 3) * .024) + n * .382) % 1;
      const weight = trails[n]!;
      ctx.beginPath();
      for (let j = 0; j <= 9; j++) {
        const x = .5 + direction * (.5 - progress * .5 + j * .0025);
        const y = height * at(section(x, t, 0), weight);
        if (j === 0) {
          ctx.arc(x * width, y, n % 3 === 0 ? 3.6 : 2.3, 0, 2 * Math.PI);
          ctx.fill();
          ctx.moveTo(x * width, y);
        } else ctx.lineTo(x * width, y);
      }
      ctx.lineWidth = 1.7;
      ctx.stroke();
    }
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    columns = Math.ceil(width / 6);
    rows = width < 620 ? 42 : 66;
    dx = columns ? width / columns : 0;
    lines = Array.from({ length: rows + 1 }, (_, row) => ({
      weight: weights(row / rows), opacity: .32 + .37 * Math.sin(row / rows * Math.PI), lineWidth: row % 9 === 0 ? 1.2 : .65,
    }));
    dots = [];
    for (let row = -11; row <= rows + 11; row += 2) dots.push({ weight: weights(row / rows), size: row < 0 || row > rows ? 1.1 : 1.5 });
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    dark = document.documentElement.classList.contains('dark');
    ink = ctx.createLinearGradient(0, 0, width, 0);
    ink.addColorStop(0, dark ? '#38fff2' : '#00c9c8');
    ink.addColorStop(.32, dark ? '#59c4ff' : '#219ddc');
    ink.addColorStop(.72, dark ? '#ff6c96' : '#ff3a68');
    ink.addColorStop(1, dark ? '#ff4663' : '#ff5c46');
    paint();
  }

  function tick(now: number) {
    if (now - last >= 1000 / 30 - 1) { // Allow for fractional refresh intervals.
      elapsed += Math.min(64, now - last) / 1000;
      last = now;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const playing = visible && !document.hidden && !stopped && !systemMotion?.matches;
    canvas.dataset.playing = String(playing);
    if (playing) frame = requestAnimationFrame(tick);
  }
  const view = new IntersectionObserver(entries => { visible = !!entries[0]?.isIntersecting; sync(); });
  const size = new ResizeObserver(resize);
  const theme = new MutationObserver(resize);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  size.observe(canvas);
  view.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  systemMotion?.addEventListener('change', sync);
  resize();
  return {
    pulse() { if (!stopped && !systemMotion?.matches) fired = elapsed; },
    pause(value: boolean) { stopped = value; sync(); },
    dispose() {
      cancelAnimationFrame(frame);
      theme.disconnect();
      size.disconnect();
      view.disconnect();
      document.removeEventListener('visibilitychange', sync);
      systemMotion?.removeEventListener('change', sync);
    },
  };
}
