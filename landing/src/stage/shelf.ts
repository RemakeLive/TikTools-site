import { hex, studioLight } from './look.ts';
import { chain, clamp, damp, pose, turn, vec, type Affine, type Vec3 } from './engine/math.ts';
import type { ModelPack } from './engine/models.ts';
import { dark } from './motion.ts';
import { pageCamera } from './pit.ts';
import type { Draw, Picture, Shot } from './engine/renderer.ts';
import type { Progress, Scene, Size } from './engine/scene.ts';

export interface Berth { x: number; y: number; width: number }

export interface CartridgeLook { color: string; label: Picture['texture'] }

interface Cartridge { berth: Berth; lift: number; speed: number; turned: number; tint: Vec3; label: Picture }

const MODEL_WIDTH = 62;
const MODEL_HALF_HEIGHT = 36;
const LABEL = { width: 46, height: 34, middle: -6 };
const RISE = 11;

export class Shelf implements Scene {
  chosen = 0;
  near = -1;
  private readonly cartridges: Cartridge[];

  constructor(private readonly pack: ModelPack, looks: CartridgeLook[]) {
    this.cartridges = looks.map(({ color, label }) => ({
      berth: { x: 0, y: 0, width: 0 }, lift: 0, speed: 0, turned: 0, tint: hex(color),
      label: { texture: label, across: [1 / LABEL.width, 0, 0, .5], upward: [0, 1 / LABEL.height, 0, .5 - LABEL.middle / LABEL.height] },
    }));
  }

  arrange(berths: Berth[]): void {
    this.cartridges.forEach((cartridge, i) => { cartridge.berth = berths[i]!; });
  }

  update(dt: number, calm: boolean): Progress {
    let busy = false;
    this.cartridges.forEach((cartridge, i) => {
      const lift = i === this.chosen ? 1 : i === this.near ? .3 : 0;
      const turned = Number(i === this.chosen);
      if (calm) Object.assign(cartridge, { lift, turned, speed: 0 });
      else {
        cartridge.speed += ((lift - cartridge.lift) * 190 - cartridge.speed * 15) * dt;
        cartridge.lift += cartridge.speed * dt;
        cartridge.turned = damp(cartridge.turned, turned, 5.5, dt);
      }
      busy ||= Math.abs(lift - cartridge.lift) + Math.abs(cartridge.speed) * .05 + Math.abs(turned - cartridge.turned) > .003;
    });
    return busy ? 'move' : 'rest';
  }

  shoot(size: Size): { shot: Shot; draws: Draw[] } {
    const { pack } = this;
    const posed = this.cartridges.map(({ berth, lift, turned }, i): Affine => {
      const scale = berth.width / MODEL_WIDTH;
      const idle = (i % 3 - 1) * .13;
      const flourish = turned > .002 && turned < .998 ? (1 - turned) * Math.PI * 2 : 0;
      const facing = chain(turn(vec(0, 1, 0), idle * (1 - turned) + .2 * turned + flourish), turn(vec(1, 0, 0), -.03 - lift * .07));
      return pose(vec(berth.x, berth.y + (MODEL_HALF_HEIGHT + clamp(lift, -.2, 1.3) * RISE) * scale, lift * 24 * scale), facing, scale);
    });
    const { width, height } = size;
    return {
      draws: [
        { pack, mesh: pack.meshes.get('shell')!, instances: posed.map((at, i) => ({ at, tint: this.cartridges[i]!.tint })) },
        { pack, mesh: pack.meshes.get('contacts')!, instances: posed.map((at) => ({ at })) },
        ...this.cartridges.map(({ label }, i): Draw => ({ pack, mesh: pack.meshes.get('label')!, picture: label, instances: [{ at: posed[i]! }] })),
      ],
      shot: {
        camera: pageCamera(size),
        light: studioLight(hex('#ffd76a'), dark.value, { softness: 9 }),
        focus: { center: vec(width / 2, height / 2, 0), radius: Math.max(width, height) * .55 },
      },
    };
  }
}
