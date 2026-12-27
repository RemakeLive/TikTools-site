# Matched rendering laboratory

This is a separate build. The landing still uses its shared WebGL2 renderer unless the visitor explicitly selects an experiment. The full-screen WebGPU path is optional. A failed startup before mounting falls back to the existing WebGL path. A later device loss falls back to the site's still illustrations.

## Reproduce locally

Use a checkout with Bun, Git and dependencies installed. The builder reads two Git objects, the published engine `2ab2c3ebed240308aa95cea50b864a310b9c0a14` and the previous experiment `235e8fe72b95744ae4f46a99e4f309ba4393d2a0`. A shallow checkout can fetch both objects explicitly. Build from the repository root.

```sh
bun install --frozen-lockfile
bun experiments/hardware/build.mjs /tmp/tiktools-stage
python3 /tmp/tiktools-stage/prueba.py
```

Open the printed loopback URL in the target browser. The package works offline. The Python server serves only the lab, models and [standalone module](LIBRARY.md). The page stores results locally. Use **Detectar GPU** and start with **Recorrido**. Select **Evaluar 60 ms y 60 Hz en hardware** for the WebGL 2 acceptance run. Save each JSON with **Guardar JSON**. Use the actual phone for phone hardware claims. A narrow window or an emulated viewport on a PC runs on the PC.

## 60 millisecond checkpoint

Use the same hardware and quality checks with the separate 60 millisecond target. The CLI writes both the original 60 Hz verdict in `report.gate` and the 60 ms verdict in `report.gate60ms`. The latter controls the exit status for this command. It requires p95 completion, GPU time, CPU submission, submission gaps and observed fence age within 60 ms, a drained mean within budget and at most two pending frames. A pipeline pass still needs separate compositor and live landing checks.

```sh
node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --out /tmp/story-60ms --gate60ms --trajectory
```

## WebGL 2 acceptance run

```sh
node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --out /tmp/story-60 --gate --trajectory
node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --out /tmp/pieces-60 --gate --count 1000
```

Repeat with 5,000 and 10,000 after measuring the smaller workload. The CLI fails closed if hardware cannot be identified. The runner never supplies GPU driver flags to the system trial. It checks the active contexts against the adapter probe and requires a clean revision, matched native-sized backing, MSAA, full shadow dimensions, complete per-pass timer totals, 112 or more serialized samples, and visual parity. In a separate pass it checks at least 672 consecutive commands over at least ten seconds. At 60 Hz the CPU and GPU p95 budgets are 16.67 ms. Read the exact cadence, fence-age and image tolerances in [gate.mjs](gate.mjs). The gate characterizes the rendering pipeline. It cannot confirm display scanout. The separate `--markers` run needs Python Pillow and samples actual compositor images with an intrusive tag. Omit `--gate` for that run.

`--audit` replays opaque camera geometry into an ID target in a separate pass. The depth test uses one pixel-center sample, excluding glass, floor, antialiasing and subpixel edges. Compare submitted counts with `images[].visibility.covered`. The gate requires all grid IDs in each of eight captures distributed across the continuous trajectory. Scene counts are mesh instances. Several can be part of one object. GPU times sum valid scoped queries for compute, shadow, color and resolve as applicable. They exclude the canvas copy and compositor. `present` measures the CPU wall time inside the copy call. `bufferBytes` counts post-instrumentation WebGL buffer allocations and `streamBytes` is CPU staging capacity. Neither measures driver residency. Camera CSS describes shot framing. The laboratory scales the displayed canvas to fit its panel.

The automated route uses the same bundle and a Python 3 server. Node and Playwright write the raw captures, per-frame JSON, camera fixtures and screenshot to fresh directories. Leave both software flags unset on standard devices.

```sh
node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --out /tmp/desktop --trajectory --engines published,round2,lean,gpu,projected,filtered --pace --requireGPU
node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --out /tmp/phone --size 298x323x390x422 --trajectory --pace --requireGPU
node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --out /tmp/dense --count 1000 --engines published,lean,filtered,gpuFull,gpu --samples 5 --rounds 4 --requireGPU
node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --out /tmp/still --size 800x450x1366x768 --engines published,round2,lean,gpu --still --samples 7 --rounds 2 --requireGPU
```

These commands require identified adapters. For the resting phone profile use `--size 739x800x390x422`. This preflights the browser and checks each measured adapter. Unavailable, masked, fallback or known software adapters fail the run. For WebGL alone use `--engines published,round2,lean` for landing views and `--engines published,lean,filtered` for the grid. Browser adapter reports cannot certify the device. Retain the native browser version and machine details alongside the JSON.

