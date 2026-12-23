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

function now(): number {
  speaker ??= new AudioContext();
  void speaker.resume();
  return speaker.currentTime + .01;
}

export function ring(): void {
  const at = now();
  for (const [ratio, volume, length] of [[1, .2, 1.9], [2.76, .12, 1.2], [5.4, .07, .7], [8.93, .035, .35]] as const) {
    voice(1318 * ratio, at, length, volume);
  }
}

export function clink(): void {
  const at = now();
  for (let i = 0; i < 6; i++) {
    const start = at + .25 + i * .11 + (i % 2) * .03;
    voice(3100 + i % 3 * 420, start, .16, .05);
    voice(5230 + i % 2 * 610, start, .1, .03);
  }
}

export function gulp(): void {
  voice(210, now(), .2, .22, .45);
}
