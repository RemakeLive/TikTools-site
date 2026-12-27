import { ref, readonly } from 'vue';
import type { GiftKind } from './gifts.ts';
import type { Cue } from './synthesis.ts';
import { softImpact, texture } from './contact-audio.ts';

let speaker: AudioContext | undefined;
const audioConstructor = (): typeof AudioContext | undefined =>
  window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

export const supported = (): boolean =>
  typeof window !== 'undefined' && Boolean(audioConstructor()) && typeof window.OfflineAudioContext === 'function';
let buffers: Map<Cue, AudioBuffer> | undefined;
export type Part = 'bell' | 'horn' | 'gears' | 'screen' | 'timer' | 'tray';
type CoinScene = 'tray' | 'points' | 'pit';
type Scene = 'preview' | 'overlay' | 'landing' | 'cabinet' | CoinScene | Part;
interface Voice { scene: Scene; gain: GainNode }
const active = new Map<AudioBufferSourceNode, Voice>();
const exclusive = new Map<string, AudioBufferSourceNode>();
const bells = ['bell', 'bellRim', 'bellSoft'] as const;
let bellIndex = 0;
const teeth = ['tooth', 'toothSoft', 'toothBright'] as const;
let coinIndex = 0;
let toothIndex = 0;

/** When and how a cue belongs to the picture. "in" counts seconds from now to the visible event. */
export interface Strike { in?: number; strength?: number; pan?: number; voice?: number; grouped?: boolean }

const RELEASE = .012;
// Prefer fading an older coin resonance over losing a new contact. This is
// a soft limit: future attacks and the first 70 ms of each hit are protected.
const COIN_TAILS = 40;
const coinStarts = new Map<AudioBufferSourceNode, number>();
const panners = new Map<number, StereoPannerNode>();
/** Two frames: enough to hand every contact to the audio clock before it happens. */
const LOOKAHEAD = .034;
const MAX_LATENCY = .2;
let bus: GainNode | undefined;

// Web Audio's compressor has a 6 ms pre-delay in addition to the browser's
// processing latency and the device's output latency.
const latency = (): number => Math.min(MAX_LATENCY, .006 + (speaker?.baseLatency || 0) + (speaker?.outputLatency || 0));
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
  // The compressor can let simultaneous attacks through. Leave normal
  // playback linear and round only peaks above 0.7, even on dense pours.
  const ceiling = audio.createWaveShaper();
  ceiling.curve = Float32Array.from({ length: 1025 }, (_, i) => {
    const x = i / 512 - 1;
    if (Math.abs(x) <= .7) return x;
    return Math.sign(x) * (.7 + .24 * Math.tanh((Math.abs(x) - .7) / .24));
  });
  limiter.connect(output).connect(ceiling).connect(audio.destination);
  return input;
}

