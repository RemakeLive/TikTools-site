import { expect, test } from 'bun:test';
import { vec } from '../../landing/src/stage/engine/math.ts';
import { Body, shapeOf, World } from '../../landing/src/stage/engine/physics.ts';

const ball = shapeOf([{ ...vec(), r: 5 }]);
const dt = 1 / 60;

function sphere(material: Body['material'], x: number, y: number): Body {
  const body = new Body(ball, vec(x, y));
  body.material = material;
  body.measurePairImpacts = true;
  return body;
}

test('a head-on strike identifies both materials and opposite normals, then clears', () => {
  const world = new World();
  world.gravity = 0;
  const coin = sphere('coin', 0, 40);
  const heart = sphere('heart', 10, 40);
  coin.velocity.x = 400;
  heart.velocity.x = -400;
  world.bodies.push(coin, heart);
  world.step(dt);
  expect(coin.impactOther).toBe(heart);
  expect(heart.impactOther).toBe(coin);
  expect(coin.impactNormal.x).toBe(-1);
  expect(heart.impactNormal.x).toBe(1);
  expect(coin.velocity.x).toBeLessThan(0);
  expect(heart.velocity.x).toBeGreaterThan(0);
  world.step(dt);
  expect(heart.impactOther).toBeNull();
  expect(heart.impact).toBe(0);
  expect(heart.impactNormal).toEqual(vec());
});

test('a soft target reduces rebound even when the striker is metal', () => {
  function separation(target: Body['material']) {
    const world = new World();
    world.gravity = 0;
    const moving = sphere('coin', 0, 40);
    const still = sphere(target, 10, 40);
    moving.velocity.x = 500;
    world.bodies.push(moving, still);
    world.step(dt);
    return still.velocity.x - moving.velocity.x;
  }
  expect(separation('coin')).toBeGreaterThan(separation('heart'));
  expect(separation('heart')).toBeGreaterThan(separation('rose'));
});

test('floor contacts distinguish a skid from a roll and stop in free flight', () => {
  const world = new World();
  const coin = sphere('coin', 0, 5);
  const rolling = sphere('coin', 50, 5);
  const heart = sphere('heart', 100, 5);
  for (const item of [coin, heart, rolling]) item.velocity.x = 250;
  rolling.spin.z = -50;
  world.bodies.push(coin, heart, rolling);
  world.step(dt);
  expect(coin.slideSpeed).toBeCloseTo(250);
  expect(coin.rollingSpeed).toBe(0);
  expect(coin.velocity.x).toBeGreaterThan(heart.velocity.x);
  expect(rolling.rollingSpeed).toBeCloseTo(250);
  expect(rolling.slideSpeed).toBeCloseTo(0);
  coin.position.y = rolling.position.y = 50;
  world.step(dt);
  expect(coin.slideSpeed).toBe(0);
  expect(rolling.rollingSpeed).toBe(0);
});

test('a glancing contact reports the neighboring gift for both surfaces', () => {
  const world = new World();
  const rose = sphere('rose', 0, 40);
  const heart = sphere('heart', 9.99, 40);
  rose.velocity.y = 160;
  rose.velocity.x = 15;
  world.bodies.push(rose, heart);
  world.step(dt);
  expect(rose.slideOther).toBe(heart);
  expect(heart.slideOther).toBe(rose);
  expect(rose.slideSpeed).toBeGreaterThan(120);
  expect(heart.impact).toBe(0);
});

test('floor hits preserve a rigid surface normal and the bubble bounces highest', () => {
  function rebound(material: Body['material']) {
    const world = new World();
    const item = sphere(material, 0, 5);
    item.velocity.y = -500;
    world.bodies.push(item);
    world.step(dt);
    expect(item.impactOther).toBeNull();
    expect(item.impactNormal).toEqual(vec(0, 1));
    return item.velocity.y;
  }
  const speeds = (['rose', 'heart', 'coin', 'bubble'] as const).map(rebound);
  expect(speeds).toEqual([...speeds].sort((a, b) => a - b));
});
