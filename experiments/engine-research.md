# Stage rendering decisions

**Prioritize the cost of drawing the Machine.** Specializing its shader improved the replay on this host. Packed transforms reduced median host submission time in the dense scenes, which still spent most of their time rendering. Keep the alternative backends experimental until the full page shows a repeatable gain at matched quality.

## Where the time went

These are separate Linux Chromium 156 experiments against `2e27b7e4`. ANGLE used Vulkan SwiftShader on the CPU. The hardware check rejected this adapter. The phone profile emulated the viewport and density on the same host.

**Shader isolation, `c64aa668`.** Four paired runs of ten Machine poses measured wall time from render entry through the canvas copy. Desktop p50 / p95 fell from 69.35 / 106.23 to 57.94 / 95.62 ms at 544×306. The phone profile went from 67.65 / 103.68 to 56.18 / 102.19 ms at 298×323. The separate motion and rest checks produced 56 byte-identical PNG pairs across Machine, CoinStacks, Shelf and Pit. Keep the full shader for pictures, special materials and active lantern lighting. Check cold compilation separately when adding variants. [KHR_parallel_shader_compile](https://registry.khronos.org/webgl/extensions/KHR_parallel_shader_compile/) allows nonblocking completion checks.

**Renderer replay, `e4217684`.** The desktop run of `scripts/engine-bench` used 544×306, a 512² shadow map and a visible 2D destination. Each cell shows baseline → candidate p50 in milliseconds. The host column includes scene input, submission and the copy call. The timer spans the GL render. The last column includes a fence wait and browser scheduling. These overlapping measurements cannot be summed.

| Scene | Host | GL timer | Through fence |
| --- | ---: | ---: | ---: |
| Machine | 0.76 → 0.52 | 106.09 → 63.51 | 126.54 → 81.23 |
| 1,000 visible | 0.77 → 0.62 | 59.85 → 136.48 | 74.08 → 152.08 |
| 5,000 visible | 1.59 → 1.15 | 200.55 → 278.94 | 226.85 → 295.88 |
| 10,000 visible | 3.18 → 1.71 | 412.18 → 750.42 | 427.74 → 816.86 |
| 100,000 visible | 28.22 → 13.99 | 6,660.42 → 5,422.47 | 6,698.75 → 5,454.53 |

Reversing the order confirmed the direction for Machine (166.75 → 115.01 ms through fence) and 1,000 visible (91.28 → 127.50). Magnitudes varied. With ten samples per case and five at 100,000, p95 and p99 both select the maximum. All 39 paired captures across desktop, repeat and phone matched byte for byte. These probes exclude worker transport and page interaction.

## What to optimize next

- **Draw cost.** Each grid already uses one [instanced draw](https://registry.khronos.org/webgl/specs/latest/2.0/) per geometry pass plus a resolve. Ten thousand 120-triangle labels submit 1.2 million triangles per pass. With 2,500 inside both frusta, each pass drops to 300,000 triangles and the shared upload drops from 640 to 160 kB. Keep separate camera and light lists and preserve glass order. Measure shadow, color and resolve individually before changing geometry. Fragment overdraw remains unknown.
- **Buffers and collisions.** Reuse CPU storage and compare a capacity-sized GL buffer updated via `bufferSubData` against replacing its data store. The table predates this comparison. Check stalls and peak allocations on the target driver. Keep the stable collision sweep for small piles. For large dispersed populations, benchmark [spatial subdivision](https://developer.nvidia.com/gpugems/gpugems3/part-v-physics-simulation/chapter-32-broad-phase-collision-detection-cuda) with swept bounds, deduplicated pairs and deterministic contact order. The label grid exercises no collision solver.
- **Presentation.** Visible WebGL removes the explicit copy but duplicates programs and textures across contexts. A [shared scissored surface](https://threejs.org/manual/pages/multiple-scenes.html) shares resources but must reproduce CSS clipping, stacking, sticky scrolling and retained stills. A worker moves GL submission off the UI thread. [Bitmap transfer](https://html.spec.whatwg.org/multipage/canvas.html#dom-offscreencanvas-transfertoimagebitmap) still needs a destination draw. Limit each slot to one pending frame, recycle transforms, close bitmaps and discard stale results.
- **Rust boundary.** In `experiments/wasm`, resident [SIMD](https://v8.dev/features/simd) saved 0.00166 ms at 64 visible transforms. At 100,000, JS / resident SIMD / SIMD with 11.2 MB copy-in measured 11.6 / 6.2 / 7.7 ms p50. Resident SIMD p99 rose to 50.5 ms versus 27 ms for JS. Test persistent bulk inputs only where transform packing dominates. This kernel excludes GL and object conversion.
- **GPU particles.** For independent particles, let a compute pass alternate between two [buffers usable for storage and vertices](https://github.com/webgpu/webgpu-samples/blob/main/sample/computeBoids/main.ts). Write compact visible indices and indirect draw counts on the GPU. Preserve order for transparency. Keep `firstInstance` zero unless [indirect-first-instance](https://www.w3.org/TR/webgpu/#indirect-first-instance) is enabled. Preserve WebGL2 on unavailable adapters or device loss. Keep audible contacts on the CPU until readback latency and order are verified.

## Full-page acceptance

Replay equal wall-clock scrolling with the demo loaded. Compare cold and warm first visible pixels, input latency and frame intervals at matched [backing dimensions](https://web.dev/articles/device-pixel-content-box), motion tier and visible slots. Then test dynamic resolution separately, logging per-slot scale during motion and at rest. A [frame callback](https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html#animation-frames) or returned copy call cannot establish display time. Discard unavailable or [disjoint GL queries](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/) and request WebGPU timestamps only when supported.

Keep sound opt-in independent of reduced motion. Schedule predictable hits on the audio clock. When frames stall, release each queued impact with its accepted frame and cancel obsolete cues on hide or navigation. Compare cue counts and [estimated output timestamps](https://www.w3.org/TR/webaudio/#dom-audiocontext-getoutputtimestamp) with captured motion. Confirm acoustic latency separately on real devices.
