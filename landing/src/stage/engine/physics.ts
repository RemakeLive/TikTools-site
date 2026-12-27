import { chain, clamp, identity, vec, type Quat, type Vec3 } from './math.ts';

export interface Ball extends Vec3 { r: number }

export interface Shape {
  balls: Ball[];
  reach: number;
  inverseMass: number;
  /** Diagonal of the inverse inertia tensor in the shape's own axes. */
  inverseInertia: Vec3;
}

export interface Box { left: number; right: number; top: number; bottom: number; round: number }

export function shapeOf(balls: Ball[]): Shape {
  let mass = 0;
  const inertia = vec();
  for (const { x, y, z, r } of balls) {
    const m = r ** 3;
    const own = .4 * r * r;
    mass += m;
    inertia.x += m * (own + y * y + z * z);
    inertia.y += m * (own + x * x + z * z);
    inertia.z += m * (own + x * x + y * y);
  }
  return {
    balls,
    reach: Math.max(...balls.map(({ x, y, z, r }) => Math.hypot(x, y, z) + r)),
    inverseMass: 1 / mass,
    inverseInertia: vec(1 / inertia.x, 1 / inertia.y, 1 / inertia.z),
  };
}

interface Spot extends Ball { from: Ball }

// The default profile preserves the recorded trajectories of other scenes.
// Stiffness is the fraction of penetration corrected on each solver pass.
const materials = {
  default: { friction: .55, bounce: .32, stiffness: 1, damping: 0 },
  coin:    { friction: .34, bounce: .36, stiffness: 1, damping: .04 },
  heart:   { friction: .76, bounce: .28, stiffness: .90, damping: .38 },
  rose:    { friction: .82, bounce: .12, stiffness: .86, damping: .68 },
  bubble:  { friction: .47, bounce: .49, stiffness: .82, damping: .22 },
};

export class Body {
  material: keyof typeof materials = 'default';
  readonly velocity = vec();
  readonly spin = vec();
  readonly rotation: Quat = { ...identity };
  readonly lower = vec();
  readonly upper = vec();
  readonly spots: Spot[];
  readonly before = vec();
  readonly turned = vec();
  readonly hit = { x: 0, y: 0, z: 0, speed: 0 };
  /** Strongest approach during this tick, across all spots and substeps. */
  impact = 0;
  impactOther: Body | null = null;
  readonly impactNormal = vec();
  /** Slip and rolling speeds (px/s) at the most active contact this tick. */
  slideSpeed = 0;
  rollingSpeed = 0;
  slideOther: Body | null = null;
  measurePairImpacts = false;
  private neighbors: Body[] = [];
  private previousNeighbors: Body[] = [];

  contacts = 0;
  previousContacts = 0;
  held = false;
  /** Upper triangle of the inverse inertia tensor in world axes. */
  xx = 0;
  xy = 0;
  xz = 0;
  yy = 0;
  yz = 0;
  zz = 0;

  constructor(readonly shape: Shape, readonly position: Vec3) {
    this.spots = shape.balls.map(from => ({ x: from.x, y: from.y, z: from.z, r: from.r, from }));
  }

  beginStep(): void {
    this.impact = 0;
    this.impactOther = null;
    this.impactNormal.x = this.impactNormal.y = this.impactNormal.z = 0;
    this.slideSpeed = this.rollingSpeed = 0;
    this.slideOther = null;
    this.previousContacts = this.contacts;
    this.contacts = 0;
    if (!this.measurePairImpacts) return;
    const spare = this.previousNeighbors;
    this.previousNeighbors = this.neighbors;
    spare.length = 0;
    this.neighbors = spare;
  }

  strike(other: Body | null, speed: number, nx: number, ny: number, nz: number): void {
    this.impact = speed;
    this.impactOther = other;
    this.impactNormal.x = nx;
    this.impactNormal.y = ny;
    this.impactNormal.z = nz;
  }

  rub(other: Body | null, slip: number, roll: number): void {
    if (Math.max(slip, roll) <= Math.max(this.slideSpeed, this.rollingSpeed)) return;
    this.slideSpeed = slip;
    this.rollingSpeed = roll;
    this.slideOther = other;
  }

