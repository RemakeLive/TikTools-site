import { decodePack } from '@stage/engine/models.ts';
import { gpu } from './gpu.mjs';
import { difference, summary } from './metrics.mjs';

export async function replay(api, io) {
  const { config, results, versions } = io.json('report.json');
  const reference = Object.keys(results)[0];
  const { info, images } = results[reference];
  const packs = {};
  for (const name of ['machine', 'shelf', 'gifts']) packs[name] = decodePack(io.model(name));
  const tape = config.count ? null : { frames: io.json('frames.json'), pictures: [] };
  if (tape) {
    const slots = new Set(tape.frames.flatMap(f => f.draws.flatMap(d => d.picture ? [d.picture.texture] : [])));
    for (const i of slots) tape.pictures[i] = io.picture(i);
  }
  const start = performance.now();
  const stage = await gpu(undefined, packs, config, tape, info, api);
  try {
    const first = await stage.run(0);
    const initAndFirst = performance.now() - start;
    for (let i = 1; i < (config.count ? 3 : tape.frames.length); i++) await stage.run(i);
    const frames = [], checks = [];
    const expected = config.mixed ? Math.ceil(config.count / 4) : config.count;
    for (let i = 0; i < config.samples * config.rounds; i++) {
      const frame = await stage.run(i);
      if (config.count && (frame.colorCount !== expected || frame.shadowCount !== expected)) throw Error('Indirect count mismatch');
      frames.push(frame);
    }
    for (const { index, target, saved } of images) {
      if (saved === false) continue;
      const { pixels } = await stage.run(index, true);
      const original = io.read(reference + '-' + index + '.rgba');
      checks.push({ index, target, ...difference(original, pixels) });
      io.write('dawn-' + index, pixels, original, config);
    }
    const result = { versions, backend: 'Node Dawn offscreen', reference, config, info: stage.info, initAndFirst, first,
      summary: { elapsed: summary(frames.map(f => f.elapsed)), gpu: summary(frames.map(f => f.gpu?.total)) },
      frames, images: checks };
    io.report(result);
  } finally {
    stage.dispose();
  }
}
