import { expect, test } from 'bun:test';
import { FixedClock } from '../../landing/src/stage/engine/clock.ts';
import { vec } from '../../landing/src/stage/engine/math.ts';
import { Body, World, shapeOf } from '../../landing/src/stage/engine/physics.ts';
import { Queue } from '../../landing/src/stage/engine/queue.ts';

test('a scene without Vue or WebGL reaches the same state across refresh rates', () => {
  function simulate(hz: number) {
    const world = new World();
    const body = new Body(shapeOf([{ x: 0, y: 0, z: 0, r: 5 }]), vec(40, 120));
    world.bodies.push(body);
    world.right = 100;
    const clock = new FixedClock(1 / 60, 3);
    let ticks = 0;
    for (let frame = 0; frame < hz; frame++) {
      const steps = clock.advance(1 / hz);
      ticks += steps;
      for (let i = 0; i < steps; i++) world.step(clock.step);
    }
    expect(ticks).toBe(60);
    expect(body.position.y).toBeLessThan(120);
    return body.position;
  }
  const expected = simulate(60);
  for (const hz of [30, 90, 120, 144]) expect(simulate(hz)).toEqual(expected);
});

test('a suspended scene drops excess ticks and resumes with fractional frames', () => {
  const clock = new FixedClock(1 / 60, 3);
  expect(clock.advance(30)).toBe(3);
  expect(clock.advance(1 / 120)).toBe(0);
  expect(clock.advance(1 / 120)).toBe(1);
  expect(() => new FixedClock(0, 1)).toThrow(RangeError);
});

test('interleaved producers preserve FIFO order through drain, clear and reuse', () => {
  const queue = new Queue<number>();
  for (let i = 0; i < 10000; i++) {
    queue.push(i);
    if (i % 2 === 0) expect(queue.shift()).toBe(i / 2);
  }
  expect(queue.first).toBe(5000);
  expect(queue.last).toBe(9999);
  expect(queue.length).toBe(5000);
  queue.clear();
  expect(queue.first).toBeUndefined();
  queue.push(7);
  expect(queue.shift()).toBe(7);
  expect(queue.last).toBeUndefined();
  expect(queue.length).toBe(0);
});