  approach(other: Body, speed: number, nx: number, ny: number, nz: number): void {
    if (!this.neighbors.includes(other)) this.neighbors.push(other);
    if (speed > BOUNCE_FROM && speed > this.impact && !this.previousNeighbors.includes(other)) this.strike(other, speed, nx, ny, nz);
  }

  get speed(): number {
    const { velocity: v, spin: s, shape } = this;
    return Math.hypot(v.x, v.y, v.z) + Math.hypot(s.x, s.y, s.z) * shape.reach * .5;
  }

  spinBy(x: number, y: number, z: number): void {
    const q = this.rotation;
    const nx = q.x + .5 * (x * q.w + y * q.z - z * q.y);
    const ny = q.y + .5 * (y * q.w + z * q.x - x * q.z);
    const nz = q.z + .5 * (z * q.w + x * q.y - y * q.x);
    const nw = q.w - .5 * (x * q.x + y * q.y + z * q.z);
    const scale = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz + nw * nw);
    q.x = nx * scale; q.y = ny * scale; q.z = nz * scale; q.w = nw * scale;
    this.turned.x += x;
    this.turned.y += y;
    this.turned.z += z;
  }

  refresh(): void {
    const { x, y, z, w } = this.rotation;
    const ax = 1 - 2 * (y * y + z * z);
    const ay = 2 * (x * y + z * w);
    const az = 2 * (x * z - y * w);
    const bx = 2 * (x * y - z * w);
    const by = 1 - 2 * (x * x + z * z);
    const bz = 2 * (y * z + x * w);
    const cx = 2 * (x * z + y * w);
    const cy = 2 * (y * z - x * w);
    const cz = 1 - 2 * (x * x + y * y);
    // In local offsets so these bounds remain valid as the solver translates
    // the body. A rose's long stem makes its bounding sphere very loose.
    let left = Infinity, right = -Infinity, bottom = Infinity, top = -Infinity, back = Infinity, front = -Infinity;
    for (const spot of this.spots) {
      const { from } = spot;
      spot.x = ax * from.x + bx * from.y + cx * from.z;
      spot.y = ay * from.x + by * from.y + cy * from.z;
      spot.z = az * from.x + bz * from.y + cz * from.z;
      left = Math.min(left, spot.x - spot.r);
      right = Math.max(right, spot.x + spot.r);
      bottom = Math.min(bottom, spot.y - spot.r);
      top = Math.max(top, spot.y + spot.r);
      back = Math.min(back, spot.z - spot.r);
      front = Math.max(front, spot.z + spot.r);
    }
    // Keep near-tangent contacts in the exact solver despite roundoff.
    const pad = 1e-7;
    this.lower.x = left - pad; this.lower.y = bottom - pad; this.lower.z = back - pad;
    this.upper.x = right + pad; this.upper.y = top + pad; this.upper.z = front + pad;
    const i = this.shape.inverseInertia;
    this.xx = ax * ax * i.x + bx * bx * i.y + cx * cx * i.z;
    this.xy = ax * ay * i.x + bx * by * i.y + cx * cy * i.z;
    this.xz = ax * az * i.x + bx * bz * i.y + cx * cz * i.z;
    this.yy = ay * ay * i.x + by * by * i.y + cy * cy * i.z;
    this.yz = ay * az * i.x + by * bz * i.y + cy * cz * i.z;
    this.zz = az * az * i.x + bz * bz * i.y + cz * cz * i.z;
  }
}

const SUBSTEPS = 5;
const BOUNCE_FROM = 130;
// Ignore repeated solver contacts on the same surface while still hearing
// the floor, for instance, if a coin slides down a wall and lands.
const SIDE = 1, VERTICAL = 2, DEPTH = 4;
/** A wall that appears around a body moves it out over several steps instead of shooting it away. */
const DEEPEST_PUSH = 5;
const STIFFEN_AFTER = 2.4;
const REST_AFTER = 5.6;

// Static text and controls only change on layout. Expand each into the cells
// reachable by a gift so a substep needs just one lookup, in original order.
const CELL = 96;
class Shelves {
  private readonly rows = new Map<number, Map<number, Box[]>>();

