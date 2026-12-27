import { deform } from './deform.ts';
import { FixedClock } from './engine/clock.ts';
import { Queue } from './engine/queue.ts';
import { clamp, damp, random, rotate, times, vec, type Vec3 } from './engine/math.ts';
import { giftKinds, giftPose, giftShape, impactGlow, type GiftKind } from './gifts.ts';
import { hex, studioLight } from './look.ts';
import type { ModelPack } from './engine/models.ts';
import { dark } from './motion.ts';
import { Body, World, tumble, type Box } from './engine/physics.ts';
import type { Camera, Draw, Shot } from './engine/renderer.ts';
import type { Progress, Scene, Size } from './engine/scene.ts';

interface Gift {
  kind: GiftKind;
  size: number;
  body: Body;
  age: number;
  leaving: number;
  scale: number;
  hitAt: number;
  normal: Vec3;
  strength: number;
}

export interface PitLayout {
  boxes: Box[];
  floor: number;
  size: number;
  closed?: boolean;
}

const DISTANCE = 2600;
const STEP = 1 / 60;
const EXIT = .28;
const TOPPLE = 16;
const PASSAGE = 96;

function topple(kind: GiftKind, { rotation, spin }: Body, dt: number): void {
  if (kind !== 'coin' && kind !== 'rose') return;
  const axis = rotate(rotation, vec(0, 1, 0));
  const lean = Math.hypot(axis.x, axis.z) || 1;
  const push = (kind === 'coin' ? -Math.sign(axis.y || 1) : axis.y / lean) * TOPPLE * dt;
  spin.x += axis.z * push;
  spin.z -= axis.x * push;
}

/** Looks straight at the page from far away, so one unit at depth zero covers one CSS pixel. */
export function pageCamera({ width, height }: Size): Camera {
  const target = vec(width / 2, height / 2);
  return {
    target, eye: vec(target.x, target.y, DISTANCE), fov: 2 * Math.atan(height / 2 / DISTANCE), near: DISTANCE - 420, far: DISTANCE + 420,
  };
}

export class Pit implements Scene {
  private readonly world = new World();
  private readonly next: () => number;
  private gifts: Gift[] = [];
  private size: Size = { width: 0, height: 0 };
  private layout: PitLayout = { boxes: [], floor: 0, size: 1 };
  private held: { gift: Gift; x: number; y: number } | undefined;
  onImpact?: (x: number, y: number, strength: number, kind: GiftKind, other: GiftKind | 'floor', voice: number) => void;
  onFriction?: (x: number, y: number, kind: GiftKind, other: GiftKind | 'floor', slide: number, roll: number) => void;
  private readonly owners = new WeakMap<Body, Gift>();
  private readonly paired = new Set<Body>();
  private rubDelay = 0;
  private voice = 0;
  private quietFor = 0;
  private readonly clock = new FixedClock(STEP, 3);
  private readonly bursts = new Queue<{ kind: GiftKind; x: number; y: number; remaining: number; side: number }>();
  private refill: { kind: GiftKind; remaining: number } | undefined;
  private untilNext = 0;

  // Recycle the oldest visible gifts once the pile fills its available space.
  private get capacity(): number {
    return this.options.limit ?? clamp(Math.ceil(this.size.width / (10 * this.layout.size)), 48, 180);
  }

  constructor(private readonly pack: ModelPack, private readonly options: { limit?: number; floorColor: () => Vec3; seed?: number }) {
    this.next = random(options.seed ?? 7);
    this.world.gravity = 2700;
  }

  get count(): number {
    let count = 0;
    for (const gift of this.gifts) if (!gift.leaving) count++;
    return count;
  }

  arrange(size: Size, given: PitLayout): void {
    const passable = ({ left, right }: Box): boolean => !given.closed || Math.max(left, size.width - right) > PASSAGE * given.size;
    const layout = { ...given, boxes: given.boxes.filter(passable) };
    this.size = size;
    this.layout = layout;
    const { world } = this;
    world.boxes = layout.boxes;
    world.floor = layout.floor;
    world.depth = 50 * layout.size;
    const overhang = layout.closed ? 0 : 46 * layout.size;
    world.left = -overhang;
    world.right = size.width + overhang;
    world.wake();
  }

