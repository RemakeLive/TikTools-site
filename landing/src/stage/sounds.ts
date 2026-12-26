import { ref, readonly } from 'vue';
import type { Cue } from './synthesis.ts';

let speaker: AudioContext | undefined;
const audioConstructor = (): typeof AudioContext | undefined =>
  window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

export const supported = (): boolean => typeof window !== 'undefined' && Boolean(audioConstructor());
let buffers: Map<Cue, AudioBuffer> | undefined;
export type Part = 'bell' | 'horn' | 'gears' | 'screen' | 'timer' | 'tray';
type Scene = 'landing' | 'cabinet' | 'points' | Part;
interface Voice { scene: Scene; gain: GainNode }
const active = new Map<AudioBufferSourceNode, Voice>();
const exclusive = new Map<string, AudioBufferSourceNode>();
const coins = ['penny', 'nickel', 'edge', 'silver', 'heavy'] as const;
const teeth = ['tooth', 'toothSoft', 'toothBright'] as const;
let coinIndex = 0;
let toothIndex = 0;

/** When and how a cue belongs to the picture. "in" counts seconds from now to the visible event. */
export interface Strike { in?: number; strength?: number; pan?: number; voice?: number }

const RELEASE = .012;
const MAX_VOICES = 64;
/** Two frames: enough to hand every contact to the audio clock before it happens. */
const LOOKAHEAD = .034;
const MAX_LATENCY = .2;
let bus: GainNode | undefined;

const latency = (): number => Math.min(MAX_LATENCY, speaker?.outputLatency || speaker?.baseLatency || 0);
/** How early a scene should announce a cue so that it is heard when it is seen. */
export const lead = (): number => optedIn.value && speaker?.state === 'running' ? LOOKAHEAD + latency() : 0;

/** All voices share a small room and a limiter, so bursts stay clear of clipping. */
function mixer(audio: AudioContext): GainNode {
  const input = audio.createGain();
  const limiter = audio.createDynamicsCompressor();
  limiter.threshold.value = -12;
  limiter.knee.value = 8;
  limiter.ratio.value = 8;
  limiter.attack.value = .002;
  limiter.release.value = .14;
  const output = audio.createGain();
  output.gain.value = .85;
  const room = audio.createConvolver();
  const impulse = audio.createBuffer(2, Math.round(audio.sampleRate * .45), audio.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = impulse.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * Math.exp(-7 * i / samples.length);
  }
  room.buffer = impulse;
  const wet = audio.createGain();
  wet.gain.value = .16;
  input.connect(limiter);
  input.connect(room).connect(wet).connect(limiter);
  limiter.connect(output).connect(audio.destination);
  return input;
}

export async function enable(): Promise<boolean> {
  try {
    const Context = audioConstructor();
    if (!Context) return false;
    // Tone's context adapter checks for the unprefixed constructor first.
    window.AudioContext ??= Context;
    if (!speaker || speaker.state === 'closed') {
      speaker = new Context();
      bus = mixer(speaker);
      const opened = speaker;
      opened.addEventListener('statechange', () => {
        if (speaker === opened && opened.state !== 'running') stop();
      });
    }
    const audio = speaker;
    // Unlock synchronously on mobile before loading the synthesis code.
    const [, bank] = await Promise.all([
      audio.resume(),
      buffers ?? import('./synthesis.ts').then(module => module.synthesize(audio)),
    ]);
    buffers = bank;
    return audio.state === 'running';
  } catch { return false; }
}

function release(source: AudioBufferSourceNode): void {
  const voice = active.get(source);
  if (!voice) return;
  active.delete(source);
  const { gain } = voice.gain;
  const now = voice.gain.context.currentTime;
  gain.cancelScheduledValues(now);
  gain.setTargetAtTime(0, now, RELEASE / 4);
  try { source.stop(now + RELEASE); } catch { /* already ended */ }
}

