import { expect, mock, test } from 'bun:test';
import { vec } from '../../landing/src/stage/engine/math.ts';
import { Body, shapeOf, World } from '../../landing/src/stage/engine/physics.ts';
import { pourCoins } from '../../landing/src/stage/pour.ts';

mock.module('../../landing/src/stage/motion.ts', () => ({ dark: { value: false } }));
const { CoinStacks } = await import('../../landing/src/stage/coins.ts');
const { Pit } = await import('../../landing/src/stage/pit.ts');
const pack = { meshes: new Map(), vertices: new ArrayBuffer(0), indices: new Uint32Array() };
const size = { width: 390, height: 220 };

test('a muted coin levels out on impact and its highlight clears on pause', () => {
  const scene = new CoinStacks(pack);
  const coin = () => scene.shoot(size).draws[0]!.instances[0]!;
  scene.set(1, 1);
  scene.update(1 / 60, false);
  expect(coin().at.yy).toBeLessThan(1.45);
  for (let i = 0; i < 60 && coin().at.y > 6.38 / 2; i++) {
    expect(coin().glow).toBe(0);
    scene.update(1 / 60, false);
  }
  expect(coin().at.yy).toBe(1.45);
  expect(coin().glow).toBeGreaterThan(0);
  scene.update(1 / 60, true);
  expect(coin().glow).toBe(0);
});

test('a gift and its sound identify the same illuminated impact', () => {
  for (const kind of ['rose', 'bubble', 'heart'] as const) {
    const pit = new Pit(pack, { floorColor: () => vec() });
    pit.arrange(size, { boxes: [], floor: 0, size: 1 });
    pit.rain([kind], 0);
    const hits: string[] = [];
    pit.onImpact = (_x, _y, _strength, name) => hits.push(name);
    for (let i = 0; i < 120 && !hits.length; i++) pit.update(1 / 60, false);
    expect(hits).toEqual([kind]);
    const gift = () => pit.shoot(size).draws.flatMap(draw => draw.instances)[0]!;
    expect(gift().glow).toBeGreaterThan(0);
    pit.update(1 / 60, true);
    expect(gift().glow).toBe(0);
  }
});

test('stack cues land on rendered contact frames, including only rebounds that visibly lift', () => {
  for (const hz of [20, 24, 30, 50, 60, 90, 100, 120, 144, 240]) {
    for (const lead of [0, .08]) {
      const scene = new CoinStacks(pack);
      const contacts: number[] = [];
      const sounds: number[] = [];
      let frame = 0;
      scene.lead = () => lead;
      scene.onContact = at => sounds.push(frame + Math.round(at.in! * hz));
      scene.set(1, 1, true);
      let previous = Infinity;
      for (frame = 1; frame <= hz * 2; frame++) {
        scene.update(1 / hz, false);
        const y = scene.shoot(size).draws[0]!.instances[0]!.at.y;
        if (y === 6.38 / 2 && y < previous) contacts.push(frame);
        previous = y;
      }
      expect(contacts.length).toBeGreaterThanOrEqual(2);
      expect(sounds).toEqual(contacts);
    }
  }
});

test('all 100 stack positions sound individually, and silencing a falling stack cancels future rebounds', () => {
  const scene = new CoinStacks(pack);
  let count = 0;
  scene.onContact = () => count++;
  scene.set(10, 10, true);
  for (let i = 0; i < 150; i++) scene.update(1 / 60, false);
  expect(count).toBe(300);
  const single = new CoinStacks(pack);
  single.onContact = () => { count++; single.silence(); };
  single.set(1, 1, true);
  for (let i = 0; i < 100; i++) single.update(1 / 60, false);
  expect(count).toBe(301);
});

test('simultaneous pile contacts have separate voices and no duplicate gift thud', () => {
  const pit = new Pit(pack, { floorColor: () => vec() });
  pit.arrange(size, { boxes: [], floor: 0, size: 1 });
  pit.rain(['coin', 'coin', 'coin'], 0);
  pit['world'].bodies.forEach((body, i) => {
    Object.assign(body.position, vec(70 + i * 110, 10));
    Object.assign(body.velocity, vec(0, -400));
    Object.assign(body.spin, vec());
    Object.assign(body.rotation, { x: 0, y: 0, z: 0, w: 1 });
  });
  const voices: number[] = [];
  let other = 0;
  pit.onImpact = (_x, _y, _strength, kind, target, voice) => {
    if (kind === 'coin' && target === 'floor') voices.push(voice);
    else other++;
  };
  pit.update(1 / 60, false);
  expect(voices).toEqual([0, 1, 2]);
  expect(other).toBe(0);
  pit.update(1 / 60, true);
  expect(voices).toHaveLength(3);
});