  constructor(readonly boxes: Box[]) {
    for (const box of boxes) {
      for (let y = Math.floor(box.bottom / CELL) - 1; y <= Math.floor(box.top / CELL) + 1; y++) {
        let row = this.rows.get(y);
        if (!row) this.rows.set(y, row = new Map());
        for (let x = Math.floor(box.left / CELL) - 1; x <= Math.floor(box.right / CELL) + 1; x++) {
          let cell = row.get(x);
          if (!cell) row.set(x, cell = []);
          cell.push(box);
        }
      }
    }
  }

  near({ x, y }: Vec3, reach: number): Box[] | undefined {
    if (reach > CELL) return this.boxes;
    return this.rows.get(Math.floor(y / CELL))?.get(Math.floor(x / CELL));
  }
}

export class World {
  readonly bodies: Body[] = [];
  onContact?: (a: Body, b: Body | null) => void;
  private shelves = new Shelves([]);
  get boxes(): readonly Box[] { return this.shelves.boxes; }
  set boxes(boxes: Box[]) { this.shelves = new Shelves(boxes); }
  gravity = 2500;
  floor = 0;
  left = -Infinity;
  right = Infinity;
  depth = 48;
  walls: Array<(x: number, y: number, z: number) => { away: Vec3; gap: number }> = [];
  private substepSeconds = 0;
  private age = 0;
  private calm = 0;
  private hot: Body[] = [];
  private sweep: Array<{ body: Body; left: number; travel: number }> = [];

  get asleep(): boolean {
    return !this.bodies.some((body) => body.held) && (this.calm > .3 || this.age > REST_AFTER);
  }

  wake(): void {
    this.calm = 0;
    this.age = 0;
  }

  step(dt: number): void {
    for (const body of this.bodies) body.beginStep();
    if (this.asleep) return;
    this.age += dt;
    this.pair(dt);
    for (let i = 0; i < SUBSTEPS; i++) this.substep(dt / SUBSTEPS);
    this.calm = this.bodies.some(body => body.held || body.speed >= 12) ? 0 : this.calm + dt;
  }

  private pair(dt: number): void {
    // Positions and velocities cannot change until substeps begin. Cache
    // each sweep bound and speed once rather than evaluating Math.hypot
    // for every candidate pair; preserve the original stable sweep order.
    const sorted = this.sweep;
    let minY = Infinity;
    let maxY = -Infinity;
    let minX = Infinity;
    let maxX = -Infinity;
    let maxTravel = 0;
    for (let i = 0; i < this.bodies.length; i++) {
      const body = this.bodies[i]!;
      const left = body.position.x - body.shape.reach;
      const travel = body.speed * dt;
      maxTravel = Math.max(maxTravel, travel);
      minX = Math.min(minX, left);
      maxX = Math.max(maxX, left);
      minY = Math.min(minY, body.position.y);
      maxY = Math.max(maxY, body.position.y);
      const cached = sorted[i];
      if (cached) { cached.body = body; cached.left = left; cached.travel = travel; }
      else sorted.push({ body, left, travel });
    }
    sorted.length = this.bodies.length;
    // Large showers can form tall narrow columns. Sweep along their longer axis.
    const vertical = sorted.length > 96 && maxY - minY > maxX - minX;
    if (vertical) {
      for (const entry of sorted) entry.left = entry.body.position.y - entry.body.shape.reach;
    }
    sorted.sort((a, b) => a.left - b.left);
    this.hot.length = 0;
    sorted.forEach(({ body: a, travel }, i) => {
      const own = a.shape.reach + 3 + travel;
      // A slow neighbour must not hide a faster body further down the sweep.
      const end = (vertical ? a.position.y : a.position.x) + own + maxTravel;
      for (let j = i + 1; j < sorted.length; j++) {
        const { body: b, left, travel: otherTravel } = sorted[j]!;
        if (left > end) break;
        const room = own + b.shape.reach + otherTravel;
        const x = a.position.x - b.position.x;
        const y = a.position.y - b.position.y;
        const z = a.position.z - b.position.z;
        if (x * x + y * y + z * z < room * room) this.hot.push(a, b);
      }
    });
  }

