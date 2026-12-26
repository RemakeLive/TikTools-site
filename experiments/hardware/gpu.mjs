import { fixedGrid } from './optional.mjs';
import { createStage } from '../webgpu/stage.mjs';
import { sceneFor } from './replay.mjs';
import { gridShot } from '../../scripts/engine-bench/grid.mjs';

const now = () => performance.now();
export async function gpu(canvas, packs, config, tape, reference, api = navigator.gpu) {
  const adapter = await api?.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter) throw Object.assign(Error('No hay un adaptador disponible'), { unavailable: true });
  const timer = adapter.features.has('timestamp-query');
  const { lightweight, multisampled } = reference;
  const { detailed, width, height, count, still } = config;
  const device = await adapter.requestDevice({ requiredFeatures: timer ? ['timestamp-query'] : [] });
  let stage;
  try {
    let failed;
    device.lost.then(e => { failed = Error('WebGPU device lost ' + e.message); });
    device.addEventListener('uncapturederror', event => { failed = event.error; });
    stage = await createStage(device, { canvas, lightweight, detailed, multisampled });
    const info = adapter.info;
    const scene = !count && sceneFor(stage, packs, config, tape, true);
    const shot = gridShot(width / height);
    const source = count && !config.fullGeometry ? fixedGrid(packs, config, stage.shadowSize) : packs;
    const motion = count && stage.grid(source.machine, config);
    return {
      info: { adapter: [info?.vendor, info?.architecture, info?.device, info?.description].filter(Boolean).join(' ') || 'WebGPU',
        fallback: info?.isFallbackAdapter ?? null, timer, multisampled, lightweight,
        samples: multisampled ? 4 : 1, effectiveSamples: multisampled && (!lightweight || still) ? 4 : 1,
        backing: [width, height], shadowSize: stage.shadowSize, format: stage.format },
      dispose() { stage.dispose(); device.destroy(); },
      async end() {
        await device.queue.onSubmittedWorkDone();
        await stage.timings();
        if (failed) throw failed;
      },
      async run(index, capture = false, streaming = false) {
        const start = now();
        const pose = motion ? { target: index, shot, draws: [motion.at(index)] } : scene.frame(index);
        const updated = now();
        const stats = stage.render(pose.shot, pose.draws, width, height, still, !streaming);
        if (streaming) return;
        const submitted = now();
        // Queue the copy in the same task as getCurrentTexture(), before presentation.
        const readback = capture ? stage.readPixels() : undefined;
        await device.queue.onSubmittedWorkDone();
        const done = now();
        const pixels = await readback;
        const times = await stage.timings();
        if (failed) throw failed;
        let { colorCount, shadowCount, triangles: colorTriangles, shadowTriangles } = stats;
        if (motion) {
          // Verify the actual indirect counters separately from the timed work.
          const counts = await motion.counts();
          const tris = pose.draws[0].mesh.count / 3;
          colorCount = counts.count;
          shadowCount = counts.shadowCount;
          colorTriangles = colorCount * tris;
          shadowTriangles = shadowCount * tris;
        }
        return { index, target: pose.target, ...stats, still, colorCount, shadowCount, colorTriangles, shadowTriangles,
          gpu: times.find(t => t.frame === stats.frame) ?? null, pixels, update: updated - start,
          submission: submitted - updated, wait: done - submitted, elapsed: done - start, diagnostics: now() - done };
      },
    };
  } catch (error) {
    stage?.dispose();
    device.destroy();
    throw error;
  }
}
