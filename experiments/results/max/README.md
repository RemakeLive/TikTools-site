# Stage rendering trial · matched WebGL and WebGPU

**Keep the current page default.** On Chromium 156 with four CPU cores of quota and Vulkan SwiftShader, reducing triangle work improved some slow frames. Results changed with viewport and run order. The fastest candidate still misses 16.7 ms by a wide margin. This machine has no verified physical GPU. The ordinary browser returned no WebGPU adapter. The hardware-only command correctly stopped at SwiftShader. The WebGPU control used an explicit development browser with the Vulkan loader restricted to SwiftShader. No browser settings were changed on a user's device.

[Build and run the laboratory](../../hardware/README.md) · [Use the standalone module](../../hardware/LIBRARY.md) · [Fixed input CSV](measurements.csv) · [Live page CSV](visits.csv) · [First round](../README.md) · [Source references](../../engine-research.md)

## Same camera and lighting

The reference is the WebGL renderer from `2e27b7e4`, including its 2D copy. Each backend plays the same 11 Machine shots, CoinStacks, Shelf and Pit. The fixed captures include pictures, television, glass, lamp, floor and shadows. The benchmark changes no CSS framing within a run. A 512² shadow map with the software tap count, 1× color samples and the original edge resolve apply during motion. The separate rest check uses 4× MSAA. The lab warms each backend and alternates order by block. Each timed frame includes submission and a GL fence wait or WebGPU queue completion. Timers and a separate run without per-frame waits help distinguish the work done from browser scheduling. No interval measures display scanout.

| Moving scene and engine | p50 / p95 / p99 ms | GPU timer p95 ms | Paced submission p95 ms |
| --- | ---: | ---: | ---: |
| 544×306 published | 103.8 / 216.1 / 231.8 | 185.0 | 301.9 |
| Direct WebGL | 100.8 / 235.7 / 297.2 | 224.6 | 137.4 |
| Filtered WebGL | 78.8 / 167.6 / 191.0 | 148.1 | 83.0 |
| WebGPU | 84.0 / 246.3 / 273.8 | 240.5 | 164.2 |
| 298×323 published | 94.7 / 247.4 / 373.1 | 237.8 | 241.4 |
| Direct WebGL | 99.9 / 222.7 / 251.5 | 211.1 | 164.0 |
| Filtered WebGL | 71.8 / 319.2 / 449.3 | 275.3 | 217.0 |
| WebGPU | 114.1 / 308.2 / 530.9 | 302.3 | 303.6 |

The first series used `d2a4762` with 56 frames per backend, in eight blocks of seven. The desktop p95 fell 22.4% with filtering. On the phone framing, it rose 29.0%. In a reverse-order phone run with 42 samples on `d1225a3`, p95 was 312.2 ms published, 165.3 ms filtered and 156.2 ms with shared lighting calculations alone. The first engine in that run was filtered. All 14 images matched the other two paths.

**Repeat with the downloadable renderer.** The clean `345f3d1` bundle ran eight alternating blocks of 14 frames at each size (112 samples per path). All 28 filtered and 28 projected captures matched the corresponding published pixels. The projected shader alone and the additional face filter have different tradeoffs. The desktop filter lowered completion p95 twice but its continuous p95 interval worsened in this repetition. The projected-only version kept the original triangle count. The paced pass runs in the order shown and includes a final queue drain. These noisy data are insufficient for automatic selection.

| Profile and renderer | p50 / p95 / p99 ms | GPU timer p95 ms | Paced submission p95 ms | Total paced time per frame including drain, ms |
| --- | ---: | ---: | ---: | ---: |
| Desktop published | 112.9 / 297.0 / 354.3 | 259.2 | 301.5 | 130.5 |
| Desktop filtered | 78.6 / 183.6 / 228.6 | 175.0 | 311.7 | 172.0 |
| Desktop projected | 82.8 / 215.8 / 255.7 | 203.8 | 184.8 | 101.2 |
| Phone published | 120.0 / 310.6 / 430.7 | 294.9 | 423.1 | 179.8 |
| Phone filtered | 88.4 / 227.8 / 293.6 | 218.6 | 154.7 | 101.5 |
| Phone projected | 106.2 / 265.5 / 374.0 | 250.9 | 263.8 | 108.3 |

