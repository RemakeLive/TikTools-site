import profiles from './coin-profiles.json';

type Profile = typeof profiles.single;
interface PartialTone { hz: number; amplitude: number; phase: number }

// Measured from original foley studies. Each 3 ms frame gives the level of
// each frequency band in 2 dB steps (A = silent). No PCM or recorded phases.
const rate = 48000;
const hop = 144;
const amplitudes = Array.from({ length: 40 }, (_, i) => i === 0 ? 0 : 10 ** ((i - 39) / 10));

function excite(samples: Float32Array, bands: string[], random: () => number): void {
  for (let band = 0; band < profiles.edges.length - 1; band++) {
    const low = profiles.edges[band]!, high = profiles.edges[band + 1]!;
    // A two-pole resonator driven by noise, normalized for its bandwidth.
    const radius = Math.exp(-Math.PI * (high - low) * .63 / rate);
    const b = 2 * radius * Math.cos(Math.PI * (high + low) / rate);
    const a = radius * radius;
    const drive = Math.sqrt(3 * (1 - a) * ((1 + a) ** 2 - b * b) / (1 + a));
    const amplitude = (frame: number) => amplitudes[bands[frame]!.charCodeAt(band) - 65]!;
    let u = 0, v = 0, gain = amplitude(0);
    for (let n = 1, i = 0; n < bands.length; n++) {
      const step = (amplitude(n) - gain) / hop;
      for (let j = 0; j < hop; j++, i++) {
        const y = b * u - a * v + drive * random();
        v = u;
        u = y;
        samples[i]! += gain * y;
        gain += step;
      }
    }
  }
}

// The rim keeps vibrating between contacts. Track nearby peaks across
// 10 ms frames of [Hz, dB, ...] pairs, fading unmatched modes in and out.
function resonate(samples: Float32Array, modes: number[][], random: () => number, amount: number): void {
  const stride = 480;
  let previous: PartialTone[] = [];
  for (let n = 0; n <= modes.length; n++) {
    const frame = modes[n] ?? [];
    const next: PartialTone[] = [];
    function glide(from: PartialTone, hz: number, amplitude: number): void {
      let phase = from.phase;
      for (let j = 0; j < stride; j++) {
        const k = (n - 1) * stride + j;
        if (k >= samples.length) break;
        const t = j / stride;
        phase += 2 * Math.PI * (from.hz + (hz - from.hz) * t) / rate;
        if (k >= 0) samples[k]! += Math.sin(phase) * (from.amplitude + (amplitude - from.amplitude) * t);
      }
      if (amplitude) next.push({ hz, amplitude, phase });
    }
    for (let i = 0; i < frame.length; i += 2) {
      const hz = frame[i]!;
      const index = previous.findIndex(p => Math.abs(p.hz - hz) < 60);
      const prior = index >= 0 ? previous.splice(index, 1)[0]! : { hz, amplitude: 0, phase: random() * Math.PI };
      glide(prior, hz, amount * 10 ** (frame[i + 1]! / 20));
    }
    for (const p of previous) glide(p, p.hz, 0);
    previous = next;
  }
}

export function renderCoin(profile: keyof Omit<typeof profiles, 'edges'>, seed: number): Float32Array<ArrayBuffer> {
  const { bands, modes }: Profile = profiles[profile];
  const random = () => (seed = seed * 16807 % 2147483647) / 1073741824 - 1;
  const samples = new Float32Array(hop * (bands.length - 1));
  excite(samples, bands, random);
  resonate(samples, modes, random, profile === 'single' ? 1.83 : 1.38);
  // Give the single strike more low-mid body and damp the glassy high
  // partials faster than the disc. Leave the felt stack and pour untouched.
  let body = 0, edge = 0, peak = 0, energy = 0;
  for (let i = 0; i < samples.length; i++) {
    if (profile === 'single') {
      body += .18 * (samples[i]! - body);
      edge += .48 * (samples[i]! - edge);
      samples[i] = (body * .85 + edge * .55 + samples[i]! * .3) * Math.exp(-3 * i / rate);
    }
    samples[i]! *= Math.min(1, i / 48, (samples.length - i - 1) / 480);
    peak = Math.max(peak, Math.abs(samples[i]!));
    energy += samples[i]! ** 2;
  }
  const scale = Math.min(.72 / peak, (profile === 'pour' ? 11.25 : 4.94) / Math.sqrt(energy));
  for (let i = 0; i < samples.length; i++) samples[i]! *= scale;
  return samples;
}
