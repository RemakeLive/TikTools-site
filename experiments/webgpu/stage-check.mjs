import { decodePack } from '@stage/engine/models.ts';
import { grid } from '../../scripts/engine-bench/grid.mjs';
import { createStage } from './stage.mjs';

function difference(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
  return sum / a.length;
}

// Render a small non-row-aligned target. Compare against the original CPU
// animation and PackedVisibility on the same adapter, pipelines and model.
export async function checkStage(gpu, bytes) {
  const adapter = await gpu.requestAdapter();
  if (!adapter) throw Error('No WebGPU adapter for stage check');
  const timestamps = adapter.features.has('timestamp-query');
  const device = await adapter.requestDevice({ requiredFeatures: timestamps ? ['timestamp-query'] : [] });
  const width = 264, height = 144;
  const config = { width, height, packed: true, count: 113, mixed: true };
  const machine = decodePack(bytes);
  const reference = grid({ machine }, config);
  device.pushErrorScope('validation');
  const stage = await createStage(device, { lightweight: true, multisampled: true });
  try {
    const motion = stage.grid(machine, config);
    const results = [];
    for (const index of [0, 17]) {
      const { shot: original, draws } = reference.frame(index);
      // Shift only the camera for the second pose. A single shared visible
      // count or instance range cannot pass the shadow check in both poses.
      const shot = index ? { ...original, camera: { ...original.camera, shift: { x: .35, y: 0 } } } : original;
      const direct = stage.render(shot, draws, width, height);
      const expected = await stage.readPixels();
      const indirect = stage.render(shot, [motion.at(index)], width, height);
      const actual = await stage.readPixels();
      const { count, shadowCount } = await motion.counts();
      if (direct.colorCount !== count || direct.shadowCount !== shadowCount || shadowCount !== 29 ||
          (index ? !(count > 0 && count < shadowCount) : count !== 29)) throw Error('Unexpected visible counts');
      if (indirect.uploadBytes !== 4 || indirect.indirectCalls !== 2 || indirect.drawCalls !== 3) {
        throw Error('Expected one frame update and two indirect draws plus resolve');
      }
      const mae = difference(expected, actual);
      if (!(mae < .5) || !actual.some(v => v !== 0)) throw Error('Unexpected grid image');
      results.push({ index, count, shadowCount, mae });
    }

    const { shot, draws } = reference.frame(29);
    const source = (width, channel) => {
      const data = new Uint8Array(width * 7 * 4);
      for (let i = 0; i < data.length; i += 4) data[i + channel] = data[i + 3] = 255;
      return { width, height: 7, data };
    };
    const texture = stage.picture(source(5, 0));
    const picture = { texture, across: [1, 0, 0, 0], upward: [0, 1, 0, 0] };
    const label = { ...draws[0], picture };
    const glass = { ...draws[0], glass: true };
    const ground = { y: -.3, center: shot.focus.center, color: shot.light.floor, strength: .4, radius: 3 };
    const still = () => stage.render({ ...shot, ground }, [label, glass], width - 1, height, true);
    still();
    const red = await stage.readPixels();
    stage.picture(source(3, 2), texture);
    const stats = still();
    const blue = await stage.readPixels();
    if (stats.drawCalls !== 4 || stats.colorCount !== 58 ||
        stats.shadowCount !== 29 || !(difference(red, blue) > .5)) throw Error('Unexpected textured still');
    stage.deletePicture(texture);
    motion.dispose();
    const times = await stage.timings();
    if (timestamps && (times.length !== 6 || times.some(t => !Number.isFinite(t.total)))) {
      throw Error('Missing timestamps');
    }
    const error = await device.popErrorScope();
    if (error) throw Error(error.message);
    return results;
  } finally {
    stage.dispose();
    device.destroy();
  }
}
