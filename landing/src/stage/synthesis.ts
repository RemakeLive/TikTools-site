// Import the classes without Tone's default real-time transport. Playback
// uses the context already unlocked by the visitor's gesture.
import { Gain, OfflineContext, Oscillator } from 'tone/build/esm/classes.js';

type Wave = 'sine' | 'triangle' | 'noise';

function tone(hz: number, seconds: number, level: number, endHz = hz, wave: Wave = 'sine', delay = 0, attack = .002) {
  return { hz, seconds, level, endHz, wave, delay, attack };
}

// Short filtered noise gives each contact a surface. Longer sweeps model friction.
function friction(hz: number, seconds: number, level: number, delay = 0, endHz = hz, attack = .001) {
  return tone(hz, seconds, level, endHz, 'noise', delay, attack);
}

function knock(hz: number, delay = 0) {
  return [
    friction(2150, .032, .2, delay),
    tone(hz, .105, .19, hz * .73, 'sine', delay),
    tone(hz * 2.72, .055, .065, hz * 2.53, 'sine', delay + .002),
  ];
}

function coin(hz: number, decay: number) {
  return [
    friction(3800, .024, .16),
    tone(390, .035, .07, 155),
    tone(hz, decay, .105),
    tone(hz * 1.47, decay * .64, .055),
    tone(hz * 2.38, decay * .32, .032),
    tone(hz * 1.015, decay * .46, .042, hz, 'sine', decay * .19),
  ];
}

function chime(hz: number, delay = 0) {
  return [
    tone(hz, .42, .145, hz, 'sine', delay, .008),
    tone(hz * 2.006, .21, .043, hz * 2, 'sine', delay),
    tone(hz * 3, .085, .021, hz * 3, 'sine', delay),
  ];
}

const effects = {
  bell: [
    friction(2850, .033, .21), tone(880, 1.12, .16), tone(884, .78, .065),
    tone(1791, .54, .062), tone(2374, .32, .04), tone(3620, .12, .026),
  ],
  click: [friction(3200, .026, .24), tone(910, .048, .12, 490), tone(420, .035, .075, 220, 'sine', .016)],
  gulp: [
    tone(330, .105, .18, 108), tone(132, .14, .21, 570, 'sine', .07, .035),
    friction(640, .145, .16, .045, 1250, .026), tone(390, .08, .09, 820, 'sine', .185),
  ],
  rose: [...chime(523), ...chime(659, .078), ...chime(784, .156), ...chime(1046, .25)],
  follow: [...chime(587), ...chime(880, .115)],
  chat: [tone(410, .102, .19, 760, 'sine', 0, .012), tone(720, .156, .15, 1060, 'sine', .078, .014)],
  cartridge: [
    friction(1850, .135, .19, 0, 620, .048), ...knock(178, .078),
    friction(3400, .04, .25, .107), tone(912, .073, .11, 553, 'triangle', .108),
  ],
  tv: [
    ...knock(215), friction(5400, .235, .13, .019, 1300, .03),
    tone(270, .135, .078, 1430, 'sine', .03, .044), ...chime(784, .15),
  ],
  penny: coin(1397, .165), nickel: coin(1661, .19), edge: coin(2093, .125),
  silver: coin(1865, .23), heavy: coin(1047, .255),
  tooth: [friction(2450, .021, .23), tone(1350, .031, .105, 690), tone(305, .05, .14, 204)],
  detent: [...knock(395), friction(3250, .027, .21, .024), tone(1075, .059, .082, 765, 'sine', .025)],
  slide: [friction(610, .29, .25, 0, 2500, .105), tone(177, .24, .06, 345, 'triangle', 0, .091), ...knock(215, .218)],
  start: [...knock(170), tone(85, .34, .102, 252, 'triangle', .018, .11), friction(460, .31, .13, .02, 1580, .1)],
  stop: [tone(213, .188, .11, 62, 'triangle'), friction(1850, .164, .16, 0, 530), ...knock(224, .122)],
  toggle: [friction(2800, .032, .25), tone(730, .051, .135, 350, 'triangle'), ...knock(510, .028)],
  wood: [...knock(312), tone(508, .102, .087), tone(855, .054, .057)],
  lever: [...knock(182), friction(750, .14, .19, .02, 1740, .055), ...knock(340, .128)],
  cable: [friction(1600, .078, .22, 0, 3800), ...knock(195, .043), tone(1245, .054, .086, 630, 'sine', .06)],
  bounce: [tone(425, .205, .19, 94, 'triangle'), tone(175, .123, .104, 344, 'sine', .106), friction(1130, .04, .17)],
  motor: [
    tone(71, .54, .109, 185, 'triangle', 0, .17), tone(142, .52, .078, 370, 'sine', 0, .156),
    tone(284, .43, .046, 740, 'sine', .012, .142), friction(470, .5, .17, 0, 1960, .18),
  ],
  replay: [...chime(392), ...chime(523, .072), ...chime(784, .144)],
};

export type Cue = keyof typeof effects;

// Render one mono timeline once. A coin burst then needs only cheap buffer
// sources, with no synthesis or decoding on the animation path.
export async function synthesize(audio: AudioContext): Promise<Map<Cue, AudioBuffer>> {
  const rate = audio.sampleRate;
  let frames = 0;
  const spans = (Object.keys(effects) as Cue[]).map(cue => {
    const from = frames;
    const duration = Math.max(...effects[cue].map(part => part.delay + part.seconds));
    frames += Math.ceil(duration * rate) + 128;
    return { cue, from, to: frames };
  });
  const context = new OfflineContext(1, frames / rate, rate);
  // Use one repeatable noise buffer for all surface sounds in this render.
  const noise = context.createBuffer(1, frames, rate);
  const data = noise.getChannelData(0);
  let seed = 37;
  for (let i = 0; i < data.length; i++) {
    seed = (seed * 16807) % 2147483647;
    data[i] = seed / 1073741824 - 1;
  }
  const nodes: (Gain | Oscillator)[] = [];
  try {
    for (const { cue, from } of spans) {
      for (const part of effects[cue]) {
        const start = from / rate + part.delay;
        const end = start + part.seconds;
        const gain = new Gain({ context, gain: 0 }).toDestination();
        nodes.push(gain);
        const peak = start + part.attack;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(part.level, peak);
        gain.gain.exponentialRampToValueAtTime(part.level * .25, peak + (end - peak) * .35);
        gain.gain.exponentialRampToValueAtTime(.0001, end);
        gain.gain.setValueAtTime(0, end + 1 / rate);
        if (part.wave === 'noise') {
          const source = context.createBufferSource();
          source.buffer = noise;
          const filter = context.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(part.hz, start);
          filter.frequency.exponentialRampToValueAtTime(part.endHz, end);
          source.connect(filter).connect(gain.input);
          source.start(start, start, part.seconds);
          continue;
        }
        const oscillator = new Oscillator({ context, type: part.wave, frequency: part.hz });
        nodes.push(oscillator);
        oscillator.frequency.setValueAtTime(part.hz, start);
        oscillator.frequency.exponentialRampToValueAtTime(part.endHz, end);
        oscillator.connect(gain).start(start).stop(end);
      }
    }
    const samples = (await context.render()).getChannelData(0);
    const buffers = new Map<Cue, AudioBuffer>();
    for (const { cue, from, to } of spans) {
      const buffer = audio.createBuffer(1, to - from, rate);
      buffer.getChannelData(0).set(samples.subarray(from, to));
      buffers.set(cue, buffer);
    }
    return buffers;
  } finally {
    for (const node of nodes) node.dispose();
    context.dispose();
  }
}