  private substep(h: number): void {
    this.substepSeconds = h;
    const stiff = clamp((this.age - STIFFEN_AFTER) / (REST_AFTER - STIFFEN_AFTER)) ** 2 * 60;
    const drag = Math.exp(-h * (.25 + stiff));
    const spinDrag = Math.exp(-h * (1.1 + stiff));
    const pull = this.gravity * h / (1 + stiff * .2);
    for (const body of this.bodies) {
      const { position: p, velocity: v, spin: s, before, turned } = body;
      if (!body.held) v.y -= pull;
      before.x = p.x; before.y = p.y; before.z = p.z;
      turned.x = 0; turned.y = 0; turned.z = 0;
      body.hit.speed = 0;
      p.x += v.x * h; p.y += v.y * h; p.z += v.z * h;
      body.spinBy(s.x * h, s.y * h, s.z * h);
      body.refresh();
    }
    for (let i = 0; i < this.hot.length; i += 2) this.collide(this.hot[i]!, this.hot[i + 1]!);
    for (const body of this.bodies) this.contain(body);
    for (const { position: p, velocity: v, spin: s, before, turned, hit, material } of this.bodies) {
      const profile = materials[material];
      const loss = 1 / (1 + profile.damping * h);
      v.x = (p.x - before.x) / h * drag * loss;
      v.y = (p.y - before.y) / h * drag * loss;
      v.z = (p.z - before.z) / h * drag * loss;
      s.x = turned.x / h * spinDrag * loss;
      s.y = turned.y / h * spinDrag * loss;
      s.z = turned.z / h * spinDrag * loss;
      if (hit.speed > BOUNCE_FROM) {
        const lift = hit.speed * profile.bounce - (v.x * hit.x + v.y * hit.y + v.z * hit.z);
        v.x += hit.x * lift; v.y += hit.y * lift; v.z += hit.z * lift;
      }
    }
  }

  private collide(a: Body, b: Body): void {
    const p = a.position;
    const q = b.position;
    const near = a.shape.reach + b.shape.reach;
    const ox = p.x - q.x;
    const oy = p.y - q.y;
    const oz = p.z - q.z;
    if (ox * ox + oy * oy + oz * oz > near * near) return;
    if (ox + a.upper.x < b.lower.x || ox + a.lower.x > b.upper.x ||
        oy + a.upper.y < b.lower.y || oy + a.lower.y > b.upper.y ||
        oz + a.upper.z < b.lower.z || oz + a.lower.z > b.upper.z) return;
    for (const i of a.spots) {
      const cx = p.x + i.x - q.x;
      const cy = p.y + i.y - q.y;
      const cz = p.z + i.z - q.z;
      const reach = b.shape.reach + i.r;
      if (cx * cx + cy * cy + cz * cz > reach * reach) continue;
      if (cx + i.r < b.lower.x || cx - i.r > b.upper.x ||
          cy + i.r < b.lower.y || cy - i.r > b.upper.y ||
          cz + i.r < b.lower.z || cz - i.r > b.upper.z) continue;
      for (const j of b.spots) {
        const x = p.x + i.x - q.x - j.x;
        const y = p.y + i.y - q.y - j.y;
        const z = p.z + i.z - q.z - j.z;
        const room = i.r + j.r;
        const gap = x * x + y * y + z * z;
        if (gap >= room * room || gap === 0) continue;
        const distance = Math.sqrt(gap);
        const nx = x / distance, ny = y / distance, nz = z / distance;
        let rebound = 0;
        const responsive = a.material !== 'default' || b.material !== 'default';
        if (a.measurePairImpacts || b.measurePairImpacts || responsive) {
          // A stationary pile under one falling gift must not sound every gift.
          const va = -(a.velocity.x * x + a.velocity.y * y + a.velocity.z * z) / distance;
          const vb = (b.velocity.x * x + b.velocity.y * y + b.velocity.z * z) / distance;
          const closing = va + vb;
          if (a.measurePairImpacts) a.approach(b, Math.min(va, closing), nx, ny, nz);
          if (b.measurePairImpacts) b.approach(a, Math.min(vb, closing), -nx, -ny, -nz);
          // Only return energy from the current approach, never from a deep
          // overlap introduced by spawning a gift inside an existing pile.
          if (responsive && closing > BOUNCE_FROM) {
            rebound = Math.min(room - distance, closing * this.substepSeconds) *
              Math.min(materials[a.material].bounce, materials[b.material].bounce);
          }
        }
        this.onContact?.(a, b);
        this.push(a, b, i, j, nx, ny, nz, room - distance, rebound);
      }
    }
  }