The initial button and download smoke test ran with only WebGL available. It overlapped other functional checks and had 28 samples. Its desktop p95 worsened from 191.2 to 510.2 ms with filtering. It is retained in the evidence archive as a functional check. The longer rerun above ran in isolation.

**Image checks.** The first 42 source-versus-filtered RGBA pairs matched byte for byte, with 14 each on desktop, phone and at rest. The rest run has only one timed sample per backend and is excluded from performance comparisons. The WebGPU port retained all eight materials. Its worst mean absolute difference per 8-bit channel was 0.01254 in desktop motion, 0.01810 in phone motion and 0.38816 at rest. Means include transparent pixels. These sampled poses cannot prove equality for all inputs. The phone and desktop settings describe the camera and framebuffer in this lab. The full page below has its own adaptive scale.

| Original WebGL | Filtered WebGL | WebGPU |
| --- | --- | --- |
| ![Original pose at 544×306](reference.png) | ![Filtered pose at 544×306](geometry.png) | ![Same pose through WGSL](webgpu.png) |

## What costs time

On the first desktop series, median GPU elapsed fell from 89.69 to 69.20 ms with filtering. Color fell from 63.46 to 45.17 ms and shadow from 21.64 to 16.41 ms. The original copy call took 0.1 ms median and 0.4 ms p95 on the host. The browser may defer work. Removing that call alone gave no reliable p95 gain. Filtered color triangles fell from 57,568 to 29,890 median, shadow triangles from 58,922 to 37,113. The price was a rise in median buffer uploads from 1,280 to 329,054 bytes and in p95 host submission from 1.0 to 10.3 ms. The opaque face filter runs only on lightweight WebGL adapters and suspends at rest. It leaves glass, instanced batches and uncertain boundaries to the GPU. The projected shader reuses the three softbox projections while preserving the material equations.

Separate 28-frame diagnostic controls used `d1225a3`, the same 1366×768 camera framing and the same poses. These medians are GPU timer values in ms. The control's shadow median varied enough to make the isolated shadow-area result inconclusive. Changing the color area clearly increased color and resolve cost. No diagnostic setting changes the site's quality policy.

| Direct WebGL control | Color | Shadow | Resolve | GPU total |
| --- | ---: | ---: | ---: | ---: |
| 544×306, 512² shadows | 89.72 | 48.61 | 10.38 | 155.01 |
| 1088×612, 512² shadows | 183.65 | 26.31 | 26.30 | 229.40 |
| 544×306, 1024² shadows | 75.85 | 46.67 | 7.31 | 132.36 |
| Original size, projected lighting only | 75.52 | 26.40 | 6.39 | 110.67 |
| Original size, opaque face filtering only | 52.10 | 21.74 | 6.13 | 78.29 |

## Seeded grid

Each moving instance uses the real opaque cartridge label mesh. The full mesh has 120 triangles. At 544×306, a bounded approximation reduces it to 60 triangles for the 1,000-label grid and 44 triangles for the 5,000 and 10,000 grids. Its geometric limits are 0.08 screen pixel and 0.25 shadow texel. The software face filter has no effect on a dense batch. Original sculpted coins and ordered glass keep their original geometry. This grid does not measure independent rigid-body collisions or 10,000 complete Machines.

The WebGPU grid uploads seeds once. Compute writes transforms, tests both frusta and produces independent indirect counts for the shadow and color passes. Both counters are read after each timed sample. WebGL uses the submitted draw counts. All engines issued two geometry calls plus one resolve. Both passes drew the numbers in the first column before depth rejection. The mixed case placed 7,500 of 10,000 instances beyond both frusta. The values below are completion p95 in ms from four blocks of five. At 20 samples p99 is the maximum. See the CSV for p50, p99 and timer breakdowns.

