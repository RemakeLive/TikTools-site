import { ref, readonly } from 'vue';
import bellUrl from './audio/bell.mp3?no-inline';
import clickUrl from './audio/click.mp3?no-inline';
import gulpUrl from './audio/gulp.mp3?no-inline';

let speaker: AudioContext | undefined;
const audioConstructor = (): typeof AudioContext | undefined =>
  window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

export const supported = (): boolean => typeof window !== 'undefined' && Boolean(audioConstructor());
const buffers = new Map<string, AudioBuffer>();
const active = new Map<string, AudioBufferSourceNode>();
const voices = new Set<OscillatorNode>();

async function load(audio: AudioContext, url: string): Promise<void> {
  if (buffers.has(url)) return;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);
  let bytes: ArrayBuffer;
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error('Could not load effect');
    bytes = await response.arrayBuffer();
  } finally {
    window.clearTimeout(timeout);
  }
  buffers.set(url, await audio.decodeAudioData(bytes));
}

export async function enable(): Promise<boolean> {
  try {
    const Context = audioConstructor();
    if (!Context) return false;
    const audio = speaker ??= new Context();
    await Promise.all([audio.resume(), ...[bellUrl, clickUrl, gulpUrl].map(url => load(audio, url))]);
    return audio.state === 'running';
  } catch { return false; }
}

export function stop(): void {
  for (const source of active.values()) source.stop();
  active.clear();
  for (const tone of voices) tone.stop();
  voices.clear();
}

function play(url: string): void {
  const buffer = buffers.get(url);
  if (!buffer || speaker?.state !== 'running') return;
  active.get(url)?.stop();
  const source = speaker.createBufferSource();
  source.buffer = buffer;
  source.connect(speaker.destination);
  source.onended = () => {
    if (active.get(url) === source) active.delete(url);
  };
  active.set(url, source);
  source.start(now());
}

export const ring = () => play(bellUrl);
export const click = () => play(clickUrl);
export const gulp = () => play(gulpUrl);

function voice(frequency: number, start: number, length: number, volume: number, bend = 1): void {
  const audio = speaker!;
  const tone = audio.createOscillator();
  const level = audio.createGain();
  tone.frequency.setValueAtTime(frequency, start);
  tone.frequency.exponentialRampToValueAtTime(frequency * bend, start + length);
  level.gain.setValueAtTime(0, start);
  level.gain.linearRampToValueAtTime(volume, start + .004);
  level.gain.exponentialRampToValueAtTime(1e-4, start + length);
  voices.add(tone);
  tone.onended = () => { voices.delete(tone); tone.disconnect(); level.disconnect(); };
  tone.connect(level).connect(audio.destination);
  tone.start(start);
  tone.stop(start + length);
}

function now(): number | undefined {
  return speaker?.state === 'running' ? speaker.currentTime + .01 : undefined;
}

export function clink(): void {
  const at = now();
  if (at === undefined) return;
  for (let i = 0; i < 6; i++) {
    const start = at + .25 + i * .11 + (i % 2) * .03;
    voice(3100 + i % 3 * 420, start, .16, .05);
    voice(5230 + i % 2 * 610, start, .1, .03);
  }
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