  private contain(body: Body): void {
    const { position: p } = body;
    if (p.y + body.lower.y <= this.floor || p.z + body.lower.z <= -this.depth || p.z + body.upper.z >= this.depth ||
        p.x + body.lower.x <= this.left || p.x + body.upper.x >= this.right) {
      for (const spot of body.spots) {
        const { r } = spot;
        const down = this.floor + r - p.y - spot.y;
        if (down > 0) {
          this.onContact?.(body, null);
          this.press(body, spot, 0, 1, 0, down);
        }
        const back = r - this.depth - p.z - spot.z;
        if (back > 0) this.press(body, spot, 0, 0, 1, back);
        const front = p.z + spot.z + r - this.depth;
        if (front > 0) this.press(body, spot, 0, 0, -1, front);
        const left = this.left + r - p.x - spot.x;
        if (left > 0) this.press(body, spot, 1, 0, 0, left);
        const right = p.x + spot.x + r - this.right;
        if (right > 0) this.press(body, spot, -1, 0, 0, right);
      }
    }
    for (const wall of this.walls) {
      for (const spot of body.spots) {
        const { away, gap } = wall(p.x + spot.x, p.y + spot.y, p.z + spot.z);
        if (gap < spot.r) this.press(body, spot, away.x, away.y, away.z, Math.min(spot.r - gap, DEEPEST_PUSH));
      }
    }
    const { reach } = body.shape;
    if (!this.boxes.length) return;
    const nearby = this.shelves.near(p, reach);
    if (!nearby) return;
    for (const box of nearby) {
      if (p.x + body.upper.x < box.left || p.x + body.lower.x > box.right ||
          p.y + body.lower.y > box.top || p.y + body.upper.y < box.bottom) continue;
      for (const spot of body.spots) this.shelve(body, spot, box);
    }
  }

  private shelve(body: Body, spot: Ball, box: Box): void {
    const { round } = box;
    const room = spot.r + round;
    const x = body.position.x + spot.x;
    const y = body.position.y + spot.y;
    const left = box.left + round;
    const right = box.right - round;
    const top = box.top - round;
    const bottom = box.bottom + round;
    const dx = x - clamp(x, left, right);
    const dy = y - clamp(y, bottom, top);
    const squared = dx * dx + dy * dy;
    if (squared >= room * room) return;
    const gap = Math.sqrt(squared);
    if (gap > 0) {
      this.press(body, spot, dx / gap, dy / gap, 0, Math.min(room - gap, DEEPEST_PUSH));
      return;
    }
    const up = top - y;
    const west = x - left;
    const east = right - x;
    const least = Math.min(up, west, east);
    this.press(body, spot, least === west ? -1 : least === east ? 1 : 0, least === up ? 1 : 0, 0, DEEPEST_PUSH);
  }

  private press(body: Body, spot: Ball, nx: number, ny: number, nz: number, depth: number): void {
    const surface = nz ? DEPTH : ny ? VERTICAL : SIDE;
    body.contacts |= surface;
    const { velocity: v, hit } = body;
    const speed = -(v.x * nx + v.y * ny + v.z * nz);
    if (speed > BOUNCE_FROM && speed > body.impact && !(body.previousContacts & surface)) body.strike(null, speed, nx, ny, nz);
    if (speed > hit.speed) {
      hit.x = nx; hit.y = ny; hit.z = nz; hit.speed = speed;
    }
    this.push(body, null, spot, spot, nx, ny, nz, depth);
  }

