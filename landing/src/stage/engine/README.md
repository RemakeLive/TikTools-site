# Stage engine

This experimental browser library uses WebGL2 and TypeScript. Vite resolves the module worker relative to the library. No Vue component, server, cross-origin isolation, Rust binary or GPU API beyond WebGL2 is required. The landing adapter in [Studio](../studio.ts) owns visibility, frame pacing, accessible motion controls, failure states and contact audio.

## Submit one frame

Import from [index.ts](index.ts). A caller supplies a decoded model pack and a camera and light for its scene. The [Machine](../machine.ts) and [seeded grid](../../../../scripts/engine-bench/grid.mjs) are complete examples of frame inputs.

```ts
import { openBackend, STRIDE, type ModelPack, type Shot } from './index.ts';

export async function makeLayer(canvas: HTMLCanvasElement, pack: ModelPack, onLost: () => void) {
  const context = canvas.getContext('2d');
  const mesh = pack.meshes.get('coin');
  if (!context || !mesh) throw Error('Missing target or mesh');
  const backend = await openBackend(true, onLost);
  let busy = false;
  return {
    draw(shot: Shot, data: Float32Array, count: number, resting = false) {
      if (busy) return false;
      if (data.length < count * STRIDE) throw RangeError('Short transform array');
      const { width, height } = canvas;
      const draws = [{ pack, mesh, instances: [], packed: { data, count } }];
      busy = true;
      backend.submit(shot, draws, width, height, resting, paint => {
        busy = false;
        if (canvas.width === width && canvas.height === height) paint(context);
      });
      return true;
    },
    dispose: () => backend.dispose(),
  };
}
```

Allocate one Float32Array and update it in place. Each instance occupies 16 floats. The first twelve are three affine rows, each ending in a translation component. The last four encode RGB tint and glow. An identity transform uses diagonal values 1, translation 0, white tint and zero glow. Use `writeInstance(data, i * STRIDE, instance)` to convert an object. A packed range offset counts instances. Supply either packed input or object instances. Mesh bounds, vertex arrays and indices remain immutable after decoding.

The submission callback can run immediately or asynchronously. Paint within the callback. The worker closes its bitmap when the callback returns. Treat the callback as an opportunity to copy the image, never as proof of monitor scanout. Discard responses for a hidden, disposed or superseded target. Keep one submission outstanding per target and destroy the backend after use. On loss, terminate any pending state and show a fallback.

## Browser trials

The default landing path, also selectable with `?engine=direct`, uses a shared window WebGL2 canvas and a 2D copy. `?engine=worker` moves rendering to a module worker. The worker eased main-thread stalls but delivered fewer scene frames in the software browser trial. `?engine=visible` exercises [Visible](visible.ts) with a WebGL2 context on each mounted canvas and distinct texture handles per context. This optional backend is bounded to the seven possible landing canvases (including Stage Alerts). It can consume more memory and it has different readback semantics. Use [Renderer](renderer.ts) directly for an application that already owns a single WebGL2 canvas.

The worker has a one-time model upload, recycled transfer buffers, separate camera and light visibility tests and a shared GL instance buffer. A failed startup tries window WebGL2. Later context failure uses the existing still-image fallback. The software adapter keeps the published lightweight scene selection. The [benchmark instructions](../../../../scripts/engine-bench/README.md) explain which paths each comparison actually covers.
