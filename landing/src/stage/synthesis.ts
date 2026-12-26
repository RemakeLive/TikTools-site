type Wave = 'sine' | 'triangle' | 'noise';

interface Part {
  hz: number;
  endHz: number;
  /** Time to fall by 60 dB, or the whole length of a steady part. */
  seconds: number;
  level: number;
  wave: Wave;
  delay: number;
  attack: number;
  /** Sharpness of the band of filtered noise. */
  q: number;
  steady?: boolean;
}

interface Effect { peak: number; parts: Part[]; loop?: boolean }

const part = (hz: number, seconds: number, level: number, more: Partial<Part> = {}): Part =>
  ({ hz, endHz: hz, seconds, level, wave: 'sine', delay: 0, attack: .0015, q: 1, ...more });
const noise = (hz: number, seconds: number, level: number, more: Partial<Part> = {}): Part =>
  part(hz, seconds, level, { wave: 'noise', attack: .0008, ...more });
const later = (delay: number, parts: Part[]): Part[] => parts.map(each => ({ ...each, delay: each.delay + delay }));
const louder = (by: number, parts: Part[]): Part[] => parts.map(each => ({ ...each, level: each.level * by }));

/** A struck body rings at its own inharmonic modes; the higher ones die sooner. */
type Mode = readonly [ratio: number, level: number, decay: number];
const modal = (hz: number, seconds: number, modes: readonly Mode[], beat = 0): Part[] => modes.flatMap(([ratio, level, decay]) => {
  const ring = (pitch: number, share: number) => part(pitch, seconds * decay, level * share, { attack: .0008 });
  return beat ? [ring(hz * ratio, .6), ring(hz * ratio * (1 + beat), .4)] : [ring(hz * ratio, 1)];
});

const disc: Mode[] = [[1, 1, 1], [1.73, .7, .8], [2.33, .5, .62], [3.91, .28, .38], [4.11, .22, .34]];
const bar: Mode[] = [[1, 1, 1], [2.76, .42, .5], [5.4, .18, .26]];
const dome: Mode[] = [[1, 1, 1], [2.32, .62, .62], [4.25, .4, .36], [6.63, .24, .2], [9.38, .12, .1]];
const marimba: Mode[] = [[1, 1, 1], [3.98, .26, .34], [9.9, .07, .13]];

// The metal, the initial scrape and the body it lands on have separate decays.
// Damp the bright edge first, so a shower of coins doesn't mask the next attack.
const coin = (hz: number, seconds: number): Effect => ({
  peak: .46,
  parts: [
    noise(hz * 2.5, .013, .76, { q: .7 }), part(420, .045, .4, { endHz: 240 }),
    ...louder(.32, wooden(340, .065)), ...modal(hz, seconds, disc, .004),
  ],
});
// The same dome struck near its rim, on its shoulder, or lightly on the side.
// Keep its fundamental while changing the mallet transient and higher modes.
const bell = (contact: number, decay: number, brightness: number): Effect => ({
  peak: .45,
  parts: [
    noise(contact, .016, .6), part(520, .035, .5, { endHz: 350 }),
    ...modal(1568, decay, dome.map(([ratio, level, tail]) =>
      [ratio, ratio === 1 ? level : level * brightness, tail]), .0022),
  ],
});
const wooden = (hz: number, seconds = .12): Part[] => [noise(hz * 4, .02, .8, { q: .8 }), ...modal(hz, seconds, bar)];
const metal = (hz: number, seconds = .07): Part[] => [noise(4600, .012, 1.1, { q: .7 }), ...modal(hz, seconds, disc)];
const thud = (hz: number, seconds = .14): Part[] => [part(hz, seconds, 1, { endHz: hz * .62 }), noise(hz * 5, .035, .8, { q: .7 })];
const note = (hz: number, delay: number, seconds = .75): Part[] => later(delay, [
  noise(2600, .012, .28), ...modal(hz, seconds, marimba), part(hz * 2.003, seconds * .8, .16, { attack: .012 }),
]);
const tooth = (hz: number): Effect => ({ peak: .3, parts: [...metal(hz, .045), ...louder(.5, thud(310, .04))] });
/** A rising resonance is what makes a bubble sound like one. */
const bubble = (hz: number, delay: number, seconds = .12): Part[] => later(delay, [
  part(hz, seconds, 1, { endHz: hz * 1.9, attack: .006 }), part(hz * 2.02, seconds * .6, .2, { endHz: hz * 3.7, attack: .006 }),
]);

