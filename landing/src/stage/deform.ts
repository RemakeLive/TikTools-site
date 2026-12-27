import { clamp, dot, normalize, place, transform, vec, type Affine, type Vec3 } from './engine/math.ts';
import { giftGeometry, type GiftKind } from './gifts.ts';

const response = {
  rose: { depth: .045, duration: .2 },
  heart: { depth: .14, duration: .16 },
  bubble: { depth: .22, duration: .19 },
};

/** Deform the rendered mesh only. The normal points away from the contact in world space. */
export function deform(at: Affine, kind: GiftKind, normal: Vec3, seconds: number, strength: number): Affine {
  if (kind === 'coin' || strength <= 0 || seconds < 0 || seconds >= response[kind].duration) return at;
  const { depth, duration } = response[kind];
  // Visible on the contact frame, fully compressed one physics tick later.
  const attack = 1 / 60;
  const t = (seconds - attack) / (duration - attack);
  const spring = t < 0 ? .65 + .35 * Math.sin(seconds / attack * Math.PI / 2)
    : Math.cos(t * 1.85 * Math.PI) * (1 - t) ** 2;
  const strain = depth * clamp(strength) * spring;
  const n = normalize(normal);
  const { x, y, z } = n;
  // Project the rotated collision spheres onto the normal to keep their
  // contact plane fixed. The rose's model origin is well below its center.
  const axis = vec(
    at.xx * x + at.yx * y + at.zx * z,
    at.xy * x + at.yy * y + at.zy * z,
    at.xz * x + at.yz * y + at.zz * z,
  );
  const scale = Math.hypot(axis.x, axis.y, axis.z);
  if (!scale) return at;
  const { center, balls } = giftGeometry(kind);
  let support = Infinity;
  for (const ball of balls) support = Math.min(support, dot(ball, axis) - ball.r * scale);
  const pivot = transform(at, center);
  pivot.x += x * support;
  pivot.y += y * support;
  pivot.z += z * support;

  // Stretch both tangents equally to preserve volume. For roses add a
  // tangential shear so the bloom sways without lifting the resting end.
  const axial = 1 - strain;
  const side = 1 / Math.sqrt(axial);
  const shear = kind === 'rose' ? strain * 1.65 / scale : 0;
  const a = axial - side - shear * axis.x;
  const dx = a * x + shear * at.xx;
  const dy = a * y + shear * at.yx;
  const dz = a * z + shear * at.zx;
  const height = dot(pivot, n);
  return place({
    xx: side + dx * x, xy: dx * y, xz: dx * z, x: pivot.x * (1 - side) - dx * height,
    yx: dy * x, yy: side + dy * y, yz: dy * z, y: pivot.y * (1 - side) - dy * height,
    zx: dz * x, zy: dz * y, zz: side + dz * z, z: pivot.z * (1 - side) - dz * height,
  }, at);
}