  private push(a: Body, b: Body | null, i: Ball, j: Ball, nx: number, ny: number, nz: number, depth: number, rebound = 0): void {
    const ax = i.x - nx * i.r;
    const ay = i.y - ny * i.r;
    const az = i.z - nz * i.r;
    const bx = j.x + nx * j.r;
    const by = j.y + ny * j.r;
    const bz = j.z + nz * j.r;
    const first = materials[a.material];
    const second = b ? materials[b.material] : first;
    const correction = depth * Math.min(first.stiffness, second.stiffness);
    this.shift(a, b, ax, ay, az, bx, by, bz, nx, ny, nz, correction + rebound);

    let sx = a.position.x - a.before.x + a.turned.y * az - a.turned.z * ay;
    let sy = a.position.y - a.before.y + a.turned.z * ax - a.turned.x * az;
    let sz = a.position.z - a.before.z + a.turned.x * ay - a.turned.y * ax;
    if (b) {
      sx -= b.position.x - b.before.x + b.turned.y * bz - b.turned.z * by;
      sy -= b.position.y - b.before.y + b.turned.z * bx - b.turned.x * bz;
      sz -= b.position.z - b.before.z + b.turned.x * by - b.turned.y * bx;
    }
    const along = sx * nx + sy * ny + sz * nz;
    sx -= along * nx;
    sy -= along * ny;
    sz -= along * nz;
    const slide = Math.sqrt(sx * sx + sy * sy + sz * sz);
    if ((a.material !== 'default' || (b && b.material !== 'default')) && this.substepSeconds > 0) {
      // Centre travel with little slip at the contact patch means rolling.
      // Subtract relative slip so a flat skid cannot also produce a roll.
      const vx = a.velocity.x - (b?.velocity.x ?? 0);
      const vy = a.velocity.y - (b?.velocity.y ?? 0);
      const vz = a.velocity.z - (b?.velocity.z ?? 0);
      const normal = vx * nx + vy * ny + vz * nz;
      const tangent = Math.sqrt(Math.max(0, vx * vx + vy * vy + vz * vz - normal * normal));
      const slip = slide / this.substepSeconds;
      const roll = Math.max(0, tangent - slip);
      a.rub(b, slip, roll);
      b?.rub(a, slip, roll);
    }
    if (slide < 1e-4) return;
    const friction = (first.friction + second.friction) * .5;
    this.shift(a, b, ax, ay, az, bx, by, bz, -sx / slide, -sy / slide, -sz / slide, Math.min(slide, correction * friction));
  }

  private shift(
    a: Body, b: Body | null, ax: number, ay: number, az: number, bx: number, by: number, bz: number,
    nx: number, ny: number, nz: number, distance: number,
  ): void {
    const ux = ay * nz - az * ny;
    const uy = az * nx - ax * nz;
    const uz = ax * ny - ay * nx;
    const lx = a.xx * ux + a.xy * uy + a.xz * uz;
    const ly = a.xy * ux + a.yy * uy + a.yz * uz;
    const lz = a.xz * ux + a.yz * uy + a.zz * uz;
    const wa = a.shape.inverseMass;
    let total = wa + lx * ux + ly * uy + lz * uz;
    let mx = 0;
    let my = 0;
    let mz = 0;
    let wb = 0;
    if (b) {
      const vx = by * nz - bz * ny;
      const vy = bz * nx - bx * nz;
      const vz = bx * ny - by * nx;
      mx = b.xx * vx + b.xy * vy + b.xz * vz;
      my = b.xy * vx + b.yy * vy + b.yz * vz;
      mz = b.xz * vx + b.yz * vy + b.zz * vz;
      wb = b.shape.inverseMass;
      total += wb + mx * vx + my * vy + mz * vz;
    }
    const force = distance / total;
    a.position.x += nx * force * wa;
    a.position.y += ny * force * wa;
    a.position.z += nz * force * wa;
    a.spinBy(lx * force, ly * force, lz * force);
    if (!b) return;
    b.position.x -= nx * force * wb;
    b.position.y -= ny * force * wb;
    b.position.z -= nz * force * wb;
    b.spinBy(-mx * force, -my * force, -mz * force);
  }
}

export function tumble(next: () => number): Quat {
  const a = next() * Math.PI;
  const b = next() * Math.PI;
  const c = Math.sqrt(next());
  const d = Math.sqrt(1 - c * c);
  return chain(
    { x: 0, y: 0, z: Math.sin(a), w: Math.cos(a) },
    { x: d * Math.sin(b), y: c * Math.sin(b), z: 0, w: Math.cos(b) },
  );
}
