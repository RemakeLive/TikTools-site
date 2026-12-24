import { ref, readonly } from 'vue';
import bellUrl from './audio/bell.mp3?no-inline';
import clickUrl from './audio/click.mp3?no-inline';
import gulpUrl from './audio/gulp.mp3?no-inline';
import roseUrl from './audio/tiktools-rose.mp3?no-inline';
import followUrl from './audio/tiktools-follow.mp3?no-inline';
import chatUrl from './audio/tiktools-chat.mp3?no-inline';
import cartridgeUrl from './audio/tiktools-cartridge.mp3?no-inline';
import tvUrl from './audio/tiktools-tv.mp3?no-inline';
import gearsUrl from './audio/tiktools-gears.mp3?no-inline';
import coinsUrl from './audio/tiktools-coins.mp3?no-inline';

let speaker: AudioContext | undefined;
const audioConstructor = (): typeof AudioContext | undefined =>
  window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

export const supported = (): boolean => typeof window !== 'undefined' && Boolean(audioConstructor());
const buffers = new Map<string, AudioBuffer>();
const active = new Map<string, AudioBufferSourceNode>();
const effectUrls = [bellUrl, clickUrl, gulpUrl, roseUrl, followUrl, chatUrl, cartridgeUrl, tvUrl, gearsUrl, coinsUrl];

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
    await Promise.all([audio.resume(), ...effectUrls.map(url => load(audio, url))]);
    return audio.state === 'running';
  } catch { return false; }
}

export function stop(): void {
  for (const source of active.values()) source.stop();
  active.clear();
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

function now(): number | undefined {
  return speaker?.state === 'running' ? speaker.currentTime + .01 : undefined;
}

export const rose = () => play(roseUrl);
export const follow = () => play(followUrl);
export const chat = () => play(chatUrl);
export const cartridge = () => play(cartridgeUrl);
export const television = () => play(tvUrl);
export const gears = () => play(gearsUrl);
export const clink = () => play(coinsUrl);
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