Repeat with 5000 and 10000. Add `--mixed` to translate three quarters of the instances out of both frusta. The first two size fields are the framebuffer size, the last two set the shot's CSS framing. Use `--still` for the separate resting-quality check. Use `--chrome PATH` to select the executable. For the explicit Linux software control replace `--requireGPU` with `--chrome /usr/bin/chromium --swiftshader /usr/lib/chromium/vk_swiftshader_icd.json`. This enables Chromium's development WebGPU path only in the test process and restricts Vulkan to SwiftShader. The ordinary Chromium run had no WebGPU adapter. The independent `--software` option controls WebGL alone.

| Variant | Submission | Geometry |
| --- | --- | --- |
| published | The pinned renderer copies from a shared GL canvas to 2D | Original |
| swift | Direct WebGL 2 with constant-index PCF and bounded software sample tests | Original meshes, no grid LOD |
| stream | GPU transform feedback over eight-float seeds, shared across both projections | All 120 triangles per piece per pass |
| packet | WebGL 2 comparison with lightweight repeated-mesh sample culling | Original triangles tested in order |
| round2 | Pinned second-round visible WebGL 2 with projected lighting and software face rejection | Original |
| lean | Visible WebGL 2 using the same `leanOptions` as the page and library | Original meshes, software-only conservative pixel coverage and selective depth draws |
| copy | Current baseline shader and instance loop, then a 2D copy | Original |
| direct | Candidate visible WebGL 2, stable instance buffers | Original |
| projected | Direct with shared softbox calculations | Original |
| faces | Direct with conservative software backface and clip rejection | Original visible faces |
| filtered | Projected plus software rejection, with screen and shadow error bounds for labels | Reduced opaque label geometry where permitted |
| gpuFull | Direct WebGPU with native color, depth, shadow and resolve pipelines | Original |
| gpu | Same WebGPU pipeline with fixed-grid LOD | Reduced opaque labels where permitted |

