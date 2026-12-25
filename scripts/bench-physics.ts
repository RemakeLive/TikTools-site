import { Body, World } from '../landing/src/stage/engine/physics.ts';
import { vec, random } from '../landing/src/stage/engine/math.ts';
import { giftShape, giftKinds } from '../landing/src/stage/gifts.ts';

// Fixed density and seed. Discard the first run to warm up the JIT.
function sample(count: number, obstacles: number): number[] {
  const world = new World();
  const next = random(777);
  world.left = 0;
  world.right = 1280;
  world.boxes = Array.from({ length: obstacles }, (_, i) => ({
    left: i * 900 / obstacles, right: (i + 1) * 900 / obstacles,
    top: 500 + i % 5, bottom: 460, round: 1,
  }));
  for (let i = 0; i < count; i++) {
    const position = vec(next() * 1200 + 40, next() * count * 6 + 50, next() * 50 - 25);
    world.bodies.push(new Body(giftShape(giftKinds[i % 4]!, .75), position));
  }
  return Array.from({ length: 90 }, () => {
    const start = performance.now();
    world.step(1 / 60);
    return performance.now() - start;
  });
}

for (const [count, obstacles] of [[60, 40], [120, 400], [240, 400], [1000, 400]] as const) {
  sample(count, obstacles);
  const times = Array.from({ length: 3 }, () => sample(count, obstacles)).flat().sort((a, b) => a - b);
  const ms = (fraction: number) => times[Math.floor(fraction * times.length)]!.toFixed(2);
  console.log(`${count} bodies, ${obstacles} obstacles — median ${ms(.5)} ms, p95 ${ms(.95)} ms per step`);
}