test('a moving coin striking a stationary one registers the approach just on the moving coin', () => {
  const world = new World();
  const shape = shapeOf([{ ...vec(), r: 5 }]);
  const moving = new Body(shape, vec(20, 100));
  const still = new Body(shape, vec(35, 100));
  moving.measurePairImpacts = still.measurePairImpacts = true;
  moving.velocity.x = 600;
  world.bodies.push(moving, still);
  world.step(1 / 60);
  expect(moving.impact).toBeGreaterThan(500);
  expect(still.impact).toBe(0);
});

test('the first tray coin sounds at the recorded low point, before the rebound', () => {
  const pour = pourCoins();
  const t = pour.contacts[0]!;
  const y = (time: number) => pour.at(time)[0]!.at.y;
  expect(pour.at(t - 1 / 60)[0]!.glow).toBe(0);
  expect(pour.at(t)[0]!.glow).toBeGreaterThan(0);
  expect(pour.at(t + .2)[0]!.glow).toBe(0);
  expect(y(t - 1 / 60)).toBeGreaterThan(y(t));
  expect(y(t + 1 / 60)).toBeGreaterThan(y(t));
});

test('sliding against a wall still allows the next floor strike', () => {
  const world = new World();
  world.left = 0;
  const body = new Body(shapeOf([{ ...vec(), r: 5 }]), vec(4, 10));
  world.bodies.push(body);
  world.step(1 / 60);
  expect(body.impact).toBe(0);
  body.velocity.y = -400;
  world.step(1 / 60);
  expect(body.impact).toBeGreaterThan(390);
});

test('a coin grazing one neighbor can hit a different one on the next tick', () => {
  const world = new World();
  world.gravity = 0;
  const shape = shapeOf([{ ...vec(), r: 5 }]);
  const moving = new Body(shape, vec(0, 100));
  moving.measurePairImpacts = true;
  world.bodies.push(moving, new Body(shape, vec(9.999, 100)), new Body(shape, vec(0, 85)));
  world.step(1 / 60);
  expect(moving.impact).toBe(0);
  moving.velocity.y = -600;
  world.step(1 / 60);
  expect(moving.impact).toBeGreaterThan(500);
});

test('enabling sound during the muted opening arms one pending impact, without replaying settled coins', () => {
  const scene = new CoinStacks(pack);
  let contacts = 0;
  scene.onContact = () => { contacts++; scene.silence(); };
  scene.set(10, 2, false);
  for (let i = 0; i < 8; i++) scene.update(1 / 60, false);
  expect(contacts).toBe(0);
  expect(scene.solid()).toBe(false);
  scene.armPendingContacts();
  for (let i = 0; i < 120; i++) scene.update(1 / 60, false);
  expect(contacts).toBe(1);
  expect(scene.solid()).toBe(true);
  scene.armPendingContacts();
  for (let i = 0; i < 120; i++) scene.update(1 / 60, false);
  expect(contacts).toBe(1);
});

test('a mixed collision gives one cue and both gifts react even when the heart starts still', () => {
  for (const incoming of [0, -500]) {
    const pit = new Pit(pack, { floorColor: () => vec() });
    pit.arrange(size, { boxes: [], floor: 0, size: 1 });
    pit.rain(['coin', 'heart'], 0);
    const world = pit['world'];
    world.gravity = 0;
    world.bodies.forEach((body, i) => {
      Object.assign(body.position, vec(150 + 55 * i, 100));
      Object.assign(body.velocity, vec(i ? incoming : 700));
      Object.assign(body.spin, vec());
      Object.assign(body.rotation, { x: 0, y: 0, z: 0, w: 1 });
    });
    const sounds: string[][] = [];
    pit.onImpact = (_x, _y, _strength, a, b) => sounds.push([a, b].sort());
    for (let i = 0; i < 5 && !sounds.length; i++) pit.update(1 / 60, false);
    expect(sounds).toEqual([['coin', 'heart']]);
    const gifts = pit.shoot(size).draws.flatMap(draw => draw.instances);
    expect(gifts).toHaveLength(2);
    expect(gifts.every(g => g.glow! > 0)).toBe(true);
  }
});

test('the pit follows moving surface contact and goes quiet on reduced motion and rest', () => {
  const pit = new Pit(pack, { floorColor: () => vec() });
  pit.arrange(size, { boxes: [], floor: 0, size: 1 });
  pit.rain(['coin'], 0);
  const body = pit['world'].bodies[0]!;
  Object.assign(body.position, vec(60, 6));
  Object.assign(body.rotation, { x: 0, y: 0, z: 0, w: 1 });
  Object.assign(body.velocity, vec(550, -80));
  const speeds: number[] = [];
  pit.onFriction = (_x, _y, a, b, slide, roll) => {
    expect([a, b]).toEqual(['coin', 'floor']);
    speeds.push(Math.max(slide, roll));
  };
  pit.update(1 / 60, false);
  expect(speeds[0]).toBeGreaterThan(45);
  for (let i = 0; i < 90; i++) if (pit.update(1 / 60, true) === 'rest') break;
  expect(pit.update(1 / 60, false)).toBe('rest');
  expect(speeds).toHaveLength(1);
});
