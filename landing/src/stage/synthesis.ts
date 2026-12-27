import { renderCoin } from './coin-audio.ts';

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
  /** Time to reach endHz. A pluck settles well before its tail dies. */
  glide?: number;
  /** Only spatial accents need a stereo buffer. Impacts pan at playback. */
  pan?: number;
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
const dome: Mode[] = [[1, 1, 1], [2.28, .46, .53], [3.88, .34, .39], [5.62, .16, .17], [8.4, .08, .1]];
const marimba: Mode[] = [[1, 1, 1], [3.98, .26, .34], [9.9, .07, .13]];

// The clapper and its spring recoil are separate from the beating brass.
const bell = (contact: number, decay: number, brightness: number): Effect => ({
  peak: .48,
  parts: [
    noise(contact, .037, 2.35, { q: .8 }), ...louder(.48, wooden(515, .085)),
    ...louder(.52, metal(1220, .05)), ...later(.046, louder(.16, metal(1960, .032))),
    ...modal(1568, decay, dome.map(([ratio, level, tail]) =>
      [ratio, ratio === 1 ? level : level * brightness, tail]), .0016),
    part(3880, .19, .63 * brightness), part(6100, .34, .55 * brightness, { delay: .003 }),
  ],
});
const wooden = (hz: number, seconds = .12): Part[] => [noise(hz * 4, .02, .8, { q: .8 }), ...modal(hz, seconds, bar)];
const metal = (hz: number, seconds = .07): Part[] => [noise(4600, .012, 1.1, { q: .7 }), ...modal(hz, seconds, disc)];
const thud = (hz: number, seconds = .14): Part[] => [part(hz, seconds, 1, { endHz: hz * .62 }), noise(hz * 5, .035, .8, { q: .7 })];
const note = (hz: number, delay: number, seconds = .75): Part[] => later(delay, [
  noise(2600, .012, .28), ...modal(hz, seconds, marimba), part(hz * 2.003, seconds * .8, .16, { attack: .012 }),
]);
// A spring snap in a hollow case, followed by a quieter return of the pawl.
const latch = (hz: number, delay: number): Part[] => [
  noise(3100, .031, 2.8), ...metal(hz, .034), ...louder(.74, wooden(420, .062)),
  noise(680, .068, 2, { q: 1.8, endHz: 3400, attack: .012 }),
  ...later(delay, [noise(1560, .048, 2.8), ...thud(175, .105), ...wooden(310, .076), ...louder(.8, metal(1260, .065))]),
  ...later(delay + .017, louder(.31, metal(2380, .04))),
];
const tooth = (hz: number): Effect => ({ peak: .28, parts: [
  ...metal(hz, .038), ...louder(.68, thud(310, .055)),
  noise(5300, .026, .8, { endHz: 1700 }), ...later(.008, louder(.44, wooden(670, .03))),
] });

const bubble = (hz: number, delay: number, seconds = .12): Part[] => later(delay, [
  noise(2200, .018, .35), part(hz * .55, .05, .34, { endHz: hz * .32 }),
  part(hz, seconds, 1, { endHz: hz * 1.94, glide: seconds * .36, attack: .006 }),
  part(hz * 2.02, seconds * .6, .21, { endHz: hz * 3.7, glide: seconds * .32, attack: .005 }),
]);

// A few short, off-centre partials give the glass its width. Keep the
// fundamental centred so the cue still reads on a single phone speaker.
const crystal = (hz: number, delay: number, level: number, pan: number): Part[] => later(delay, [
  part(hz * 1.018, .78, level, { endHz: hz, glide: .018, attack: .005 }),
  part(hz * 1.004, .58, level * .4, { attack: .014, pan }),
  part(hz * 2.64, .25, level * .28, { pan: -pan }),
  part(hz * 4.51, .15, level * .16, { pan }),
  noise(4800, .025, level * .48),
]);
const sparkle = (delay: number): Part[] => later(delay, [
  part(5920, .39, .19, { pan: -.54 }), part(5870, .24, .1, { pan: .47 }),
  part(4380, .34, .15, { delay: .046, pan: .58 }),
  part(5280, .22, .12, { delay: .13, pan: -.42 }),
  part(3710, .36, .09, { delay: .218, pan: .5 }),
]);

// A yielding surface rounds off the first few milliseconds. A coin
// touching it retains a short rim vibration within the same voice.
const petal: Part[] = [
  noise(1220, .115, 1.35, { endHz: 630, attack: .008 }),
  noise(2880, .083, .62, { delay: .012, attack: .014, q: 1.7 }),
  part(262, .074, .28, { endHz: 174, attack: .005 }),
];
const rubber: Part[] = [
  noise(740, .072, .87, { attack: .004, endHz: 400 }),
  part(204, .14, .85, { endHz: 266, attack: .006, glide: .046 }),
  part(415, .077, .24, { endHz: 506, attack: .008 }),
];
const drop: Part[] = [
  noise(930, .074, .88, { attack: .004 }),
  part(458, .103, .76, { endHz: 642, glide: .036, attack: .006 }),
  part(226, .082, .46, { endHz: 145, attack: .006 }),
];
const cushioned = (parts: Part[]): Effect => ({ peak: .4, parts: [
  ...parts, noise(1640, .042, .63, { attack: .003 }),
  part(1420, .048, .24, { attack: .003 }), part(2480, .035, .14, { attack: .003 }),
] });
const grain = (hz: number, level: number, q = 1) => noise(hz, 1.3, level, { steady: true, q });