  rain(kinds: GiftKind[], spread: number, offset = 0): void {
    const { width, height } = this.size;
    const high = this.layout.boxes.filter(({ top }) => top > height / 2);
    const from = Math.min(width / 2, ...high.map(({ left }) => left));
    const to = Math.max(width / 2, ...high.map(({ right }) => right));
    kinds.forEach((kind, i) => {
      let x = (((i + offset) * .618034 + this.next() * .08) % 1) * width;
      if ((i + offset) % 3 && x > from && x < to) {
        const aside = 2 * (x - from) / (to - from) - 1;
        x = aside < 0 ? from * -aside : to + (width - to) * aside;
      }
      const at = vec(x, height + (90 + this.next() * 160) * this.layout.size, (this.next() - .5) * 40);
      this.add(kind, at, vec((this.next() - .5) * 160, -this.next() * 300), (i / kinds.length) * spread);
    });
  }

  burst(kind: GiftKind, count: number, from: { x: number; y: number }): void {
    if (!Number.isSafeInteger(count) || count <= 0) return;
    const last = this.bursts.last;
    if (last && last.kind === kind && last.x === from.x && last.y === from.y && Number.isSafeInteger(last.remaining + count)) last.remaining += count;
    else this.bursts.push({ kind, ...from, remaining: count, side: -1 });
    this.world.wake();
  }

  private finishBursts(): void {
    // Match animated eviction without creating bodies for gifts that would be replaced.
    const capacity = this.capacity;
    const pending: GiftKind[] = [];
    while (this.bursts.length) {
      const { kind, remaining } = this.bursts.shift()!;
      const count = Math.min(capacity, remaining);
      const overflow = pending.length + count - capacity;
      if (overflow > 0) pending.splice(0, overflow);
      for (let i = 0; i < count; i++) pending.push(kind);
    }
    if (pending.length) this.rain(pending, 0);
  }

  // A batch stores a count. Only create a rigid body when its animation begins.
  private emit(dt: number): void {
    this.untilNext = Math.max(0, this.untilNext - dt);
    if (this.untilNext > 0) return;
    const batch = this.bursts.first;
    if (batch) {
      const { kind, side, x, y } = batch;
      const fan = (.25 + .75 * this.next()) * side;
      const velocity = vec(fan * this.size.width * .62, 760 + this.next() * 420, (this.next() - .5) * 90);
      this.add(kind, vec(x + side * this.next() * 60, y, (this.next() - .5) * 30), velocity, 0);
      batch.side *= -1;
      if (--batch.remaining === 0) this.bursts.shift();
      this.untilNext = this.bursts.length > 1 || batch.remaining > 10 ? STEP : .05;
    } else if (this.refill) {
      this.rain([this.refill.kind], 0, this.refill.remaining % 4096);
      if (--this.refill.remaining === 0) this.refill = undefined;
      this.untilNext = .05;
    }
  }

  keep(kind: GiftKind, count: number, spread = .5): void {
    if (!Number.isSafeInteger(count) || count < 0) return;
    const extra = count - this.capacity;
    this.refill = extra > 0 ? { kind, remaining: extra } : undefined;
    count = Math.min(count, this.capacity);
    const present = this.gifts.filter((gift) => !gift.leaving);
    for (const gift of present) if (gift.kind !== kind) gift.leaving = STEP;
    const same = present.filter((gift) => gift.kind === kind);
    for (const gift of same.slice(count)) gift.leaving = STEP;
    const missing = Math.max(0, count - same.length);
    if (missing) this.rain(Array.from({ length: missing }, () => kind), Math.min(spread, missing * .06));
    this.untilNext = spread;
    this.world.wake();
  }

  shake(): void {
    for (const { body, age } of this.gifts) {
      if (age < 0) continue;
      body.velocity.y += 420 + this.next() * 420;
      body.velocity.x += (this.next() - .5) * 260;
      body.spin.z += (this.next() - .5) * 9;
      body.spin.x += (this.next() - .5) * 9;
    }
    this.world.wake();
  }

  stir(x: number, y: number, dx: number, dy: number): boolean {
    const reach = 78 * this.layout.size;
    const pace = Math.hypot(dx, dy);
    if (pace < 1) return false;
    let touched = false;
    for (const { body, age } of this.gifts) {
      if (age < 0 || body.held) continue;
      const gap = Math.hypot(body.position.x - x, body.position.y - y);
      if (gap > reach) continue;
      const force = (1 - gap / reach) * Math.min(18, 1300 / Math.max(pace, 40));
      body.velocity.x += dx * force;
      body.velocity.y += dy * force + pace * force * .35;
      body.spin.z -= dx * force * .02;
      body.spin.x += dy * force * .02;
      touched = true;
    }
    if (touched) this.world.wake();
    return touched;
  }