| Submitted per pass | Published | Direct GL | Filtered GL | Full WebGPU | WebGPU with label LOD |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1,000 | 295.8 | 219.6 | 211.8 | 284.1 | 238.2 |
| 5,000 | 943.2 | 1161.2 | 1035.9 | 1474.9 | 718.9 |
| 10,000 | 1916.8 | 961.8 | 1219.0 | 1650.3 | 1291.9 |
| 2,500 mixed | 436.8 | 433.3 | 216.2 | 241.4 | 204.6 |

With 10,000 visible, each pass went from 1.2 million triangles to 440,000 with LOD. Warm uploads for the animated grid went from 640,000 bytes per frame in GL to a 4-byte frame index with WebGPU. Median time for the low-detail WebGPU path was 669.0 ms, including 646.58 ms of GPU work. Direct GL kept all geometry and won this p95 comparison. Its captured pixels were identical to the published renderer. Reduced GL geometry reached a worst mean absolute error of 0.330 and minimum silhouette intersection over union of 0.99776. WebGPU with LOD reached 1.487 and 0.98899. Even the full WebGPU path differed by up to 1.460 on the same scale.

Tracked WebGPU allocations in this case dropped from 3,107,112 buffer bytes to 1,605,160, with an estimated 2,380,292 texture bytes in each. WebGL tracked 2,146,432 and 644,480 buffer bytes in the direct and filtered cases respectively. The counters omit driver storage and swapchains and cover different resource sets by API. Total VRAM was unavailable. The [earlier 100,000-instance run](../README.md) used five samples and took seconds per frame. The portable tool exposes it as an optional stress test. No matched high-fidelity WebGPU result is claimed at that load.

![WebGPU grid with 10,000 labels](grid.png)

## The actual page

The Spanish entry point loads the sandboxed demo and scrolls from stop 0 through 5 over six seconds of wall time. Each page is visited twice before the measured scroll. The full baseline uses `2e27b7e4`. The candidate `345f3d1` includes merged main `b3b2d2a` with Stage Alerts and its updated demo, `b017f57`. This comparison includes that site change. The separate shared-renderer control below uses exactly the same candidate build and demo. No iframe permissions were changed. The phone profile is the same Linux host at 390×844 with DPR 3, using touch emulation. Desktop is 1366×768 at DPR 1.

Each offered pose gets a unique ID at Studio paint entry. The trace records camera target and eased position, acceptance, cancellation, submission and outstanding work. Submission means that the active paint callback returned. The window includes the first 6,000 ms. Age is elapsed host time since the offer. The rAF column measures main-thread callbacks, including the final one that may overrun. The first six traces had no cancellations or outstanding poses. All submitted counts were also the offered and accepted counts. Independent compositor sampling used eight PNGs per trace during a second scroll. These are intrusive samples with before and after ID brackets. Some captures finished well after scrolling. They establish visible pixels only.

| Profile and renderer | Submitted | Submission gap p50 / p95 / p99 ms | rAF p95 / p99 ms | Pose age p95 ms | First / repeat scroll to API event ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop published | 31 | 200.7 / 353.3 / 686.6 | 353.9 / 698.9 | 5.1 | 3374 / 5390 |
| Desktop geometry | 45 | 116.8 / 317.2 / 464.7 | 280.0 / 341.3 | 39.5 | 9455 / 11177 |
| Desktop WebGPU | 44 | 125.3 / 254.5 / 396.9 | 238.9 / 399.3 | 5.3 | 8305 / 5759 |
| Phone published | 42 | 136.3 / 285.2 / 392.7 | 285.2 / 390.3 | 4.5 | 446 / 1142 |
| Phone geometry | 109 | 48.1 / 120.5 / 140.8 | 117.1 / 137.6 | 10.0 | 2653 / 1108 |
| Phone WebGPU | 35 | 158.0 / 319.6 / 394.1 | 396.9 / 941.2 | 8.5 | 3568 / 1261 |

