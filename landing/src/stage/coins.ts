import { giftPose, impactGlow } from './gifts.ts';
import { hex, studioLight } from './look.ts';
import { TAU, add, chain, clamp, euler, random, turn, vec, type Quat } from './engine/math.ts';
import type { ModelPack } from './engine/models.ts';
import { dark } from './motion.ts';
import type { Draw, Instance, Shot } from './engine/renderer.ts';
import type { Strike } from './sounds.ts';
import type { Progress, Scene, Size } from './engine/scene.ts';

interface Coin {
  stack: number;
  level: number;
  wait: number;
  height: number;
  speed: number;
  resting: boolean;
  leaving: number;
  sounded: boolean;
  audible: boolean;
  grouped: boolean;
  strength: number;
  sinceHit: number;
  twist: Quat;
  settled?: Instance;
  x: number;
  z: number;
}

const THICKNESS = 6.38;
const GRAVITY = 1500;
const DROP = 175;
const REBOUND = .24;
const EXIT = .22;
const FOV = .44;
const target = vec(0, 47, 0);

export class CoinStacks implements Scene {
  private coins: Coin[] = [];
  /** How long before a visible contact its cue is announced. */
  lead: () => number = () => 0;
  onContact: ((at: Strike) => void) | undefined;
  private readonly next = random(11);

  constructor(private readonly pack: ModelPack, private readonly compact: () => boolean = () => false) {}

  set(stacks: number, levels: number, audible = false): void {
    const present = new Set<number>();
    const falling = new Map<number, number>();
    for (const coin of this.coins) {
      if (!coin.leaving && (coin.stack >= stacks || coin.level >= levels)) coin.leaving = 1e-3;
      if (!coin.leaving) present.add(coin.stack * levels + coin.level);
      if (!coin.resting) falling.set(coin.stack, (falling.get(coin.stack) ?? 0) + 1);
    }
    const grouped = stacks * levels - present.size > 1;
    const { next } = this;
    for (let stack = 0; stack < stacks; stack++) {
      for (let level = 0; level < levels; level++) {
        if (present.has(stack * levels + level)) continue;
        const fresh = falling.get(stack) ?? 0;
        falling.set(stack, fresh + 1);
        this.coins.push({
          stack, level, wait: stack * .035 + fresh * .075, height: level * THICKNESS + DROP, speed: 0, resting: false, leaving: 0, sounded: false, audible, grouped,
          strength: 1, sinceHit: Infinity, twist: turn(vec(0, 1, 0), next() * TAU), x: (next() - .5) * 1.7, z: (next() - .5) * 1.7,
        });
      }
    }
  }

  solid(): boolean { return this.coins.some(({ resting }) => resting); }

  leave(): void { this.silence(); }

  silence(): void { for (const coin of this.coins) coin.audible = false; }

  /** Resume pending opening impacts without replaying settled or outgoing coins. */
  armPendingContacts(): void {
    for (const coin of this.coins) {
      if (coin.resting || coin.leaving) continue;
      coin.audible = true;
      coin.sounded = false;
    }
  }

  private strike(coin: Coin, seconds: number): void {
    if (coin.sounded || !coin.audible) return;
    coin.sounded = true;
    const { stack, level, strength } = coin;
    this.onContact?.({ in: seconds, strength, grouped: coin.grouped || strength < 1, voice: stack + level * 2, pan: (stack % 5 - 2) * .2 });
  }

  private predict(coin: Coin, floor: number, dt: number, lead: number): void {
    // The coin cannot cover more than this distance inside the audio window.
    if (coin.height - floor > lead * (GRAVITY * lead - coin.speed)) return;
    // Replay only the last few frames. Even a mathematically exact root can
    // be a frame early due to rounding in the integrator. Bound tiny rAF deltas.
    let y = coin.height, speed = coin.speed;
    for (let frame = 1; frame <= 60 && frame * dt <= lead; frame++) {
      speed -= GRAVITY * dt;
      y += speed * dt;
      if (y <= floor) {
        this.strike(coin, frame * dt);
        return;
      }
    }
  }