  grab(x: number, y: number): boolean {
    if (this.held) return false;
    const gift = this.at(x, y);
    if (!gift) return false;
    gift.body.held = true;
    this.held = { gift, x, y };
    this.world.wake();
    return true;
  }

  drag(x: number, y: number): void {
    if (!this.held) return;
    this.held.x = x;
    this.held.y = y;
  }

  release(): void {
    if (this.held) this.held.gift.body.held = false;
    this.held = undefined;
    this.world.wake();
  }

  pop(x: number, y: number): boolean {
    const gift = this.at(x, y);
    if (!gift) return false;
    const { velocity, spin } = gift.body;
    velocity.x += (this.next() - .5) * 420;
    this.onImpact?.(x, y, .45, gift.kind, 'floor', this.voice++);
    velocity.y += 900 + this.next() * 300;
    spin.x += (this.next() - .5) * 16;
    spin.z += (this.next() - .5) * 16;
    this.world.wake();
    return true;
  }

  covers(x: number, y: number): boolean {
    return this.at(x, y) !== undefined;
  }

  resize(size: Size): void {
    this.size = size;
  }

  update(dt: number, calm: boolean): Progress {
    if (calm) {
      if (this.held) this.release();
      if (this.bursts.length) this.finishBursts();
      this.refill = undefined;
      this.untilNext = 0;
      for (let i = 0; i < 10 && !this.settled; i++) this.advance(STEP, true);
      return this.settled ? 'rest' : 'work';
    }
    const steps = this.clock.advance(dt);
    for (let i = 0; i < steps; i++) this.advance(STEP, false);
    return this.settled ? 'rest' : 'move';
  }

  private get settled(): boolean {
    return !this.bursts.length && !this.refill && this.world.asleep && this.gifts.every((gift) => gift.age >= 0 && !gift.leaving && gift.scale > .995 && gift.age - gift.hitAt >= .2);
  }

  private at(x: number, y: number): Gift | undefined {
    let front: Gift | undefined;
    for (const gift of this.gifts) {
      const { position, spots, shape } = gift.body;
      if (gift.age < 0 || (front && front.body.position.z >= position.z)) continue;
      const dx = position.x - x, dy = position.y - y;
      if (dx * dx + dy * dy > shape.reach * shape.reach) continue;
      for (const spot of spots) {
        const sx = dx + spot.x, sy = dy + spot.y;
        if (sx * sx + sy * sy < spot.r * spot.r) {
          front = gift;
          break;
        }
      }
    }
    return front;
  }

  private add(kind: GiftKind, position: Vec3, velocity: Vec3, wait: number): void {
    const size = this.layout.size * (.92 + this.next() * .16);
    const body = new Body(giftShape(kind, size), position);
    body.material = kind;
    body.measurePairImpacts = true;
    Object.assign(body.rotation, tumble(this.next));
    Object.assign(body.velocity, velocity);
    Object.assign(body.spin, vec((this.next() - .5) * 9, (this.next() - .5) * 9, (this.next() - .5) * 9));
    const gift = { kind, size, body, age: -wait, leaving: 0, scale: 0, hitAt: -Infinity, normal: vec(), strength: 0 };
    this.owners.set(body, gift);
    this.gifts.push(gift);
    if (wait === 0) this.world.bodies.push(body);
    let extra = this.count - this.capacity;
    for (const gift of this.gifts) {
      if (extra <= 0) break;
      if (gift.leaving || gift.body.held) continue;
      gift.leaving = STEP;
      extra--;
    }
    this.world.wake();
  }