const effects = {
  bell: bell(6400, 2.3, .9), bellRim: bell(7200, 1.85, 1.2), bellSoft: bell(4300, 1.5, .52),
  gulp: { peak: .55, parts: [
    part(290, .16, 1, { endHz: 92, attack: .008 }), noise(520, .2, 1.1, { endHz: 1300, delay: .05, attack: .05, q: 3 }),
    ...bubble(170, .11, .16), ...louder(.55, bubble(330, .21, .1)),
  ] },
  rose: { peak: .5, parts: [
    ...note(523.25, 0), ...note(659.25, .075), ...note(783.99, .15), ...note(1046.5, .225, 1.1), ...louder(.3, note(1567.98, .3, .9)),
  ] },
  follow: { peak: .5, parts: [...note(587.33, 0), ...note(880, .11, 1), ...louder(.3, note(1174.66, .11, .8))] },
  chat: { peak: .48, parts: [...bubble(420, 0, .11), ...louder(.8, bubble(640, .085, .15))] },
  replay: { peak: .48, parts: [
    noise(900, .2, .5, { endHz: 3600, attack: .12, q: 1.6 }), ...note(392, .06), ...note(587.33, .13), ...note(783.99, .2, .9),
  ] },
  cartridge: { peak: .55, parts: [
    noise(1500, .16, .55, { endHz: 2900, attack: .06, q: 1.4 }), ...later(.085, thud(165)),
    ...later(.093, metal(1480)), ...later(.12, louder(.45, metal(2150, .05))),
  ] },
  tv: { peak: .45, parts: [
    ...louder(.9, metal(980, .05)), ...thud(140, .12), noise(6800, .26, .42, { attack: .02, q: .6, delay: .02 }),
    part(180, .22, .3, { endHz: 1150, attack: .05, delay: .02 }), ...louder(.5, note(783.99, .13, .8)), ...louder(.35, note(1174.66, .2, .8)),
  ] },
  penny: coin(2480, .3), nickel: coin(2210, .36), edge: coin(2930, .24), silver: coin(2690, .42), heavy: coin(1870, .46),
  tooth: tooth(1720), toothSoft: tooth(1610), toothBright: tooth(1850),
  detent: { peak: .36, parts: [...metal(2350, .04), ...later(.011, louder(.6, metal(1650, .05))), ...louder(.4, thud(260, .05))] },
  slide: { peak: .3, parts: [
    noise(700, .42, 1, { endHz: 2300, attack: .16, q: 1.2 }), noise(3800, .34, .25, { endHz: 5200, attack: .14, q: 2 }),
  ] },
  seat: { peak: .5, parts: [...thud(125, .2), ...wooden(290, .1), ...later(.014, louder(.4, metal(1320, .08)))] },
  start: { peak: .45, parts: [...metal(1180, .06), ...thud(150, .16), noise(420, .34, .6, { endHz: 1300, attack: .1, q: 1.4 })] },
  stop: { peak: .4, parts: [
    noise(1500, .18, .5, { endHz: 420, attack: .004, q: 1.6 }), ...later(.1, thud(135)), ...later(.106, louder(.6, metal(1050, .06))),
  ] },
  toggle: { peak: .42, parts: [...metal(1900, .035), ...later(.032, metal(2380, .04)), ...later(.032, louder(.5, thud(280, .05)))] },
  wood: { peak: .48, parts: [...wooden(410), ...louder(.4, thud(170, .08))] },
  lever: { peak: .48, parts: [
    noise(1300, .1, .4, { endHz: 2400, attack: .04, q: 1.8 }), ...metal(1350, .04), ...later(.075, thud(160, .13)), ...later(.078, wooden(330, .1)),
  ] },
  cable: { peak: .5, parts: [
    noise(2200, .07, .5, { endHz: 4200, attack: .025 }), ...later(.05, thud(185, .1)), ...later(.054, metal(2050, .055)),
  ] },
  bounce: { peak: .5, parts: [
    part(210, .24, 1, { endHz: 430, attack: .003 }), part(424, .13, .3, { endHz: 850 }), noise(1100, .025, .6),
  ] },
  motor: { peak: .42, parts: [
    ...metal(1180, .05), part(58, .75, 1, { endHz: 172, wave: 'triangle', attack: .22 }), part(116.6, .7, .55, { endHz: 345, attack: .22 }),
    part(291, .6, .2, { endHz: 860, attack: .2 }), noise(500, .7, .8, { endHz: 1700, attack: .24, q: 1.8 }),
  ] },
  /** Loops under the turning gears; playback follows their speed. */
  whir: { peak: .3, loop: true, parts: [
    part(98, 1.3, .7, { steady: true, wave: 'triangle' }), part(147, 1.3, .35, { steady: true }), part(294, 1.3, .22, { steady: true }),
    noise(620, 1.3, 1.1, { steady: true, q: 1.6 }), noise(2400, 1.3, .3, { steady: true, q: 2 }),
  ] },
} satisfies Record<string, Effect>;