const effects = {
  bell: bell(6400, 2.3, .9), bellRim: bell(7200, 1.85, 1.2), bellSoft: bell(4300, 1.5, .52),
  gulp: { peak: .48, parts: [
    noise(440, .19, 1.6, { endHz: 2350, attack: .092, q: 2 }),
    part(320, .16, .62, { endHz: 96, attack: .028 }),
    ...bubble(285, .09, .16), ...louder(.72, bubble(410, .14, .125)), ...louder(.45, bubble(340, .26, .11)),
  ] },
  rose: { peak: .46, parts: [
    ...louder(.76, note(523.25, 0, .5)), noise(8900, .53, .83, { endHz: 3400, attack: .12, pan: -.32 }),
    noise(2400, .42, .59, { endHz: 7300, attack: .088, pan: .4 }),
    ...crystal(784, .082, .8, -.42), ...crystal(1318.5, .171, .62, .46),
    ...crystal(1046.5, .255, .92, -.22), ...sparkle(.18),
    ...crystal(2093, .44, .23, .53), ...louder(.47, sparkle(.473)),
  ] },
  follow: { peak: .49, parts: [
    ...thud(155, .21), ...later(.23, louder(.91, thud(142, .22))),
    part(110, .33, .68, { attack: .025 }), part(220, .26, .3, { attack: .02 }),
    part(305, .44, .87, { endHz: 587.33, glide: .116, attack: .045 }),
    part(609, .36, .22, { endHz: 1174.66, glide: .118, attack: .05, pan: -.36 }),
    ...crystal(880, .143, .96, .48), ...crystal(1174.66, .343, .42, -.4),
  ] },
  chat: { peak: .43, parts: [
    ...bubble(428, 0, .115), ...louder(.84, bubble(563, .082, .135)),
    ...louder(.45, bubble(296, .153, .14)), ...louder(.22, bubble(382, .208, .11)),
    part(868, .29, .14, { delay: .091, pan: .42 }),
  ] },
  winner: { peak: .48, parts: [
    ...thud(184, .28), noise(5700, .19, 1.3), ...note(392, 0),
    ...crystal(587.33, .085, .9, -.4), ...crystal(784, .18, .8, .44),
    ...crystal(1174.66, .31, .67, -.35), ...sparkle(.32),
    part(293.66, 1.18, .64, { delay: .175, attack: .055 }),
    part(784, 1.25, .72, { delay: .3, attack: .078 }),
    part(1569, .82, .27, { delay: .36, attack: .09, pan: .58 }),
  ] },
  replay: { peak: .42, parts: [
    noise(900, .2, .64, { endHz: 3600, attack: .12, q: 1.6 }), ...note(392, .06), ...crystal(783.99, .16, .72, .35),
  ] },
  cartridge: { peak: .55, parts: [
    noise(1500, .16, .55, { endHz: 2900, attack: .06, q: 1.4 }), ...later(.085, thud(165)),
    ...later(.093, latch(1480, .042)), ...later(.168, louder(.23, wooden(580))),
  ] },
  tv: { peak: .45, parts: [
    ...louder(.9, metal(980, .05)), ...thud(140, .12), noise(6800, .32, .72, { attack: .02, q: .6, delay: .02 }),
    noise(3200, .165, .6, { delay: .072, q: .48, pan: -.32 }),
    noise(5900, .15, .42, { delay: .12, q: .88, pan: .5 }),
    part(60, .45, .42, { attack: .045, delay: .032 }),
    part(180, .22, .3, { endHz: 1150, attack: .05, delay: .02 }), ...louder(.5, note(783.99, .13, .8)), ...louder(.35, note(1174.66, .2, .8)),
  ] },
  tooth: tooth(1720), toothSoft: tooth(1610), toothBright: tooth(1850),
  detent: { peak: .36, parts: [...metal(2350, .04), ...later(.011, louder(.6, metal(1650, .05))), ...louder(.4, thud(260, .05))] },
  slide: { peak: .3, parts: [
    ...louder(.45, wooden(420, .08)),
    noise(700, .42, 1.95, { endHz: 2300, attack: .16, q: 1.2 }), noise(3800, .34, .53, { endHz: 5200, attack: .14, q: 2 }),
    ...[.034, .092, .137, .172, .202, .237, .281].map(delay => noise(1260, .056, 1.15, { delay, q: 5 })),
    ...later(.327, louder(.68, latch(1160, .038))),
  ] },
  seat: { peak: .5, parts: [...thud(125, .2), ...wooden(290, .1), ...later(.014, louder(.4, metal(1320, .08)))] },
  start: { peak: .45, parts: [...metal(1180, .06), ...thud(150, .16), noise(420, .34, .6, { endHz: 1300, attack: .1, q: 1.4 })] },
  stop: { peak: .4, parts: [
    noise(1500, .18, .5, { endHz: 420, attack: .004, q: 1.6 }), ...later(.1, thud(135)), ...later(.106, louder(.6, metal(1050, .06))),
  ] },
  toggle: { peak: .42, parts: latch(1900, .047) },
  wood: { peak: .48, parts: [...wooden(410), ...louder(.4, thud(170, .08))] },
  lever: { peak: .48, parts: [
    noise(1300, .1, .4, { endHz: 2400, attack: .04, q: 1.8 }), ...latch(1350, .078), ...later(.109, louder(.4, thud(118, .13))),
  ] },
  cable: { peak: .5, parts: [
    noise(2200, .07, .5, { endHz: 4200, attack: .025 }), ...later(.05, thud(185, .1)), ...later(.054, metal(2050, .055)),
  ] },
  petal: { peak: .4, parts: petal }, petalCoin: cushioned(petal),
  rubber: { peak: .4, parts: rubber }, rubberCoin: cushioned(rubber),
  drop: { peak: .4, parts: drop }, dropCoin: cushioned(drop),
  motor: { peak: .42, parts: [
    ...latch(1180, .056), part(58, .75, 1, { endHz: 172, wave: 'triangle', attack: .22 }), part(116.6, .7, .55, { endHz: 345, attack: .22 }),
    noise(1200, .62, 1.2, { endHz: 6100, attack: .28, q: .8 }),
    part(291, .6, .2, { endHz: 860, attack: .2 }), noise(500, .7, .8, { endHz: 1700, attack: .24, q: 1.8 }),
  ] },
  /** Loops under the turning gears; playback follows their speed. */
  whir: { peak: .3, loop: true, parts: [
    part(80, 1.3, .48, { steady: true, wave: 'triangle' }), part(160, 1.3, .27, { steady: true }),
    part(322, 1.3, .14, { steady: true }), part(319, 1.3, .07, { steady: true }),
    noise(7100, 1.3, .33, { steady: true, q: 1.8 }),
    // A slightly uneven rotating brush. Crossfade through a whole turn.
    ...Array.from({ length: 23 }, (_, i) => noise(1480 + i % 4 * 230, .082, .52 + i % 3 * .18, {
      delay: i / 19, attack: .009, endHz: 4600, q: 1.3,
    })),
    noise(620, 1.3, 1.1, { steady: true, q: 1.6 }), noise(2400, 1.3, .3, { steady: true, q: 2 }),
  ] },
  rub: { peak: .32, loop: true, parts: [grain(285, 1.3), grain(710, .6, 2.4), grain(1320, .14)] },
  rustle: { peak: .31, loop: true, parts: [
    grain(1560, .65), grain(3420, .36), grain(750, .65),
    ...[.05, .12, .19, .35, .384, .56, .82, .94, 1.11].map(delay =>
      noise(2660, .097, .7, { delay, endHz: 1380, attack: .018 })),
  ] },
  scrape: { peak: .33, loop: true, parts: [grain(560, .9), grain(1450, .75), grain(2920, .5, 4), grain(4360, .27, 5)] },
  rim: { peak: .36, loop: true, parts: [
    grain(410, .65), grain(1200, .45),
    ...Array.from({ length: 19 }, (_, i) => noise(1740 + i % 3 * 180, .056, .8 + i % 2 * .3, {
      delay: i / 15, q: 2.6, attack: .005,
    })),
  ] },
} satisfies Record<string, Effect>;

