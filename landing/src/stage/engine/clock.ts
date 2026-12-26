/** Convert elapsed seconds into simulation ticks. Drop excess catch-up work after a stall. */
export class FixedClock {
  private remainder = 0;

  constructor(readonly step: number, private readonly maxSteps: number) {
    if (!Number.isFinite(step) || step <= 0 || !Number.isSafeInteger(maxSteps) || maxSteps < 1) {
      throw new RangeError('Expected a positive step and tick budget');
    }
  }

  advance(seconds: number): number {
    if (!Number.isFinite(seconds) || seconds <= 0) return 0;
    this.remainder = Math.min(this.remainder + seconds, this.step * this.maxSteps);
    const ticks = Math.min(this.maxSteps, Math.floor(this.remainder / this.step + 1e-10));
    this.remainder = Math.max(0, this.remainder - ticks * this.step);
    return ticks;
  }
}