export type Cue = keyof typeof effects;

const FADE = .004;
const SEAM = .3;

/** The tail beyond the loop fades into its head, so the repeat has no edge. */
function seamless(samples: Float32Array, rate: number): Float32Array<ArrayBuffer> {
  const seam = Math.round(SEAM * rate);
  const loop = new Float32Array(samples.subarray(0, samples.length - seam));
  for (let i = 0; i < seam; i++) {
    const t = i / seam * Math.PI / 2;
    loop[i] = loop[i]! * Math.sin(t) + samples[loop.length + i]! * Math.cos(t);
  }
  return loop;
}

type Random = () => number;
const seeded = (seed: number): Random => () => (seed = seed * 16807 % 2147483647) / 2147483647;

/** Two seconds of repeatable noise, shared by every surface sound. */
function whiteNoise(audio: AudioContext, random: Random): AudioBuffer {
  const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = random() * 2 - 1;
  return buffer;
}

async function render(audio: AudioContext, effect: Effect, hiss: AudioBuffer, random: Random): Promise<AudioBuffer> {
  const rate = audio.sampleRate;
  const length = Math.max(...effect.parts.map(({ delay, seconds }) => delay + seconds)) + (effect.loop ? 0 : FADE);
  const context = new OfflineAudioContext(1, Math.ceil(rate * length), rate);
  for (const { hz, endHz, seconds, level, wave, delay: start, attack, q, steady } of effect.parts) {
    const end = start + seconds;
    const gain = context.createGain();
    gain.connect(context.destination);
    if (steady) gain.gain.setValueAtTime(level, start);
    else {
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(level, start + attack);
      gain.gain.exponentialRampToValueAtTime(level * .001, end);
      gain.gain.linearRampToValueAtTime(0, end + FADE);
    }
    const until = steady ? end : end + FADE;
    if (wave === 'noise') {
      const source = context.createBufferSource();
      source.buffer = hiss;
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = q;
      filter.frequency.setValueAtTime(hz, start);
      filter.frequency.exponentialRampToValueAtTime(endHz, end);
      source.connect(filter).connect(gain);
      source.start(start, random() * 1.9);
      source.stop(until);
      continue;
    }
    const oscillator = context.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(hz, start);
    oscillator.frequency.exponentialRampToValueAtTime(endHz, end);
    oscillator.connect(gain);
    oscillator.start(start);
    oscillator.stop(until);
  }
  let buffer = await context.startRendering();
  if (effect.loop) {
    const loop = seamless(buffer.getChannelData(0), rate);
    buffer = audio.createBuffer(1, loop.length, rate);
    buffer.copyToChannel(loop, 0);
  }
  const samples = buffer.getChannelData(0);
  let peak = 1e-6;
  for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]!));
  const scale = effect.peak / peak;
  for (let i = 0; i < samples.length; i++) samples[i]! *= scale;
  return buffer;
}

// Only build a few graphs at once. Each offline render yields to the page and
// the resulting mono buffer is reused directly by every strike of that type.
export async function synthesize(audio: AudioContext): Promise<Map<Cue, AudioBuffer>> {
  const hiss = whiteNoise(audio, seeded(37));
  const cues = Object.entries(effects) as [Cue, Effect][];
  const bank = new Map<Cue, AudioBuffer>();
  const pending = cues.entries();
  async function worker(): Promise<void> {
    for (const [index, [cue, effect]] of pending) {
      bank.set(cue, await render(audio, effect, hiss, seeded(index + 1)));
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  return bank;
}
