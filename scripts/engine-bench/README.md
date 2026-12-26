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

## Landing entry and audio

Use Node with Chromium, the repository dependencies, two isolated built trees and the
same demo artifact under each build. The page and compositor scripts retain the real
sandboxed iframe. The existing `scripts/bench-landing.mjs` diagnostic still isolates
the page and advances one scroll step per animation callback. Use the following
separate probes for fixed wall-clock scrolling and first nonblank compositor samples.

```sh
export CHROMIUM=/usr/bin/chromium
export BASE_URL=http://127.0.0.1:4420/TikTools-app/
export CANDIDATE_URL=http://127.0.0.1:4421/TikTools-app/
node scripts/engine-bench/page.mjs /tmp/pages "$BASE_URL" \
  "${CANDIDATE_URL}?engine=worker" "${CANDIDATE_URL}?engine=visible" "${CANDIDATE_URL}?engine=direct"
OUT=/tmp/cold node scripts/engine-bench/cold.mjs
node scripts/engine-bench/audio.mjs /tmp/contacts 4420 4421
```

- Serve both roots at `/TikTools-app/` with the landing index as the root document.
  Use the same browser cache policy on both origins. The page probes select no motion preference
  and leave the application’s image quality and adapter detection intact.
- `page.mjs` records the intervals between main-thread animation callbacks and
  between story copies or visible GL submissions. It also measures the duration
  of drawImage separately. The first two visits use a fresh context and a repeated
  navigation. The measured scroll lasts six seconds and follows the same five
  segments by elapsed time. The post-test screenshot follows a separate jump back
  to stop 2. Device emulation affects viewport, touch support and pixel density.
- `cold.mjs` requires Python 3, Pillow, NumPy and FFmpeg. It identifies nonblank
  stage pixels in a separate compositor capture using a same-page hidden control.
  The stream may skip frames. Its silent replay uses sampled timestamps. Neither
  capture measures physical display latency. Use `VIDEO=off` to skip encoding.
  Select `MODES=base,geometry,webgpu VIDEO=geometry` for the newer trial. The
  cold-capture tool uses WebGL SwiftShader. For the explicit all-software
  WebGPU control also set `SWIFTSHADER` to the Chromium SwiftShader Vulkan ICD
  as in the [matched lab instructions](../../experiments/hardware/README.md).
  The tool rejects a fallback copy when the requested path was WebGPU.
- `audio.mjs` changes the reported adapter name for functional coverage of the
  full scene set. It records the mixer while moving from 20 to 30 coins, including
  rebounds, and compares callbacks, starts and their associated canvas copies.
  Reported output latency is an estimate. Inspect the recorded WebM separately.
  This probe is excluded from every rendering performance comparison.
- Add `--textured` to the grid runner for the full label shader, or `--visibleOnly`
  to omit the partially culled case. The seeded geometry and pass counts stay fixed.

## Current comparison

See [round 3](../../experiments/results/r3/README.md) for fixed-input and full-page results, and [the portable runner](../../experiments/hardware/README.md) for exact invocations. The quick harness above omits story interactions and cannot validate a switch on the full page.

Use the deployed demo in each local build. The page test needs three URLs with independent build roots, a shared demo revision and the real iframe sandbox. The startup trace records actual font promises, model worker requests and responses, resource timings, label draws, context setup, program queries and blank-image checks. A direct GL draw can be a shadow submission. Use the first matching compositor sample for comparisons between backends. No probe inserts a new blocking GL read.

Do not combine the primary interval counters with the separate marked replay. The latter can start with an already reduced scale and includes extra work, especially on a transferred ImageBitmap. An observed pose proves that a compositor sample contained it. Missing samples and the final display path are outside this test.