Additional controls from the integrated `345f3d1` page, run in a separate session with identical controls and the same demo artifact as geometry and WebGPU, follow. The worker had one pending desktop pose at the cutoff. Its callback returned 3.5 ms after the window closed. No cancellations were observed. Worker median gaps can look favorable even when a backlog produces large pauses.

| Profile and renderer | Offered / submitted | Submission gap p50 / p95 / p99 ms | rAF p95 / p99 ms | Pose age p95 ms | First / repeat scroll to API event ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop shared GL | 31 / 31 | 155.5 / 370.0 / 651.8 | 366.8 / 652.5 | 7.7 | 8812 / 4254 |
| Desktop worker | 40 / 39 | 45.7 / 984.5 / 1175.2 | 542.5 / 731.6 | 445.2 | 5283 / 8352 |
| Desktop projected GL | 34 / 34 | 135.9 / 542.0 / 1020.4 | 538.3 / 781.0 | 256.6 | 14501 / 10519 |
| Phone shared GL | 24 / 24 | 214.1 / 635.6 / 722.7 | 628.1 / 723.5 | 6.3 | 1100 / 1894 |
| Phone worker | 48 / 48 | 89.6 / 291.3 / 895.8 | 291.9 / 514.4 | 159.7 | 1805 / 2221 |
| Phone projected GL | 59 / 59 | 79.8 / 334.5 / 349.7 | 232.6 / 332.7 | 19.6 | 2092 / 3658 |

Desktop startup was slower on both experimental paths here. A 941 ms callback gap delayed the end of the phone WebGPU trace to 6,877.5 ms. Across the first six traces in the table, Chromium's GPU process used 22.3–24.9 CPU seconds per observed scroll on the software device. Main-thread task time ranged from 424 to 1,341 ms. The median moving scales were 0.398 and 0.764 pixels per CSS pixel, respectively. The controlled rest check required the target pose, no pending or dirty work, and restored backing resolution. Both profiles restored their original 800-pixel long axis. The CSV includes actual sizes, raw API-event counts, overrun, callback gaps and process CPU.

The earlier series with the previous demo (`visit-r2` in the CSV) observed API-event gaps without pose IDs. In desktop baseline / geometry / WebGPU order its p95 gaps were 172.5 / 704.2 / 352.6 ms. The corresponding phone gaps were 324.3 / 135.6 / 233.4 ms. The later scroll used the reverse placement of the baseline. These results do not support selecting a universal winner. First submissions are not first visible pixels. See the earlier [cold capture instructions](../../../scripts/engine-bench/README.md) for the separate compositor protocol.

## Audio, controls and fallback

The full-scene audio check forced live scenes on the software adapter and changed 2 points per message to 3. Geometry recorded 20 visible coin contacts, 20 distinct playback rates, 20 cue calls and 20 source starts. WebGPU recorded 22 of each. Rebounds vary with timing. All matched contact and cue frame IDs agreed. Source starts followed the corresponding render submission within the same callback. The estimated p95 output delay from submission was 50.4 ms and 49.1 ms respectively, including 48 ms of modeled compressor and device delay. Stereo 48 kHz Opus mixer captures peaked at −6.1 and −6.7 dBFS. No acoustic or panel latency was measured. The original SFX remain independently enabled. A points example cannot verify every interaction on physical devices.

The portable package pins the site and laboratory to `345f3d1`. All 2,048 manifest hashes and the original three model files were verified. Its local server exercised the root and Spanish route, a muted start with reduced motion, interaction audio with motion off, explicit motion opt-in and the sandboxed demo. The standalone module loaded the 37-mesh Machine pack and constructed one 1,000-instance batch. The ordinary adapter check exercised the WebGL fallback. The module and launcher require no hosted service. The packaged website retains working external links.

The actual WebGPU landing shares one device across up to seven canvases. It uses CPU poses and CPU sound scheduling for original interactions. The independent GPU motion and indirect draws apply to the seeded grid. The [Rust SIMD trial](../../wasm/README.md) saved only 0.00166 ms for 64 transforms. It remains outside the production path. The next acceptance test is a warmed and cold replay on the target physical GPU and WebView at their native quality with actual display capture and audio loopback.
