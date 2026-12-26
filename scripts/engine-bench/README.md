# Compare the Stage renderer in Chromium

Run from a checkout containing this harness with Bun, Playwright Chromium and
installed project dependencies in each working tree. The first path is the
baseline. The optional second path is the candidate. Supply a fresh output
directory to avoid mixing runs.

```sh
bun test scripts/engine-bench/metrics.test.mjs
bun scripts/engine-bench/run.mjs ../base . --out /tmp/stage-quick --software
bun scripts/engine-bench/run.mjs ../base . --out /tmp/stage-large --software \
  --cases machine,1000,5000,10000,100000 --profiles desktop,phone --rounds 3
```

- Use `--chrome /path/to/chromium` to select a specific executable.
  `--software` requests SwiftShader for this isolated local benchmark browser.
  For a hardware check use `--requireGPU` alone. It rejects recognized software
  adapters, unknown renderer IDs and the lightweight path. Inspect the reported
  adapter before drawing hardware conclusions.
- By default the baseline reuses mutable object transforms. The candidate writes
  into a reusable packed stream. `--objects` uses object inputs on both sides.
- Default desktop and emulated phone backings are 544×306 and 298×323.
  `--highResolution` selects 1366×768 and 780×844. Both sides retain their normal
  in-motion shader path. The phone profile changes browser parameters on this
  host. It cannot measure the hardware or thermal limits of a physical phone.
- The quick case runs the Machine and both 1,000-instance grids on desktop.
  Use `--visibleOnly` to skip the mixed grid.
  The default is 10 measured frames per case, 5 at 100,000 instances. Use
  `--samples 100` for longer runs and `--timeout 300` to increase the default
  90-second limit per case and checkout. Failure files and a nonzero exit status
  identify incomplete cases. Avoid running other timing jobs concurrently.
  The checkout order alternates between pairs. Each case starts a fresh browser.

## Workload and evidence

Bun bundles stage modules directly from each working tree. The browser loads
the original model data via local Playwright routes. The harness runs the real
WebGL2 renderer, including shadows, color, resolution of antialiased edges, and
presentation to a visible 2D canvas. Machine replays ten frozen camera and
animation poses. The dense scenes rotate, translate and tint the 120-triangle
`cartridge_label` mesh on a seeded grid. The mixed case offsets three of four
objects beyond both frusta while still updating every transform. At 100,000
objects many projected shapes can be smaller than a pixel. These are synthetic
stress tests alongside the original scene.

Each result JSON includes raw warm frames and nearest-rank p50, p95 and p99
in milliseconds. With fewer than 100 frames p99 is the maximum. Two untimed
frames precede measurement. Interpret the fields separately.

- `firstFrameMs` goes from local model fetch through the first drained frame.
  It includes pack decoding, shader compilation, scene preparation and a browser
  animation tick. It excludes app navigation, bundling and network download.
- `update`, `render`, `present` measure host wall time for scene input,
  renderer submission and the canvas copy call. `submit` combines them.
  Calls can block on the driver. Machine input is a precomputed pose lookup.
- `fenceWait` measures queue completion after presentation, including 1 ms
  polling and browser scheduling. `total` includes submission and this wait.
  `interval` measures consecutive start times under this serialized protocol.
  These figures exclude the rest of the landing page and display scanout.
- `gpu` measures the render call using EXT_disjoint_timer_query_webgl2 where
  supported. Unavailable or disjoint samples are null. SwiftShader times
  software work. `cpuMs` sums CDP CPU deltas by process type over the measured
  batch, including the browser's GPU process.
- `memory` counts known CPU typed arrays and current WebGL buffer allocations
  observed after renderer setup. It excludes initial static buffers, textures,
  framebuffers and driver overhead. CDP heap snapshots are noisy and can include
  garbage. Neither measure is a complete estimate of GPU resident memory.
- `signatures` checks the camera, lighting, mesh names and per-instance transforms
  regenerated at float precision for every measured input. Different inputs,
  backings, adapters or model data fail the comparison. Timing excludes this
  validation, PNG export and pixel readback. PNGs cover every Machine pose and
  the final grid frame. The second run of each pair records silhouette overlap
  and mean absolute premultiplied RGBA error on the union with alpha above
  8/255. Inspect these and per-pass counts before interpreting speed changes.
