# Stage experiment results · first round

See the [follow-up trial](max/README.md) for the full WebGPU port, equivalent lighting and shadow tests, direct WebGL filtering, fixed-duration pose traces and the standalone laboratory. The results below describe the earlier branch before the WebGPU landing integration.

**Keep this branch in draft.** The isolated Machine usually finished sooner on the desktop profile. The full landing did not consistently deliver more frames. Test a physical GPU and the target WebView before recommending any new default. The branch keeps window WebGL2 and a 2D copy as its default. Select `?engine=worker` to evaluate scroll responsiveness or `?engine=visible` to skip the explicit copy.

These tests used Chromium 156 on Linux with SwiftShader and a four-CPU quota. The phone profile is a 390×844 viewport with DPR 3 on that same host. No hardware adapter was available. All comparisons use the published `2e27b7e4` baseline. See the [reproduction commands](../../scripts/engine-bench/README.md) and [design notes](../engine-research.md).

## Six seconds of scrolling on the full landing

The original demo app loaded under its sandbox at `/TikTools-app/`. Each visit followed the same wall-clock path. Median motion backing was 544×306 on desktop and 298×323 on the phone profile. Dynamic scale varied within each run. The trace records when the destination copy returned, or when visible WebGL finished submitting draws. The browser can still have work queued. Only compare like timing points.

| Profile and path | Calls | Stage interval p50 / p95 / p99 ms | Page rAF p50 ms | Main task ms |
| --- | ---: | ---: | ---: | ---: |
| Desktop published | 69 | 87.6 / 136.6 / 158.3 | 84.0 | 6,083 |
| Desktop direct | 65 | 78.1 / 184.6 / 233.3 | 76.1 | 6,170 |
| Desktop worker | 47 | 111.1 / 241.3 / 295.8 | 17.0 | 1,293 |
| Desktop visible GL | 58 | 84.6 / 273.9 / 403.2 | 84.0 | 6,224 |
| Phone published | 40 | 140.4 / 338.2 / 375.9 | 123.1 | 6,148 |
| Phone direct | 39 | 140.9 / 285.3 / 291.0 | 145.3 | 6,249 |
| Phone worker | 35 | 154.3 / 324.9 / 552.4 | 17.1 | 2,011 |
| Phone visible GL | 53 | 99.8 / 195.1 / 212.0 | 99.7 | 6,183 |

[Page measurements](page.csv) include cold and repeat first calls, CPU and heap figures and a separate jump back to stop 2. The direct path reached its last copy after this jump in 1,805 vs 3,272 ms on desktop and 3,843 vs 4,453 ms on the phone profile. The worker kept the page responsive during a slow frame but the scene updated less frequently. First calls also took longer. This prompted the opt-in policy.

These page trials used `1b0a934`, which still selected the worker without a query parameter. The later change to the direct default also corrected sound visibility and speed after stalls and canceled stale worker tickets. The measurements predate those lifecycle fixes. The full-page screenshots had small differences, with mean absolute RGB channel errors below 0.21 levels out of 255 at stop 2.

## Fixed input, matching pixels

The renderer replay covers both camera and shadow passes, resolution of antialiased edges, a copy and a WebGL fence. The [raw summary](replay.csv) includes commits, WebGL timer-query values, host submission, per-process CPU deltas, buffer sizes, uploads and draw counts. Timings include waiting on software GL. The driver and textures are absent from the buffer totals. The columns overlap and should never be added.

| Visible input | Published p50 / p95 ms | Candidate p50 / p95 ms |
| --- | ---: | ---: |
| Desktop Machine | 158.6 / 311.2 | 137.1 / 182.8 |
| Desktop Machine repeat | 319.8 / 498.5 | 176.1 / 387.7 |
| Phone Machine | 104.8 / 153.0 | 115.2 / 323.4 |
| 1,000 | 201.6 / 407.6 | 252.9 / 501.9 |
| 1,000 reversed order | 359.8 / 505.0 | 209.2 / 370.7 |
| 1,000 with decal | 97.5 / 121.5 | 226.5 / 297.0 |
| 5,000 | 572.3 / 798.6 | 434.0 / 818.0 |
| 10,000 | 467.6 / 825.5 | 754.0 / 2,040.6 |
| 100,000 | 9,454.0 / 12,425.8 | 5,725.4 / 7,079.8 |

The 85 paired frames matched input signatures, pass counts and upload sizes. All 36 paired PNG captures matched byte for byte. Each row used ten measured frames per build, except five at 100,000. With samples this short both p95 and p99 select the maximum. The same WebGL renderer code was present at `89271b0`, `2163a45` and `5a911c4`. The grid transforms change each frame. One 120-triangle label per instance is much cheaper than a full 2,800-triangle coin. At 100,000 labels the median host submission fell from 32.76 to 15.59 ms, but drawing 24 million triangles across both passes still took seconds. Many of these labels were smaller than a pixel.

![Machine in motion at 544 by 306](machine.png)
![Machine in motion at 298 by 323](phone.png)
![One thousand rotating 3D labels at 544 by 306](grid.png)

## Sound and optional runtimes

With full scene selection forced on software, increasing the points example from 20 to 30 coins produced 20 visible contacts including rebounds, 20 voice starts and five cue buffers on both paths. Each start followed its associated copy in the same paint callback. Estimated output lag was approximately 48 ms including browser and compressor latency. Physical playback and screen scanout remain unmeasured.

[Bulk Rust SIMD](../wasm/README.md) reduced CPU time on large transform batches but gave no consistent benefit in the visible coin renderer. [WebGPU](../webgpu/README.md) passed a separate offscreen compute and indirect draw check in Node Dawn. Chromium returned no WebGPU adapter. The simplified WebGPU proof lacks material, shadow and antialiasing parity. Neither experiment is imported by the landing.