/** Cancel scheduled strikes and fade sounding notes as soon as their part leaves view. */
export function silenceHidden(visible: (part: Part) => boolean): void {
  if (!active.size) return;
  const checked = new Set<Part>();
  for (const { scene } of active.values()) {
    if (scene === 'landing' || scene === 'cabinet' || scene === 'points' || checked.has(scene)) continue;
    checked.add(scene);
    if (!visible(scene)) stop(scene);
  }
}

export function stop(scene?: Scene): void {
  for (const [source, voice] of active) if (scene === undefined || voice.scene === scene) release(source);
  for (const [key, source] of exclusive) if (!active.has(source)) exclusive.delete(key);
}

interface Options extends Strike {
  overlap?: boolean;
  volume?: number;
  scene?: Scene;
  /** Largest random change of pitch, so repeated cues do not sound stamped. */
  vary?: number;
}

function open(cue: Cue, scene: Scene, volume: number, pan = 0): { source: AudioBufferSourceNode; gain: GainNode } | undefined {
  const buffer = buffers?.get(cue);
  if (!buffer || !bus || speaker?.state !== 'running' || !optedIn.value || document.hidden) return undefined;
  const source = speaker.createBufferSource();
  source.buffer = buffer;
  const gain = speaker.createGain();
  gain.gain.value = volume;
  source.connect(gain);
  const panner = pan && typeof speaker.createStereoPanner === 'function' ? speaker.createStereoPanner() : undefined;
  if (panner) {
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    gain.connect(panner).connect(bus);
  } else gain.connect(bus);
  source.onended = () => {
    active.delete(source);
    for (const [key, last] of exclusive) if (last === source) exclusive.delete(key);
    source.disconnect();
    gain.disconnect();
    panner?.disconnect();
  };
  active.set(source, { scene, gain });
  return { source, gain };
}

function play(cue: Cue, options: Options = {}): void {
  const { scene = 'landing', overlap, volume = 1, strength = 1, vary = 0, pan } = options;
  // Reserve headroom for the bell and controls during a dense coin shower.
  if (overlap && active.size >= (scene === 'bell' ? MAX_VOICES : MAX_VOICES - 6)) return;
  const voice = open(cue, scene, volume * strength, pan);
  if (!voice) return;
  const { source } = voice;
  const key = scene + ':' + cue;
  if (!overlap) {
    const previous = exclusive.get(key);
    if (previous) release(previous);
    exclusive.set(key, source);
  }
  source.playbackRate.value = 1 + (Math.random() * 2 - 1) * vary;
  source.start(speaker!.currentTime + Math.max(0, (options.in ?? 0) - latency()));
}

export const ring = (at?: Strike) => play('bell', { ...at, scene: 'bell', overlap: true });
export const gulp = (at?: Strike) => play('gulp', { ...at, scene: 'horn' });

export const rose = () => play('rose');
export const follow = () => play('follow');
export const chat = () => play('chat');
export const cartridge = () => play('cartridge', { vary: .03 });
export const television = (at?: Strike) => play('tv', { ...at, scene: 'screen' });
export const gears = () => play('start', { scene: 'gears' });
export const gearTooth = (at?: Strike) => play(teeth[toothIndex++ % teeth.length]!, { ...at, scene: 'gears', overlap: true, vary: .03 });
export const detent = (at?: Strike) => play('detent', { ...at, scene: 'timer', overlap: true, vary: .02 });
export const slide = () => play('slide', { scene: 'tray' });
export const seat = () => play('seat', { scene: 'timer' });
export const mechanismStart = () => play('start', { scene: 'gears', strength: .7 });
export const mechanismStop = () => play('stop', { scene: 'gears' });

