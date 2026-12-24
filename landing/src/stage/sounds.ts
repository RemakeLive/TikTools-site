let speaker: AudioContext | undefined;

function voice(frequency: number, start: number, length: number, volume: number, bend = 1): void {
  const audio = speaker!;
  const tone = audio.createOscillator();
  const level = audio.createGain();
  tone.frequency.setValueAtTime(frequency, start);
  tone.frequency.exponentialRampToValueAtTime(frequency * bend, start + length);
  level.gain.setValueAtTime(0, start);
  level.gain.linearRampToValueAtTime(volume, start + .004);
  level.gain.exponentialRampToValueAtTime(1e-4, start + length);
  tone.connect(level).connect(audio.destination);
  tone.start(start);
  tone.stop(start + length);
}

export async function enable(): Promise<boolean> {
  try {
    speaker ??= new AudioContext();
    await speaker.resume();
    return speaker.state === 'running';
  } catch { return false; }
}

function now(): number | undefined {
  return speaker?.state === 'running' ? speaker.currentTime + .01 : undefined;
}

export function ring(): void {
  const at = now();
  if (at === undefined) return;
  for (const [ratio, volume, length] of [[1, .2, 1.9], [2.76, .12, 1.2], [5.4, .07, .7], [8.93, .035, .35]] as const) {
    voice(1318 * ratio, at, length, volume);
  }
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

export function gulp(): void {
  const at = now();
  if (at !== undefined) voice(210, at, .2, .22, .45);
}
