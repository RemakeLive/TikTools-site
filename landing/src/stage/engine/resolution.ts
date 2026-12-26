export const MAX_PIXELS = 5_000_000;

/** Keep the CSS camera unchanged. The pixel budget applies to the backing store only. */
export function pixelRatio(width: number, height: number, dpr: number, software: boolean, quality?: number): number {
  const longest = Math.max(1, width, height);
  const area = Math.max(1, width * height);
  // Small high-density phone stages can afford native detail at rest. Bound
  // both axes on large screens because the shared renderer retains its buffer.
  const limit = software ? 800 / longest : Math.min(4096 / longest, Math.sqrt(MAX_PIXELS / area));
  const still = Math.min(dpr, 3, limit);
  if (quality === undefined) return still;
  // A slow frame used to halve *both* the software cap and a phone's 1x cap.
  // Separate the moving budget from the final still, including on DPR changes.
  const moving = Math.min(still, software ? 1.125 : 2);
  const floor = software ? moving * .68 : Math.min(1.25, moving * .8);
  return Math.max(floor, moving * quality);
}

/** Downshift promptly under sustained stalls, require a longer clean run to recover. */
export class FrameBudget {
  quality = 1;
  private slow = 0;
  private trial = 0;

  sample(seconds: number): number {
    if (seconds <= 0) return this.quality;
    const weight = Math.min(5, Math.max(1, Math.floor(seconds / .05)));
    this.trial += weight;
    if (seconds > 1 / 42) this.slow += weight;
    if (this.trial >= 20 && this.slow > this.trial * .7) {
      this.quality = Math.max(.5, this.quality - .25);
    } else if (this.trial >= 60) {
      if (this.slow < this.trial * .1) this.quality = Math.min(1, this.quality + .25);
    } else return this.quality;
    this.trial = this.slow = 0;
    return this.quality;
  }
}
