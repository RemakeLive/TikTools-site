import { giftPose, giftShape, impactGlow } from './gifts.ts';
import { TAU, add, chain, mixVec, random, slerp, times, turn, vec, type Quat, type Vec3 } from './engine/math.ts';
import { Body, World } from './engine/physics.ts';
import type { Instance } from './engine/renderer.ts';

export interface Pour {
  batches: number[];
  contacts: number[];
  at(time: number): Instance[];
}

interface Frame { position: Vec3; rotation: Quat }

const STEP = 1 / 60;
const BATCH = 4;
const BATCHES = 3;
const EVERY = 11;
const COIN = .86 / 1.7;
const tray = { z: 50, floor: 14, radius: 38.5 };
const mouth = { front: 52.5, sill: 28.5, lintel: 47.5 };
const slope = .62;
const down = vec(0, -Math.sin(slope), Math.cos(slope));
const up = vec(0, Math.cos(slope), Math.sin(slope));

export function pourCoins(): Pour {
  const recording = recordPour();
  for (;;) {
    const { done, value } = recording.next();
    if (done) return value;
  }
}

/** Yields after each simulated step, so a page can record the pour between frames. */
export function* recordPour(): Generator<undefined, Pour> {
  const next = random(23);
  const world = new World();
  world.gravity = 900;
  world.floor = tray.floor;
  world.depth = 1000;
  // Wall results are consumed immediately by the solver. Reuse the
  // normals and result objects across the thousands of probes in a pour.
  const forward = vec(0, 0, 1);
  const ceiling = times(up, -1);
  const guide = { away: forward, gap: 0 };
  const rim = { away: vec(), gap: 0 };
  world.walls = [
    (_x, y, z) => {
      const over = (y - mouth.sill) * up.y + (z - mouth.front) * up.z;
      guide.away = over > z - mouth.front ? up : forward;
      guide.gap = Math.max(over, z - mouth.front);
      return guide;
    },
    (_x, y, z) => {
      const under = (mouth.lintel - y) * up.y - (z - mouth.front) * up.z;
      guide.away = under > z - mouth.front ? ceiling : forward;
      guide.gap = Math.max(under, z - mouth.front);
      return guide;
    },
    (x, _y, z) => {
      const ahead = Math.max(z - tray.z, 0);
      const r = Math.hypot(x, ahead) || 1;
      rim.away.x = -x / r;
      rim.away.z = -ahead / r;
      rim.gap = tray.radius - r;
      return rim;
    },
  ];
  const tracks: Array<{ from: number; frames: Frame[] }> = [];
  const batches: number[] = [];
  let step = 0;
  const contacts: number[] = [];
  const landed = new Map<Body, number>();
  const contact = (body: Body) => {
    // Count the first floor or coin-to-coin contact, not contacts with
    // the guiding mouth walls or later resting solver iterations.
    if (landed.has(body)) return;
    landed.set(body, step * STEP);
    // at() indexes the post-step pose by this same zero-based step.
    contacts.push(step * STEP);
  };
  world.onContact = (a, b) => { contact(a); if (b) contact(b); };
  for (let batch = 0; batch < BATCHES; batch++) {
    const start = step;
    while (step - start < BATCH * EVERY || !world.asleep) {
      const count = (step - start) / EVERY;
      if (Number.isInteger(count) && count < BATCH) {
        const body = new Body(giftShape('coin', COIN), add(vec((next() - .5) * 38, 38, mouth.front), times(down, -52)));
        Object.assign(body.rotation, chain(turn(vec(1, 0, 0), slope), turn(vec(0, 1, 0), next() * TAU)));
        Object.assign(body.velocity, add(times(down, 150 + next() * 50), vec((next() - .5) * 60)));
        Object.assign(body.spin, vec(0, (next() - .5) * 8, (next() - .5) * 4));
        world.bodies.push(body);
        world.wake();
        tracks.push({ from: step, frames: [] });
      }
      world.step(STEP);
      world.bodies.forEach(({ position, rotation }, i) => tracks[i]!.frames.push({ position: { ...position }, rotation: { ...rotation } }));
      step++;
      yield;
    }
    batches.push(step * STEP);
  }
  const hits = world.bodies.map(body => landed.get(body));
  return {
    batches, contacts,
    at: (time) => tracks.flatMap(({ from, frames }, index) => {
      const t = time / STEP - from;
      if (t < 0) return [];
      const a = frames[Math.min(Math.floor(t), frames.length - 1)]!;
      const b = frames[Math.min(Math.floor(t) + 1, frames.length - 1)]!;
      const k = t % 1;
      const hit = hits[index];
      return [{
        at: giftPose('coin', mixVec(a.position, b.position, k), slerp(a.rotation, b.rotation, k), COIN),
        glow: hit === undefined ? 0 : impactGlow(time - hit),
      }];
    }),
  };
}
