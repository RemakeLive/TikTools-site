import { expect, test } from 'bun:test';
import { deform } from '../../landing/src/stage/deform.ts';
import { dot, euler, identity, normalize, transform, vec, type Affine } from '../../landing/src/stage/engine/math.ts';
import { giftGeometry, giftPose } from '../../landing/src/stage/gifts.ts';

const peak = 1 / 60;
const up = vec(0, 1);

function volume(m: Affine): number {
  return m.xx * (m.yy * m.zz - m.yz * m.zy) - m.xy * (m.yx * m.zz - m.yz * m.zx) + m.xz * (m.yx * m.zy - m.yy * m.zx);
}

test('only soft gifts compress, in proportion to the strike, then spring back', () => {
  const coin = giftPose('coin', vec(), identity, 1);
  expect(deform(coin, 'coin', up, peak, 1)).toBe(coin);
  for (const [kind, depth] of [['heart', .14], ['bubble', .22], ['rose', .045]] as const) {
    const at = giftPose(kind, vec(), identity, .75);
    expect(deform(at, kind, up, peak, .5).yy / at.yy).toBeCloseTo(1 - depth / 2, 6);
    expect(deform(at, kind, up, peak, 1).yy / at.yy).toBeCloseTo(1 - depth, 6);
    expect(deform(at, kind, up, .1, 1).yy).toBeGreaterThan(at.yy);
    expect(deform(at, kind, up, .2, 1)).toBe(at);
    expect(deform(at, kind, up, peak, 0)).toBe(at);
    expect(deform(at, kind, vec(), peak, 1)).toBe(at);
  }
});

test('rotated gifts keep their volume and contact plane, including the offset rose stem', () => {
  const normal = normalize(vec(1, -3, 2));
  for (const kind of ['rose', 'heart', 'bubble'] as const) {
    const at = giftPose(kind, vec(125, 75, -5), euler(.9, -.2, .4), 1.7);
    const plane = (m: Affine) => {
      const { center, balls } = giftGeometry(kind);
      const radius = Math.hypot(
        dot(normal, vec(m.xx, m.yx, m.zx)),
        dot(normal, vec(m.xy, m.yy, m.zy)),
        dot(normal, vec(m.xz, m.yz, m.zz)),
      );
      return Math.min(...balls.map(b =>
        dot(normal, transform(m, vec(center.x + b.x, center.y + b.y, center.z + b.z))) - b.r * radius));
    };
    const compressed = deform(at, kind, normal, peak, 1);
    expect(volume(compressed)).toBeCloseTo(volume(at), 6);
    expect(plane(compressed)).toBeCloseTo(plane(at), 6);
  }
});

test('rose flexes and reverses its lean on recovery', () => {
  const rose = giftPose('rose', vec(), identity, 1);
  expect(deform(rose, 'rose', up, peak, 1).xy).toBeGreaterThan(0);
  expect(deform(rose, 'rose', up, .1, 1).xy).toBeLessThan(0);
});
