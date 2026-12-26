import { javascript, wasm } from './kernel.js';
import { fixture } from './fixture.js';

function verify(js, simd, dy) {
  js.fill(dy, true);
  simd.fill(dy, true);
  if (!js.ranges.every((v, i) => v === simd.ranges[i])) throw Error('different visibility');
  const [visible, offset, shadows] = js.ranges;
  const used = Math.max(visible, offset + shadows) * 16;
  const a = new Uint32Array(js.rows.buffer, js.rows.byteOffset, used);
  const b = new Uint32Array(simd.rows.buffer, simd.rows.byteOffset, used);
  for (let i = 0; i < used; i++) if (a[i] !== b[i]) throw Error('packed word ' + i);
}

function measure({ poses, scene }, module, scalarModule, rounds) {
  const js = javascript(scene, poses);
  const simd = wasm(module, scene, poses);
  const scalar = wasm(scalarModule, scene, poses);
  const runs = [js.fill, scalar.fill, simd.fill, simd.copied];
  const samples = runs.map(() => []);
  const n = poses.length / 14;
  // Batch short calls to keep timer granularity below the typical sample time.
  const repeats = Math.max(1, Math.floor(50000 / n));
  for (const dy of [-4, 4, 0]) {
    verify(js, scalar, dy);
    verify(js, simd, dy);
  }
  const ranges = [...js.ranges];
  for (let round = -15; round < rounds; round++) {
    // Rotate order. Each implementation sees the same sequence of heights.
    for (let slot = 0; slot < runs.length; slot++) {
      const index = (slot + round + 15) % runs.length;
      const fill = runs[index];
      const start = performance.now();
      for (let i = 0; i < repeats; i++) fill(((i + round) & 15) * .5 - 4, true);
      const elapsed = performance.now() - start;
      if (round >= 0) samples[index].push(elapsed / repeats);
    }
  }
  function summary(values) {
    values.sort((a, b) => a - b);
    return [50, 95, 99].map(q => Number(values[Math.ceil(q * rounds / 100) - 1].toFixed(5)));
  }
  const [typedJS, scalarWasm, resident, copyIn] = samples.map(summary);
  return { n, ranges, repeats, wasmBytes: simd.bytes, typedJS, scalarWasm, resident, copyIn };
}

window.benchmark = async ({ bytes, scalarBytes, mesh, rounds, sizes }) => {
  const start = performance.now();
  const module = await WebAssembly.compile(new Uint8Array(bytes));
  const compileMs = performance.now() - start;
  const scalarModule = await WebAssembly.compile(new Uint8Array(scalarBytes));
  const rows = [];
  for (const n of sizes) {
    for (const mixed of [false, true]) {
      rows.push({ mixed, ...measure(fixture(mesh, n, mixed), module, scalarModule, rounds) });
    }
  }
  return { compileMs, rounds, rows };
};