  private advance(dt: number, calm: boolean): void {
    if (!calm) this.emit(dt);
    const { world } = this;
    for (const gift of this.gifts) {
      const waited = gift.age < 0;
      gift.age += dt;
      if (calm) gift.hitAt = -Infinity;
      if (waited && gift.age >= 0) {
        world.bodies.push(gift.body);
        world.wake();
      }
      if (gift.age >= 0) gift.scale = calm ? 1 : damp(gift.scale, 1, 22, dt);
      if (gift.leaving) gift.leaving += dt;
    }
    const exit = calm ? 0 : EXIT;
    if (this.gifts.some(gift => gift.leaving > exit)) {
      if (this.held && this.held.gift.leaving > exit) this.release();
      const gone = new Set<Body>();
      this.gifts = this.gifts.filter(gift => {
        if (gift.leaving <= exit) return true;
        gone.add(gift.body);
        return false;
      });
      let kept = 0;
      for (const body of world.bodies) if (!gone.has(body)) world.bodies[kept++] = body;
      world.bodies.length = kept;
      world.wake();
    }
    const held = this.held;
    if (held) {
      const { velocity, position, spin } = held.gift.body;
      velocity.x = clamp((held.x - position.x) * 16, -2600, 2600);
      velocity.y = clamp((held.y - position.y) * 16, -2600, 2600);
      velocity.z = -position.z * 6;
      Object.assign(spin, times(spin, .9));
    }
    for (const { kind, body } of this.gifts) topple(kind, body, dt);
    world.step(dt);
    if (calm) return;
    this.quietFor -= dt;
    this.rubDelay -= dt;
    this.paired.clear();
    let strongest: Gift | undefined;
    let loudest = .25;
    let rubbing: Gift | undefined;
    let motion = 45;
    for (const gift of this.gifts) {
      const { body, kind } = gift;
      const { x, y } = body.position;
      if (gift.age < 0 || x < 0 || x > this.size.width || y < 0 || y > this.size.height) continue;
      const speed = Math.max(body.slideSpeed, body.rollingSpeed);
      if (this.rubDelay <= 0 && speed > motion) {
        rubbing = gift;
        motion = speed;
      }
      if (!body.impact) continue;
      const other = body.impactOther && this.owners.get(body.impactOther);
      // Both moving bodies can report the same collision. The first one
      // updates both poses, including a stationary target, with a single cue.
      const mutual = other?.body.impactOther === body;
      if (mutual) {
        if (this.paired.has(body)) continue;
        this.paired.add(other.body);
      }
      const approach = body.impact + (mutual ? other.body.impact : 0);
      const strength = clamp(approach / 1600);
      this.strike(gift, body.impactNormal, strength);
      if (other) this.strike(other, times(body.impactNormal, -1), strength);
      if (kind === 'coin' && (!other || other.kind === 'coin')) {
        this.onImpact?.(x, y, strength, kind, other?.kind ?? 'floor', this.voice++);
      } else if (this.quietFor <= 0 && strength > loudest) {
        strongest = gift;
        loudest = strength;
      }
    }
    if (strongest) {
      const { body: { position, impactOther }, kind } = strongest;
      const other = impactOther && this.owners.get(impactOther);
      this.onImpact?.(position.x, position.y, loudest, kind, other?.kind ?? 'floor', this.voice++);
      this.quietFor = .09;
    }
    if (rubbing) {
      const { position, slideOther, slideSpeed, rollingSpeed } = rubbing.body;
      const other = slideOther && this.owners.get(slideOther);
      this.onFriction?.(position.x, position.y, rubbing.kind, other?.kind ?? 'floor', slideSpeed, rollingSpeed);
      this.rubDelay = 1 / 30;
    }
  }

  private strike(gift: Gift, normal: Vec3, strength: number): void {
    if (gift.hitAt === gift.age && gift.strength >= strength) return;
    gift.hitAt = gift.age;
    gift.strength = strength;
    Object.assign(gift.normal, normal);
  }

  shoot({ width, height }: Size): { shot: Shot; draws: Draw[] } {
    const { pack } = this;
    const { floor, size } = this.layout;
    const middle = vec(width / 2, height / 2);
    const bounce = this.options.floorColor();
    const draws = giftKinds.map((kind): Draw => ({
      pack,
      mesh: pack.meshes.get(kind)!,
      instances: [],
    }));
    for (const { age, body, kind, size: own, leaving, scale, hitAt, normal, strength } of this.gifts) {
      if (age < 0) continue;
      const radius = body.shape.reach;
      if (body.position.y - radius > height + 20) continue;
      const pose = giftPose(kind, body.position, body.rotation, own * scale * (1 - clamp(leaving / EXIT)));
      const at = deform(pose, kind, normal, age - hitAt, strength);
      draws[giftKinds.indexOf(kind)]!.instances.push({ at, glow: body.held ? .32 : impactGlow(age - hitAt, strength) });
    }
    return {
      draws,
      shot: {
        camera: pageCamera({ width, height }),
        light: studioLight(bounce, dark.value, { softness: 9 * size }),
        ground: {
          y: floor, center: middle, radius: width * .75, color: hex('#5a1024'), strength: dark.value ? .6 : .42, depth: 105,
        },
        focus: { center: middle, radius: Math.max(width, height) * .54 + 60 },
      },
    };
  }
}