const coinCues = ['single', 'stack', 'pour'] as const;
export type Cue = keyof typeof effects | typeof coinCues[number];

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
  const channels = effect.parts.some(p => p.pan) ? 2 : 1;
  const context = new OfflineAudioContext(channels, Math.ceil(rate * length), rate);
  for (const { hz, endHz, seconds, level, wave, delay: start, attack, q, steady, glide, pan } of effect.parts) {
    const end = start + seconds;
    const gain = context.createGain();
    if (pan && typeof context.createStereoPanner === 'function') {
      const position = context.createStereoPanner();
      position.pan.value = pan;
      gain.connect(position).connect(context.destination);
    } else gain.connect(context.destination);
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
    oscillator.frequency.exponentialRampToValueAtTime(endHz, start + (glide ?? seconds));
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
  // Share a single gain across both channels to preserve the stereo image.
  const tracks = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
  let peak = 1e-6;
  for (const samples of tracks) {
    for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]!));
  }
  const scale = effect.peak / peak;
  for (const samples of tracks) {
    for (let i = 0; i < samples.length; i++) samples[i]! *= scale;
  }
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
  // Render at the analysis rate. Web Audio resamples at playback, including
  // on 44.1 kHz devices. Yield between profiles during the first opt-in.
  async function coins(): Promise<void> {
    for (const cue of coinCues) {
      await new Promise(resolve => setTimeout(resolve, 0));
      const samples = renderCoin(cue, 491);
      const buffer = audio.createBuffer(1, samples.length, 48000);
      buffer.copyToChannel(samples, 0);
      bank.set(cue, buffer);
    }
  }
  await Promise.all([worker(), worker(), worker(), coins()]);
  return bank;
}