export async function enable(): Promise<boolean> {
  try {
    const Context = audioConstructor();
    if (!Context) return false;
    if (!speaker || speaker.state === 'closed') {
      speaker = new Context({ latencyHint: 'interactive' });
      panners.clear();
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
  coinStarts.delete(source);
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
    if (scene === 'preview' || scene === 'overlay' || scene === 'landing' || scene === 'cabinet' || scene === 'points' || scene === 'pit' || checked.has(scene)) continue;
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
  coin?: boolean;
  speed?: number;
  /** Absolute audio time for contacts with a common origin. */
  when?: number;
  volume?: number;
  scene?: Scene;
  /** Largest random change of pitch, so repeated cues do not sound stamped. */
  vary?: number;
}

function open(cue: Cue, scene: Scene, volume: number, pan = 0, key?: string): { source: AudioBufferSourceNode; gain: GainNode } | undefined {
  const buffer = buffers?.get(cue);
  if (!buffer || !bus || speaker?.state !== 'running' || !optedIn.value || document.hidden) return undefined;
  const source = speaker.createBufferSource();
  source.buffer = buffer;
  const gain = speaker.createGain();
  gain.gain.value = volume;
  source.connect(gain);
  // Quantize the stereo field so dense pours can share persistent panners.
  if (pan && typeof speaker.createStereoPanner === 'function') {
    const position = Math.round(Math.max(-1, Math.min(1, pan)) * 16) / 16;
    let panner = panners.get(position);
    if (!panner) {
      panner = speaker.createStereoPanner();
      panner.pan.value = position;
      panner.connect(bus);
      panners.set(position, panner);
    }
    gain.connect(panner);
  } else gain.connect(bus);
  source.onended = () => {
    active.delete(source);
    coinStarts.delete(source);
    if (key && exclusive.get(key) === source) exclusive.delete(key);
    source.disconnect();
    gain.disconnect();
  };
  active.set(source, { scene, gain });
  return { source, gain };
}

// Alternate the side of nominal pitch for a repeated cue, keeping tuned
// alerts close to their original pitch and giving mechanical hits more range.
const lastPitch = new Map<Cue, number>();
function play(cue: Cue, options: Options = {}): void {
  const { scene = 'landing', overlap, volume = 1, strength = 1, vary = .035, pan } = options;
  const key = overlap ? undefined : scene + ':' + cue;
  const voice = open(cue, scene, volume * strength * (.92 + Math.random() * .08), pan, key);
  if (!voice) return;
  const { source } = voice;
  if (key) {
    const previous = exclusive.get(key);
    if (previous) release(previous);
    exclusive.set(key, source);
  }
  const direction = (lastPitch.get(cue) ?? 1) > 0 ? -1 : 1;
  lastPitch.set(cue, direction);
  source.playbackRate.value = (options.speed ?? 1) * (1 + direction * (.2 + .8 * Math.random()) * vary);
  const now = source.context.currentTime;
  const when = options.when ?? now + Math.max(0, (options.in ?? 0) - latency());
  if (options.coin) {
    if (coinStarts.size >= COIN_TAILS) {
      for (const [previous, start] of coinStarts) {
        if (start > now - .07) continue;
        release(previous);
        break;
      }
    }
    coinStarts.set(source, when);
  }
  source.start(when);
}

export const ring = (at?: Strike) => play(bells[bellIndex++ % bells.length]!, { ...at, scene: 'bell', overlap: true, vary: .006 });
export const gulp = (at?: Strike) => play('gulp', { ...at, scene: 'horn' });

export const cartridge = () => play('cartridge', { vary: .03 });
export const television = (at?: Strike) => play('tv', { ...at, scene: 'screen', vary: .008 });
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
export function coinContact({ voice = coinIndex++, ...at }: Strike = {}, scene: CoinScene = 'tray', when?: number): void {
  const grouped = at.grouped ?? (scene === 'tray' || (at.strength ?? 1) < .5);
  play(grouped ? 'stack' : 'single', {
    ...at, scene, when, coin: true, overlap: true, volume: grouped ? .38 : .58,
    speed: grouped ? .87 + (voice % 5) * .05 : .9, vary: .035,
  });
}
/** Coins of a still picture: the same count, spaced like the animated ones. */
export function coinContacts(count = 1, from = 0, scene: 'points' | 'tray' = 'tray'): void {
  if (!optedIn.value || !speaker || document.hidden) return;
  // Compensate only once. Clamping each delay separately would stack the
  // first few attacks on top of one another, especially on Bluetooth.
  const start = speaker.currentTime + Math.max(0, from - latency());
  const spacing = Math.min(.045, .9 / Math.max(1, count));
  const strength = Math.max(.35, 1 / Math.sqrt(1 + count / 12));
  // A large static change has no visible individual landing times. Use
  // the first voice for the continuous spill and keep the remaining taps
  // behind it. Animated tray contacts still follow their physics clock.
  const spill = scene === 'points' && count >= 6;
  if (spill) play('pour', { scene, when: start, volume: .62, speed: count < 15 ? 1.12 : 1 });
  for (let i = spill ? 1 : 0; i < count; i++) {
    const level = spill ? .12 + Math.random() * .24 : .8 + Math.random() * .2;
    coinContact({ grouped: count > 1, strength: strength * level, pan: (i % 5 - 2) * .16 }, scene, start + i * spacing);
  }
}
// A complete cascade for the opening pile, a short muted lift on removal.
export const initialPile = (at?: Strike) => play('pour', { ...at, scene: 'points', volume: .68 });
export const liftCoins = () => play('stack', { scene: 'points', speed: .8, volume: .38 });

export const wood = () => play('wood', { vary: .03 });
export const lever = () => play('lever', { vary: .02 });
export const cable = () => play('cable', { vary: .03 });
export function materialImpact(kind: GiftKind, other: GiftKind | 'floor', at: Strike): void {
  const hit = softImpact(kind, other);
  if (!hit) {
    coinContact({ ...at, grouped: other === 'coin' || (at.strength ?? 1) < .5 }, 'pit');
    return;
  }
  play(hit.cue, { ...at, scene: 'pit', volume: hit.volume, speed: hit.speed, overlap: true, vary: .01 });
}

let rubbing: { source: AudioBufferSourceNode; gain: GainNode; cue: Cue; pan: number; updated: number } | undefined;

/** Follow the dominant moving contact with one loop. Renew its stop time
 * on the audio clock so it also dies if animation frames simply cease. */
export function friction(kind: GiftKind, other: GiftKind | 'floor', speed: number, rolling: number, pan: number): void {
  if (!speaker || !optedIn.value || document.hidden) return;
  const now = speaker.currentTime;
  if (rubbing && (!active.has(rubbing.source) || now - rubbing.updated >= .18)) rubbing = undefined;
  if (rubbing && now - rubbing.updated < .024) return;
  const sound = texture(kind, other, speed, rolling);
  if (!sound) return;
  if (!rubbing || rubbing.cue !== sound.cue || Math.abs(rubbing.pan - pan) > .4) {
    if (rubbing) release(rubbing.source);
    const voice = open(sound.cue, 'pit', 0, pan);
    if (!voice) return;
    rubbing = { ...voice, cue: sound.cue, pan, updated: now };
    voice.source.loop = true;
    voice.source.start(now, Math.random() * voice.source.buffer!.duration);
  }
  const { gain, source } = rubbing;
  rubbing.updated = now;
  source.playbackRate.setTargetAtTime(sound.speed, now, .022);
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(sound.volume, now, .014);
  gain.gain.setTargetAtTime(0, now + .06, .02);
  source.stop(now + .18);
}

export const replay = () => play('replay', { vary: .008 });
export const switchClick = () => play('toggle');
// Cabinet playback must not interrupt another scene even if it uses the same clip.
export const cabinet = {
  stop: () => stop('cabinet'),
  detent: () => play('detent', { scene: 'cabinet' }),
  wood: () => play('wood', { scene: 'cabinet' }),
  motor: () => play('motor', { scene: 'cabinet' }),
  switchClick: () => play('toggle', { scene: 'cabinet' }),
};
const alerts = { gift: 'rose', follow: 'follow', chat: 'chat', winner: 'winner' } as const;

export function alert(kind: 'gift' | 'follow' | 'comment'): void {
  effect(() => {
    // Switching the event replaces the preview, including its ringing tail.
    stop('preview');
    play(alerts[kind === 'comment' ? 'chat' : kind], { scene: 'preview', vary: kind === 'comment' ? .035 : .008 });
  });
}

export function overlay(kind: keyof typeof alerts, volume: number): void {
  effect(() => play(alerts[kind], { scene: 'overlay', volume: volume / 100, vary: .008 }));
}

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