const WHIR_EVERY = .05;
let whir: { source: AudioBufferSourceNode; gain: GainNode; set: number } | undefined;
/** Keep the machinery running at the speed of the visible gears, in radians per second. */
export function machinery(speed: number): void {
  if (whir && !active.has(whir.source)) whir = undefined;
  if (!speed) {
    if (!whir) return;
    const { source, gain } = whir;
    whir = undefined;
    const now = gain.context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, .05);
    source.stop(now + .3);
    return;
  }
  if (!whir) {
    const voice = open('whir', 'gears', 0);
    if (!voice) return;
    whir = { ...voice, set: -Infinity };
    whir.source.loop = true;
    whir.source.start();
  }
  const { source, gain } = whir;
  const now = gain.context.currentTime;
  // The parameters glide, so a few updates per second are enough.
  if (now - whir.set < WHIR_EVERY) return;
  whir.set = now;
  const drive = Math.min(1, speed / 15);
  source.playbackRate.setTargetAtTime(.65 + drive * .85, now, .05);
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(.35 * drive ** .7, now, .04);
  // Frames stop when the canvas sleeps. Never leave the loop running alone.
  gain.gain.setTargetAtTime(0, now + .2, .06);
}

/** One voice per coin, on the side where it lands. */
export function coinContact({ voice = coinIndex++, ...at }: Strike = {}, scene: 'points' | 'tray' = 'tray'): void {
  play(coins[voice % coins.length]!, { ...at, scene, volume: .55, overlap: true, vary: .025 });
}
/** Coins of a still picture: the same count, spaced like the animated ones. */
export function coinContacts(count = 1, from = 0, scene: 'points' | 'tray' = 'tray'): void {
  if (!optedIn.value) return;
  const spacing = Math.min(.045, .9 / Math.max(1, count));
  const strength = Math.max(.35, 1 / Math.sqrt(1 + count / 12));
  for (let i = 0; i < count; i++) {
    coinContact({ in: from + i * spacing, strength: strength * (.8 + Math.random() * .2), pan: (i % 5 - 2) * .16 }, scene);
  }
}
export const wood = () => play('wood', { vary: .03 });
export const lever = () => play('lever', { vary: .02 });
export const cable = () => play('cable', { vary: .03 });
export const bounce = () => play('bounce', { vary: .1 });
export const impact = (at: Strike) => play('bounce', { ...at, volume: .32, overlap: true, vary: .15 });
export const replay = () => play('replay');
export const switchClick = () => play('toggle');
// Cabinet playback must not interrupt another scene even if it uses the same clip.
export const cabinet = {
  stop: () => stop('cabinet'),
  detent: () => play('detent', { scene: 'cabinet' }),
  wood: () => play('wood', { scene: 'cabinet' }),
  motor: () => play('motor', { scene: 'cabinet' }),
  switchClick: () => play('toggle', { scene: 'cabinet' }),
};
export const alert = (kind: 'gift' | 'follow' | 'comment') => effect(kind === 'gift' ? rose : kind === 'follow' ? follow : chat);

// One opt-in preference shared by all landing components. No audio is loaded
// until the first explicit toggle, and leaving the page stops all effects.
const optedIn = ref(false);
const enabling = ref(false);
let generation = 0;
export const soundEnabled = readonly(optedIn);
export const soundEnabling = readonly(enabling);

export async function toggleSound(): Promise<void> {
  if (optedIn.value) {
    optedIn.value = false;
    stop();
    return;
  }
  if (enabling.value) return;
  enabling.value = true;
  const ticket = generation;
  try {
    const ready = await enable();
    if (generation === ticket) optedIn.value = ready;
  } finally { enabling.value = false; }
}

export function effect(play: () => void): void {
  if (!optedIn.value || document.hidden) return;
  try { play(); } catch { optedIn.value = false; stop(); }
}

export function quiet(): void {
  generation++;
  optedIn.value = false;
  stop();
}

// Mobile browsers can suspend or interrupt Web Audio independently of
// visibility. Retry in a user gesture if the browser blocked auto-resume.
function resumeSound(): void {
  if (!optedIn.value || document.hidden || !speaker || speaker.state === 'running') return;
  if (speaker.state === 'closed') {
    quiet();
    return;
  }
  void speaker.resume().catch(() => { /* retry on the next gesture */ });
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else resumeSound();
  });
  for (const event of ['pointerdown', 'touchend', 'keydown']) {
    document.addEventListener(event, resumeSound, { capture: true, passive: true });
  }
}
