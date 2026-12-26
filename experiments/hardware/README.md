# Matched rendering laboratory

This is a separate build. The landing still uses its shared WebGL2 renderer unless the visitor explicitly selects an experiment. The full-screen WebGPU path is optional. A failed startup before mounting falls back to the existing WebGL path. A later device loss falls back to the site's still illustrations.

## Reproduce locally

Use a checkout with Bun, Git and dependencies installed. The builder needs the published baseline object `2e27b7e4a52ad1ab30f481a46e66049987f0a2f0` in Git history. A shallow checkout can fetch that object explicitly. Build from the repository root.

```sh
bun install --frozen-lockfile
bun experiments/hardware/build.mjs /tmp/tiktools-stage
python3 /tmp/tiktools-stage/prueba.py
```

Open the printed loopback URL in the target browser. A complete run works offline. The Python server serves only the bundled laboratory, models and standalone [ES module](LIBRARY.md). The page never posts the results. Check the actual adapter, sample count, backing dimensions and warnings in the JSON before comparing runs. Begin with the original views and 1,000 instances. The 100,000 setting can overload a browser process on a software adapter.

The automated route uses the same bundle and a Python 3 server. Node and Playwright write the raw captures, per-frame JSON, camera fixtures and screenshot to fresh directories. Leave both software flags unset on standard devices.

```sh
node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --out /tmp/desktop --pace --samples 7 --rounds 8
node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --out /tmp/phone --size 298x323x390x422 --pace --samples 7 --rounds 8
node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --out /tmp/dense --count 1000 --engines published,direct,filtered,gpuFull,gpu --samples 5 --rounds 4
```

For a hardware-only run, add `--requireGPU` with both software flags omitted. This preflights the browser and checks each measured adapter. Unavailable, masked, fallback or known software adapters fail the run. If the device supports WebGL alone, add `--engines published,direct,filtered`. Browser adapter reports cannot certify the device. Retain the native browser version and machine details alongside the JSON.

Repeat with 5000 and 10000. Add `--mixed` to translate three quarters of the instances out of both frusta. The first two size fields are the framebuffer size, the last two set the shot's CSS framing. Use `--still` for the separate resting-quality check. Use `--chrome PATH` to select the executable. The explicit Linux software control here adds `--chrome /usr/bin/chromium --swiftshader /usr/lib/chromium/vk_swiftshader_icd.json` to all commands. This enables Chromium's development WebGPU path only in the test process and restricts Vulkan to SwiftShader. The ordinary Chromium run had no WebGPU adapter. The independent `--software` option controls WebGL alone.

| Variant | Submission | Geometry |
| --- | --- | --- |
| published | The pinned renderer copies from a shared GL canvas to 2D | Original |
| direct | Candidate visible WebGL 2, stable instance buffers | Original |
| projected | Direct with shared softbox calculations | Original |
| faces | Direct with conservative software backface and clip rejection | Original visible faces |
| filtered | Projected plus software rejection, with screen and shadow error bounds for labels | Reduced opaque label geometry where permitted |
| gpuFull | Direct WebGPU with native color, depth, shadow and resolve pipelines | Original |
| gpu | Same WebGPU pipeline with fixed-grid LOD | Reduced opaque labels where permitted |

The WebGPU grid initializes its seed buffer once. A compute pass evaluates all transforms, tests the camera and light independently, and fills two [indirect draw](https://www.w3.org/TR/webgpu/#dom-gpurendercommandsmixin-drawindexedindirect) counters. The grid is opaque. The original scenes retain CPU poses, ordered glass and the original sound scheduler. The shader ports cover all eight source materials, the lamp, TV, floor, decals and motion resolve. `gridPack` bounds the entire trajectory, so both backends use the same per-grid geometry and the original bounds. Only synthetic opaque labels receive this approximation. The sculpted coins stay at their original detail.

## Measurement boundaries

- All backends use the same immutable shots and texture fixtures or the same seeded grid. Each backend warms once, then the block order alternates. The first frame includes context and pipeline setup with shared, decoded assets. Browser/driver caches can affect the order. It is not a cold navigation measurement.
- Serialized elapsed time includes simulation of the grid, submission, optional 2D copy and waiting for a fence or [queue completion](https://www.w3.org/TR/webgpu/#dom-gpuqueue-onsubmittedworkdone). Browser polling granularity differs by API. WebGL uses [disjoint timer queries](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/) where available. The total is the sum of shadow, color and resolve. [WebGPU timestamps](https://www.w3.org/TR/webgpu/#timestamp-query) span compute through the last pass. Missing or disjoint results stay unavailable.
- In the serialized run, GPU indirect counts are read back after the timed section. The separate cadence run avoids per-frame fences, counter reads, image capture and timer queries. It drains the queue at the end. Its intervals are between application submissions. Neither method measures panel scanout. Percentiles use nearest rank. At 20 samples the p99 is the maximum.
- The replay records CPU submission durations, known buffer sizes and writes. GL byte counts cover buffer uploads after instrumentation. GPU byte counts include changed uniforms and instance data, with resource allocations reported separately. The WebGPU texture estimate uses four bytes per depth texel. These are partial allocations. No reliable browser API exposed total graphics memory.
- Readback snapshots use top-first premultiplied RGBA8, mean absolute difference per channel, pixels with any channel off by more than 8, and silhouette intersection over union at alpha > 8. The copy path also checks the 2D destination. PNG previews convert to straight alpha. Capture work is excluded from timings.
- Isolate pixel area with `--engines direct --size 1088x612x1366x768 --shadow 512`, shadow area with `--engines direct --shadow 1024`, and triangle work with `--engines direct,faces --shadow 512`. Use 544×306 and 512 shadow for the control. These diagnostics keep the same camera and light. Standard acceptance uses the original settings throughout.

## Live landing and independent tests

Serve the full site with the matching sandboxed demo. With the development software control, set `SWIFTSHADER` to the exact SwiftShader ICD path and `CHROMIUM` to the system executable. Otherwise omit both. `page.mjs` accepts full local URLs. `SAMPLED=1` adds a separate six-second pass with eight compositor screenshots bracketed by observed pose IDs and scroll progress.

```sh
SAMPLED=1 node scripts/engine-bench/page.mjs /tmp/visit http://127.0.0.1:4421/TikTools-app/landing/es/?engine=geometry
ENGINE=webgpu node scripts/engine-bench/audio.mjs /tmp/audio-webgpu 4421
ENGINE=geometry node scripts/engine-bench/audio.mjs /tmp/audio-geometry 4421
bun test tests/landing tests/experiments experiments/webgpu scripts/engine-bench/metrics.test.mjs
```

The page trace distinguishes offered, accepted, canceled, pending and submitted poses. It tracks both the requested and the eased camera and age at JS submission. Use `window` for the fixed duration. It includes interval percentiles, the longest gap including quiet edges, and the overrun of the last rAF. The other counters include that last callback. The final rest check requires target agreement, no pending or dirty frame, and restored resolution. The audio test deliberately enables the full scene policy on the software adapter for functional coverage. Use separate output directories for every backend. Match each visible coin contact to a queued event and one mixer start. The recorded stream excludes the physical loudspeaker and display.

For optional Naga and Dawn checks, set `NAGA` and `DAWN` to the external executable and module described in [the WebGPU notes](../webgpu/README.md). `bun experiments/hardware/dawn.mjs PATH_TO_WEBGPU_INDEX_JS /tmp/desktop` replays browser captures offscreen using Node and ImageMagick. Compare this separately from the browser. The older simple-grid harness remains useful for validating the compute kernel alone.
