import type { Matrix } from './math.ts';
import type { Mesh, ModelPack } from './models.ts';
import { STRIDE } from './packed.ts';
import type { Draw, InstanceStream } from './renderer.ts';

// Large, constantly moving grids should not incur a second full stream copy.
// This covers the landing scenes, including the pit's 180 active bodies.
const MAX_CASTERS = 256;
const AFFINE = 12;

/**
 * Reuse the depth texture already attached to this renderer's shadow FBO.
 * The pack, index ranges and mesh decode bounds are immutable. depthVertex
 * reads the light matrix and the first three rows of each submitted instance.
 * Camera movement can relocate those rows within InstanceStream. Compare their
 * float32 values in shadow draw order, never the offsets or mutable Draw objects.
 */
export class ShadowCache {
  private readonly projection = new Float32Array(16);
  private readonly casters: Array<{ pack: ModelPack; mesh: Mesh; count: number }> = [];
  private readonly rows = new Float32Array(MAX_CASTERS * AFFINE);
  private filtered = false;
  private valid = false;

  reuse(light: Matrix, filtered: boolean, draws: Draw[], stream: InstanceStream): boolean {
    // A failed redraw must not leave the previous key valid after the clear.
    if (!this.valid) return false;
    this.valid = false;
    if (filtered !== this.filtered) return false;
    for (let j = 0; j < 16; j++) if (light[j] !== this.projection[j]) return false;
    let group = 0, n = 0;
    for (let i = 0; i < draws.length; i++) {
      const { shadowFirst, shadowCount } = stream.batches[i]!;
      if (!shadowCount) continue;
      // GPU feedback writes no CPU rows. Their stale values cannot identify a pose.
      if (draws[i]!.motion) return false;
      const prior = this.casters[group++];
      const { pack, mesh } = draws[i]!;
      if (!prior || prior.pack !== pack || prior.mesh !== mesh || prior.count !== shadowCount) return false;
      for (let k = 0, at = shadowFirst * STRIDE; k < shadowCount; k++, at += STRIDE) {
        for (let j = 0; j < AFFINE; j++) if (this.rows[n++] !== stream.data[at + j]) return false;
      }
    }
    this.valid = group === this.casters.length;
    return this.valid;
  }

  /** Only after a complete depth pass. Never retain non-finite inputs. */
  store(light: Matrix, filtered: boolean, draws: Draw[], stream: InstanceStream): void {
    this.valid = false;
    this.filtered = filtered;
    for (let j = 0; j < 16; j++) {
      const v = light[j]!;
      if (!Number.isFinite(v)) return;
      this.projection[j] = v;
    }
    let group = 0, n = 0;
    for (let i = 0; i < draws.length; i++) {
      const { shadowFirst, shadowCount } = stream.batches[i]!;
      if (!shadowCount) continue;
      if (draws[i]!.motion || n + shadowCount * AFFINE > this.rows.length) return;
      const { pack, mesh } = draws[i]!;
      const slot = this.casters[group++] ??= { pack, mesh, count: shadowCount };
      slot.pack = pack;
      slot.mesh = mesh;
      slot.count = shadowCount;
      for (let k = 0, at = shadowFirst * STRIDE; k < shadowCount; k++, at += STRIDE) {
        for (let j = 0; j < AFFINE; j++) {
          const v = stream.data[at + j]!;
          if (!Number.isFinite(v)) return;
          this.rows[n++] = v;
        }
      }
    }
    this.casters.length = group;
    this.valid = true;
  }
}