  update(dt: number, calm: boolean): Progress {
    let busy = false;
    let expired = false;
    const lead = this.lead();
    for (const coin of this.coins) {
      if (coin.leaving) {
        coin.leaving += calm ? 1 : dt;
        if (coin.leaving >= EXIT) expired = true;
        busy = true;
      } else if (!coin.resting) {
        busy = true;
        const floor = coin.level * THICKNESS;
        if (calm) Object.assign(coin, { height: floor, resting: true, wait: 0 });
        else if (dt <= 0) continue;
        else if (coin.wait > 0) coin.wait -= dt;
        else {
          coin.sinceHit += dt;
          const lifting = coin.height === floor;
          coin.speed -= GRAVITY * dt;
          coin.height += coin.speed * dt;
          if (coin.height > floor) {
            // Rearm only after a rendered lift, never for a sub-frame bounce.
            if (lifting) coin.sounded = false;
            if (coin.audible && !coin.sounded && lead >= dt) this.predict(coin, floor, dt, lead);
            continue;
          }
          this.strike(coin, 0);
          if (coin.strength === 1) coin.sinceHit = 0;
          coin.height = floor;
          coin.speed = coin.speed < -120 ? coin.speed * -REBOUND : 0;
          coin.resting = coin.speed === 0;
          coin.strength *= REBOUND;
        }
      }
    }
    if (expired) this.coins = this.coins.filter(({ leaving }) => leaving < EXIT);
    return busy ? 'move' : 'rest';
  }

  shoot({ width, height }: Size): { shot: Shot; draws: Draw[] } {
    const { pack } = this;
    const aspect = width / height;
    // Keep the complete five-column spread in frame, including the front
    // corners on a narrow stage. The score now has its own space above it.
    const compact = this.compact();
    const reach = Math.max(80, (compact ? 105 : 101) / Math.max(aspect, .1));
    const distance = reach / Math.tan(FOV / 2);
    const eye = add(target, vec(-.34 * distance, .6 * distance, .74 * distance));
    const instances: Instance[] = [];
    for (const coin of this.coins) {
      if (coin.wait > 0) continue;
      if (coin.settled && !coin.leaving) {
        instances.push(coin.settled);
        continue;
      }
      const { stack, height: y, leaving, twist, x, z } = coin;
      const back = stack >= 5;
      const at = vec((stack % 5 - 2) * 39 + (back ? 14 : -6) + x, y + THICKNESS / 2 + leaving * 160, (back ? -26 : 20) + z);
      // Bank on descent and level out at the exact contact pose. A short
      // rebound has proportionally less room to tilt than the initial drop.
      const gap = y - coin.level * THICKNESS;
      const rotation = gap <= 0 ? twist : chain(euler(
        .65 * x * clamp(gap / 48), 2 * z * gap / DROP, .4 * z * clamp(gap / 48),
      ), twist);
      const instance = {
        at: giftPose('coin', at, rotation, (1 - clamp(leaving / EXIT)) / 1.7),
        glow: coin.resting || leaving ? 0 : impactGlow(coin.sinceHit),
      };
      if (coin.resting && !leaving) coin.settled = instance;
      instances.push(instance);
    }
    return {
      draws: [{ pack, mesh: pack.meshes.get('coin')!, instances }],
      shot: {
        camera: { eye, target, fov: FOV, near: distance * .4, far: distance * 2.4, shift: { x: 0, y: compact ? .12 : .08 } },
        light: studioLight(hex('#ffe2ac'), dark.value, { softness: 3.2 }),
        ground: { y: 0, center: vec(), radius: 420, color: hex('#04403f'), strength: dark.value ? .7 : .55 },
        focus: { center: target, radius: 150 },
      },
    };
  }
}