The WebGPU grid initializes its seed buffer once. A compute pass evaluates all transforms, tests the camera and light independently, and fills two [indirect draw](https://www.w3.org/TR/webgpu/#dom-gpurendercommandsmixin-drawindexedindirect) counters. The grid is opaque. The original scenes retain CPU poses, ordered glass and the original sound scheduler. The shader ports cover all eight source materials, the lamp, TV, floor, decals and motion resolve. `gridPack` bounds the entire trajectory, so both backends use the same per-grid geometry and the original bounds. Only synthetic opaque labels receive this approximation. The sculpted coins stay at their original detail.

## Replay controls

`--trajectory` freezes 56 full Machine shots before testing any renderer. The camera follows the original easing over 28 scroll poses. The next section jumps to stop 2, settles for two simulated seconds, then samples 14 pointer poses. The third section jumps to stop 6. A heart triggers 14 poses with a bell, a separately textured TV alert and coins. The lab decodes the original icons and loads Public Sans before creating the canvases. Each sample follows 12 actual 1/60 s updates. Geometry, lighting, ordered transparent surfaces, texture pixels and camera transforms are shared. This measures renderer work. The full page separately measures the simulation, browser and iframe. Use multiples of 56 timed frames, default 14 per block for eight alternating blocks. The separate streaming pass covers entire traversals with an end fence. Pixel checks run on all 56 poses, with full captures retained for ten.

`--pointer --engines round2,lit,lean` begins at a fresh stop. A prior animation can invalidate shadows even at a fixed camera stop. Report both cases. `lit` adds only shadow reuse, `retained` dirty buffer ranges, `centers` conservative coverage rejection, `lamp` plain-material TV lighting and `seeds` selective depth draws. `opaque` combines buffers, shadow reuse and coverage rejection. `shaded` also adds TV lighting. `lean` further enables the selective depth pass. The isolated color and coverage paths apply to software rendering except for TV lighting, which also applies on hardware. Depth-only work appears under `seedCalls` and `seedTriangles` and contributes to the color timer. Reused shadow passes include zero in valid timer samples.

## Measurement boundaries

- All backends use the same immutable shots and texture fixtures or the same seeded grid. Each backend warms once, then the block order alternates. The first frame includes context and pipeline setup with shared, decoded assets. Browser/driver caches can affect the order. It is not a cold navigation measurement.
- Serialized elapsed time includes simulation of the grid, submission, optional 2D copy and waiting for a fence or [queue completion](https://www.w3.org/TR/webgpu/#dom-gpuqueue-onsubmittedworkdone). Browser polling granularity differs by API. WebGL uses [disjoint timer queries](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/) where available. The total is the sum of shadow, color and resolve. [WebGPU timestamps](https://www.w3.org/TR/webgpu/#timestamp-query) span compute through the last pass. Missing or disjoint results stay unavailable.
- In the serialized run, GPU indirect counts are read back after the timed section. The separate cadence run avoids per-frame fences, counter reads, image capture and timer queries. It drains the queue at the end. Its intervals run between successive render starts. Report total time divided by frames, including the final drain, alongside the interval percentiles. Neither method measures panel scanout. Percentiles use nearest rank. At 20 samples the p99 is the maximum.
- The replay records CPU submission durations, known buffer sizes and writes. GL byte counts cover buffer uploads after instrumentation. GPU byte counts include changed uniforms and instance data, with resource allocations reported separately. The WebGPU texture estimate uses four bytes per depth texel. These are partial allocations. No reliable browser API exposed total graphics memory.
- Readback snapshots use top-first premultiplied RGBA8, mean absolute difference per channel, pixels with any channel off by more than 8, and silhouette intersection over union at alpha > 8. The copy path also checks the 2D destination. PNG previews convert to straight alpha. Capture work is excluded from timings.
- Isolate pixel area with `--engines direct --size 1088x612x1366x768 --shadow 512`, shadow area with `--engines direct --shadow 1024`, and triangle work with `--engines direct,faces --shadow 512`. Use 544×306 and 512 shadow for the control. These diagnostics keep the same camera and light. Standard acceptance uses the original settings throughout.

## Live landing and independent tests

Serve the full site with the matching sandboxed demo. With the development software control, set `SWIFTSHADER` to the exact SwiftShader ICD path and `CHROMIUM` to the system executable. Otherwise omit both. `page.mjs` accepts full local URLs. `MARKERS=1` runs a separate intrusive scroll after timing. The test marks the actual story canvas in the submission task with a 12-bit pose ID, checks alternating black/white cells and a four-bit prefix, and reads matching compositor JPEGs via CDP and Pillow. The marker trace reports first observed sample age and distinct IDs in the requested interval. For the bitmaprenderer path alone, this pass adds a blit to mark the consumed image. Sampling can skip or delay frames. Keep it separate from the unmarked run. `SAMPLED=1` adds a separate six-second pass with eight compositor screenshots bracketed by observed pose IDs and scroll progress.

```sh
export BASE_URL=http://127.0.0.1:4430/TikTools-app/landing/es/
export PREV_URL=http://127.0.0.1:4431/TikTools-app/landing/es/
export CANDIDATE_URL=http://127.0.0.1:4432/TikTools-app/landing/es/
export CHROMIUM=/usr/bin/chromium
unset SWIFTSHADER
SYSTEM_COMPOSITOR=1 MODES=base,round2,lean,bitmap VIDEO=lean OUT=/tmp/cold node scripts/engine-bench/cold.mjs
MARKERS=1 DURATION=6000 node scripts/engine-bench/page.mjs /tmp/visit "$BASE_URL" "${PREV_URL}?engine=geometry" "${CANDIDATE_URL}?engine=lean" "${CANDIDATE_URL}?engine=bitmap"
ENGINE=lean node scripts/engine-bench/audio.mjs /tmp/audio-lean 4432
ENGINE=bitmap node scripts/engine-bench/audio.mjs /tmp/audio-bitmap 4432
ENGINE=geometry node scripts/engine-bench/audio.mjs /tmp/audio-geometry 4431
bun test tests/landing tests/experiments experiments/webgpu scripts/engine-bench/metrics.test.mjs
```

The page trace distinguishes offered, accepted, canceled, pending and submitted poses. It tracks both the requested and the eased camera and age at JS submission. Use `window` for the fixed duration. It includes interval percentiles, the longest gap including quiet edges, and the overrun of the last rAF. The other counters include that last callback. The final rest check requires target agreement, no pending or dirty frame, and restored resolution. The audio test deliberately enables the full scene policy on the software adapter for functional coverage. Use separate output directories for every backend. Match each visible coin contact to a queued event and one mixer start. The recorded stream excludes the physical loudspeaker and display.

For optional Naga and Dawn checks, set `NAGA` and `DAWN` to the external executable and module described in [the WebGPU notes](../webgpu/README.md). `bun experiments/hardware/dawn.mjs PATH_TO_WEBGPU_INDEX_JS /tmp/desktop` replays browser captures offscreen using Node and ImageMagick. Compare this separately from the browser. The older simple-grid harness remains useful for validating the compute kernel alone.

## Check the mobile depth cost

Run the same 298×323 motion test with `--engines published,lean,shaded,projected,filtered,round2`. Repeat with `--engines published,round2,shaded,lean`. The ordinary system compositor can lack GL timer queries. Save the reported adapter and compare within a run. The UI offers **Comparar sin pase previo de profundidad**. This adds `shaded` to the moving Machine comparison. The same `shadedOptions` are exported by the library and selected with `?engine=lean&prepass=off` on the full page. Only the extra software depth draw and its shader branch change. Both options retain the regular depth test, exact shadow settings and color draws. The full WebGL tier bypasses this step. The lightweight profile also applies when the browser denies the preferred context.
