import { pose, turn, vec, type Affine, type Quat, type Vec3 } from './engine/math.ts';
import { shapeOf, type Ball, type Shape } from './engine/physics.ts';

export const giftKinds = ['rose', 'coin', 'heart', 'bubble'] as const;
export type GiftKind = typeof giftKinds[number];

/** A short reflected highlight, driven by the visible contact, even when muted. */
export function impactGlow(seconds: number, strength = 1): number {
  if (seconds < 0 || seconds >= .16) return 0;
  return .65 * strength * (1 - seconds / .16) ** 2;
}

interface Gift {
  scale: number;
  center: Vec3;
  balls: Ball[];
  facing: Quat;
  stretch?: Vec3;
}

const ring = (count: number, radius: number, r: number): Ball[] => Array.from({ length: count }, (_, i) => {
  const a = i / count * Math.PI * 2;
  return { x: radius * Math.cos(a), y: 0, z: radius * Math.sin(a), r };
});

const catalog: Record<GiftKind, Gift> = {
  rose: {
    scale: 1.05,
    center: vec(0, 78, 0),
    facing: turn(vec(0, 0, 1), 0),
    balls: [
      { x: 0, y: 23, z: 11, r: 19 }, { x: 9.5, y: 23, z: -5.5, r: 19 }, { x: -9.5, y: 23, z: -5.5, r: 19 }, { x: 0, y: 3, z: 0, r: 10 },
      { x: 0, y: -14, z: 0, r: 5 }, { x: 0, y: -32, z: 0, r: 6 }, { x: 0, y: -50, z: 0, r: 6 }, { x: 0, y: -70, z: 0, r: 5 },
    ],
  },
  coin: {
    scale: 1.7,
    center: vec(),
    facing: turn(vec(1, 0, 0), Math.PI / 2),
    stretch: vec(1, 1.45, 1),
    balls: [{ x: 0, y: 0, z: 0, r: 4 }, ...ring(9, 11, 4)],
  },
  heart: {
    scale: 1.35,
    center: vec(),
    facing: turn(vec(0, 0, 1), 0),
    balls: [
      { x: -10.5, y: 6, z: 0, r: 11.5 }, { x: 10.5, y: 6, z: 0, r: 11.5 }, { x: 0, y: -2, z: 0, r: 12 },
      { x: 0, y: -12, z: 0, r: 7 },
    ],
  },
  bubble: {
    scale: 1.3,
    center: vec(),
    facing: turn(vec(0, 0, 1), 0),
    balls: [
      { x: -15, y: 3, z: 0, r: 10.5 }, { x: 15, y: 3, z: 0, r: 10.5 }, { x: 0, y: 6, z: 0, r: 13 },
      { x: 0, y: -1, z: 0, r: 12 }, { x: -12, y: -14, z: 0, r: 4 },
    ],
  },
};

const shapes = new Map<string, Shape>();

export function giftShape(kind: GiftKind, size: number): Shape {
  const key = `${kind}${size.toFixed(3)}`;
  let shape = shapes.get(key);
  if (!shape) {
    const { scale, balls } = catalog[kind];
    const s = scale * size;
    shape = shapeOf(balls.map(({ x, y, z, r }) => ({ x: x * s, y: y * s, z: z * s, r: r * s })));
    shapes.set(key, shape);
  }
  return shape;
}

export function giftPose(kind: GiftKind, position: Vec3, rotation: Quat, size: number): Affine {
  const { scale, center, stretch } = catalog[kind];
  const s = scale * size;
  const m = pose(position, rotation, stretch ? vec(stretch.x * s, stretch.y * s, stretch.z * s) : s);
  m.x -= m.xx * center.x + m.xy * center.y + m.xz * center.z;
  m.y -= m.yx * center.x + m.yy * center.y + m.yz * center.z;
  m.z -= m.zx * center.x + m.zy * center.y + m.zz * center.z;
  return m;
}

export const giftFacing = (kind: GiftKind): Quat => catalog[kind].facing;

/** Collision geometry in model space, before giftPose applies the scale and pivot. */
export const giftGeometry = (kind: GiftKind) => catalog[kind];
