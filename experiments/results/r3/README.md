# Round 3 · Desktop progress and remaining stalls

[Follow-up on smaller screens](MOBILE.md) · An optional `?engine=lean&prepass=off` improved completion p95 in two more matched runs. Long pauses remain on the full page. The primary tests below used the original `lean` profile.

**Keep the public renderer.** Direct WebGL 2 with `?engine=lean` is the next candidate to test on physical GPUs. The software replay improved desktop completion and pacing at fixed quality. The phone-sized pacing p95 still trails round 2. A repeat visit can stall for close to a second even after the first-image check changed. WebGPU's original-scene cadence and pixel outliers rule it out as the default here. The worker shortened main-thread animation callback gaps but increased sampled pose age vs direct GL. No path demonstrated sustained 16.7 ms frames.

[Reproduce the test](../../hardware/README.md) · [Use the module](../../hardware/LIBRARY.md) · [Renderer data](render.csv) · [Interaction phases](phases.csv) · [Live visits](visits.csv) · [Startup](waterfall.csv) · [Coin impacts](sound.csv) · [Other variants](controls.csv)

## Same scene, same pixels

The reference and candidates replayed the same 56 Machine poses at each size. The three phases are 28 scroll poses, a jump to stop 2 with two seconds of settling and 14 pointer poses, then a jump to stop 6 with 14 poses of the heart throw, bell, textured TV alert and coins. The original Public Sans, icons, camera matrices, light, shadows, glass and materials are shared. This times rendering from immutable poses. The live trace below includes simulation and the real demo iframe.

Chromium 156.0.8078.79 ran on Linux with a four-core CPU quota. The matched WebGL and WebGPU runs explicitly selected Vulkan SwiftShader. The original software policy used a 512² shadow map, one sample during motion and motion resolve. This machine has no verified hardware accelerator. The ordinary adapter check rejected SwiftShader. No physical phone, packaged WebView, monitor scanout, GPU memory total or thermal performance was measured.

Each renderer ran 112 samples in eight blocks with order reversed within and across cycles. Completion includes a per-frame GPU wait. The second pass allowed the renderer to queue work until a final fence after each 56-pose traversal. Its interval is measured between render starts. The mean includes the final wait. All times below are in milliseconds, except the last column in seconds. Use the CSV for GPU queries, per-pass costs, worst gaps, CPU submission, buffer counts and pixel comparisons.

| Profile | Renderer | Completion p50 / p95 / p99 | Interval p50 / p95 / p99 | Mean with drain | Passes in s |
| --- | --- | ---: | ---: | ---: | ---: |
| 544×306 | Published | 113.9 / 221.4 / 239.4 | 106.0 / 280.7 / 508.1 | 129.4 | 6.27 / 8.22 |
| | Round 2 | 91.3 / 259.3 / 332.5 | 89.7 / 195.7 / 244.2 | 106.8 | 5.66 / 6.30 |
| | **Lean** | **75.7 / 180.5 / 205.8** | 93.6 / **168.1** / 229.4 | 99.7 | 5.31 / 5.86 |
| | WebGPU | 95.7 / 205.0 / 251.6 | 147.8 / 447.8 / 604.7 | 179.7 | 11.67 / 8.46 |
| | Projected only | 91.8 / 246.9 / 448.0 | 101.6 / 219.2 / 267.6 | 118.9 | 7.28 / 6.03 |
| | Filtered | 94.4 / 217.2 / 232.3 | 89.3 / 191.3 / 256.4 | 99.9 | 6.05 / 5.14 |
| 298×323 | Published | 108.6 / 257.6 / 343.1 | 95.0 / 317.8 / 514.1 | 129.3 | 6.78 / 7.70 |
| | Round 2 | 104.3 / 309.0 / 380.8 | 89.5 / **182.4** / 269.7 | 102.5 | 5.48 / 6.00 |
| | **Lean** | **100.7 / 251.8 / 312.9** | 75.1 / 196.5 / 210.9 | 91.7 | 3.59 / 6.69 |
| | WebGPU | 160.3 / 401.0 / 489.2 | 108.4 / 268.7 / 410.0 | 127.2 | 6.66 / 7.59 |

Desktop completion p95 improved 18.5% vs published and 30.4% vs round 2. The smaller profile improved 2.3% vs published and 18.5% vs round 2. Its interval p95 regressed 7.7% vs round 2. The wide difference between its two passes limits confidence in the mean. Pointer work on the smaller profile also regressed, with a completion p95 of 205.9 vs 192.4 published. The desktop pointer p95 was 205.8 vs 234.6 published. No lean sample completed within 16.7 ms. These two profiles changed CSS framing on an ordinary Linux desktop, both at DPR 1.

### Where the time went

At 544×306, lean submitted a median of 17 color instances and a maximum of 27, with 39 median API draws including depth and resolve. It submitted 61,592 triangles per frame on average including all shadow and depth-only draws, down from 68,887 in round 2 and 115,903 published. These are submitted instances before depth testing. The maximum was 90,169 indexed triangles on gift pose 11. The slowest desktop lean frame took 221.3 ms on pointer pose 10 with 55,321 indexed triangles. Triangle counts exclude floor and resolve quads. Visible samples determine fidelity separately.

| Desktop | Submission p95 | GPU total p95 | Shadow p95 | Color p95 | Resolve p95 | Mean buffer writes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Published | 1.0 | 197.3 | 50.5 | 139.0 | 12.3 | 1,390 B |
| Round 2 | 6.2 | 245.1 | 65.7 | 179.1 | 14.1 | 295,413 B |
| Lean | 8.2 | 166.3 | 40.7 | 114.6 | 15.1 | 231,975 B |
| WebGPU | 1.3 | 199.7 | 40.2 | 169.9 | 11.9 | 1,675 B |

GPU timings here refer to work executed by the software driver. The individually ranked columns overlap and cannot be added. The index filter increases CPU and upload costs compared with published. The combined changes to index selection and per-buffer mirrors reduced writes by 21.5% vs round 2. Color work remained the biggest cost. Single-sample software rejection skips triangles proven to cover no pixel center. A positive-offset depth pass targets large opaque surfaces with substantial self-overlap, while retaining the original ordered color and transparent draws. The plain-material shader can skip unused lamp calculations. Native resting samples bypass the software motion filter. No cache hit was recorded on either moving trajectory. Shadow reuse alone cannot account for these timings.

### Pixel checks

Lean matched the published premultiplied RGBA8 output exactly on 55 of 56 desktop poses. One pixel changed by one level in [pose 32](lean-32.png), [published here](published-32.png). All 56 smaller poses matched. WebGPU had 712 desktop and 814 smaller pixels differing by more than eight levels across the 56 pairs, with peaks of 248 and 201. The full renders use the same composition, but these localized edges and shading differences remain. These tests preserve existing motion quality. They do not establish that the low-resolution software tier looks sharp on high-DPI screens.

| Published | Lean | WebGPU |
| --- | --- | --- |
| ![Published gift](published-51.png) | ![Lean gift](lean-51.png) | ![WebGPU gift](gpu-51.png) |

## Resting quality and dense objects

Four-sample resting checks covered eleven Machine views, the coin stack, Shelf and Pit. The two runs used the original software caps, 800×450 and 739×800. Lean and round 2 matched all 28 reference images exactly. These checks run each view once. With 14 samples per profile, p95 and p99 select the same maximum. Times are completion p50 / maximum in ms.

| Profile | Published | Round 2 | Lean | WebGPU |
| --- | ---: | ---: | ---: | ---: |
| 800×450 | 368.7 / 515.3 | 212.2 / 411.7 | 218.2 / 348.3 | 268.7 / 449.6 |
| 739×800 | 495.2 / 1086.7 | 483.6 / 1490.6 | 371.0 / 1192.4 | 797.8 / 2311.0 |

The smaller CSS frame actually has more resting pixels on this software profile. Lean's slowest shot there was stop 6 with 1067.7 ms of color work. The restored image preserves quality but can still take over a second. WebGPU's worst per-channel difference was 128 on each set of resting views.

The synthetic grid drew 1,000 actual opaque instances in both the color and shadow passes at 544×306 on every sample. There are two geometry calls plus resolve. The full label mesh has 120 triangles per object per pass. The optional approximation uses 60. The GPU compute kernel keeps seeds resident and advances by a four-byte frame index. The table shows 20 completion samples per variant, with the maximum in the p99 column.

| Grid | Triangles per pass | p50 / p95 / p99 ms | Mean bytes written per frame |
| --- | ---: | ---: | ---: |
| Published | 120,000 | 229.9 / 445.6 / 693.7 | 64,000 |
| Lean | 120,000 | 257.2 / 654.5 / 969.3 | 63,984 |
| WebGPU full | 120,000 | 251.1 / 1018.0 / 1038.4 | 4 |
| Filtered GL | 60,000 | 111.9 / 421.3 / 888.8 | 64,000 |
| WebGPU with LOD | 60,000 | 147.5 / 381.1 / 764.7 | 4 |

Lean matched both grid captures exactly but lost to the original path at this load. The approximated mesh had visible differences, as did WebGPU at full geometry. The reduced results are excluded from equal-quality comparisons. Tracked buffer sizes peaked at 1,570,432 bytes in full GL and 1,667,112 in full WebGPU, plus an estimated 2,380,292 texture bytes for WebGPU. These counters cover different resource sets and omit driver allocations. The [5,000 and 10,000 controls](../max/README.md) and [100,000 diagnostic](../README.md) belong to earlier revisions. This round concentrated on the interactive Machine. It provides no evidence for smooth rendering of thousands of objects on hardware.

## Startup on the complete site

Two URLs on different local ports served the exact published and experimental landing builds. A third served the pinned round 2 build. Every final measurement used the same isolated demo. A fresh Chromium process ran each cold and repeat pair with the ordinary compositor and software WebGL fallback. The phone preset emulated a 390×844 viewport, DPR 3 and touch. The desktop viewport was 1366×768 at DPR 1. The first visible frame is a matching CDP compositor sample compared with a reference and a hidden-stage negative control. Counting the first GL call would include shadow draws. Image capture adds work and can miss an earlier display. These are single observations in ms, with uncontrolled OS caches.

| Profile | Renderer | From navigation cold / repeat | From scroll cold / repeat |
| --- | --- | ---: | ---: |
| Desktop | Published | 2429 / 4173 | 761 / 849 |
| | Round 2 | 3102 / 2742 | 1495 / 1261 |
| | Lean | 2821 / 2566 | 682 / 690 |
| | Bitmap worker | 5089 / 4441 | 2119 / 1685 |
| Phone emulation | Published | 2278 / 1812 | 795 / 928 |
| | Round 2 | 5083 / 3114 | 2544 / 1969 |
| | Lean | 2157 / 2519 | 922 / 1453 |
| | Bitmap worker | 2671 / 2211 | 1250 / 965 |

All 16 visits showed nonempty matching stage pixels, a ready iframe and loaded fonts on label draws. The desktop cold visit was slower from navigation than published, despite the shorter interval after scrolling. Both phone scroll timings trailed published. Longer application startup can move the scroll trigger itself. Cold-start comparability is limited by that difference. The clips replay sampled timestamps with no audio. [Desktop replay](desktop.mp4) · [Phone emulation](phone.mp4).

**Which waits overlapped.** The public desktop visit requested Studio at 969 ms, observed a font wait from 970 to 1182 ms, created a context at 1245 ms, and launched both pack workers around 1296 ms. Machine and picture module requests followed at 1896 and 1897 ms as the last model arrived. On the lightweight branch, both models already overlap. A serialized gift wait applies only to the full renderer. This host did not measure that hardware branch. Lean requested both packs at 1966–1967 ms, Machine and pictures at 1968 and 1970 ms and the GL context at 2143 ms. The last model arrived at 2367 ms and the first label drew at 2382 ms. Imports and GL work moved inside the decode window. The font wait had ended before Studio resumed in this example. No first-pixel improvement is attributed to fonts alone.

**First-image validation.** The earlier direct profile validated nonempty output by drawing the entire live canvas into a 48×48 probe and reading alpha synchronously. A dedicated four-visit check measured 579–778 ms inside `drawImage` alone. On the final round 2 control it took 656–1344 ms. This call can wait for unfinished rendering. The copy itself need not account for all that time.

The new direct profile queues a single horizontal scanline into a WebGL 2 pixel pack buffer. It yields before zero-timeout polling and checks alpha only after the fence signals, as required by the [WebGL 2 specification](https://registry.khronos.org/webgl/specs/latest/2.0/). An empty, failed or stale result schedules the original check on a fresh frame. No full fallback ran in the four final lean visits. Calls to enqueue the row took at most 0.1 ms and fetching the signaled result took 0.9–3.6 ms. Those measurements exclude time in the queue. The remainder of the main-thread task after the first instanced draw still reached 955 ms on a repeat mobile visit. The asynchronous check removed one blocking operation. It did not solve startup.

## What did not generalize

- A fresh pointer-only stop allowed 42 shadow hits in 42 timed frames. Shadow reuse alone lowered p95 from 235.2 to 139.0 ms, but the combined path measured 238.5 ms. Animated casters invalidated the map on all 112 frames of each moving profile. A [light-space overlap inspection](shadow-receivers.jsonl) found that whole-caster rejection would save only 780 out of 786,090 triangles across the 14 poses. A more expensive per-triangle inspection flagged 32,151 outside all receiver bounds. The final light projection stays unchanged.
- A preliminary dirty-tree buffer test reduced uploads from 16.55 to 12.16 MB while p95 rose from 197.5 to 328.4 ms. This is a diagnostic, excluded from acceptance. The final matched run measures the complete profile at clean revisions.
- Splitting a 25-coin batch reduced geometry from 140,000 to 70,087 triangles including shadows but raised calls from 4 to 52. The full 14-view test p95 rose from 404.4 to 543.4 ms. The original batch remains.
- The lamp-only trial reduced the color p95 from 195.3 to 169.1 ms but total p95 rose from 272.4 to 293.4 ms. The depth-only trial saw 200.4 to 151.8 ms overall, including changes in the identical shadow pass. Variance precludes assigning that gain solely to depth. The earlier [fill and shadow-area controls](../max/README.md) tested those variables separately.
- At 1366×768, 28 samples with the same shader and geometry yielded 762.6 ms completion p95 with a copy vs 625.7 ms direct. Yet the render-start p95 worsened from 977.5 to 1059.6 ms and drain-inclusive mean worsened from 369.6 to 436.9 ms. Timing the JS copy alone missed this queueing cost.
- An earlier 112-pose pilot over two cycles omitted the submitted TV picture during the gift phase. That pilot had a worse desktop lean completion p95 than round 2, 288.2 vs 236.9 ms. It also had slower drain means in both profiles. The final comparison fixed the TV texture, used the original artwork and font, alternated the starting renderer by cycle and exported the one differing pixel for review. The pilot survives in `controls.csv` for transparency.

## Complete page and compositor observations

Each ordinary visit followed the same five scroll segments over six seconds of elapsed time, with the sandboxed demo running. The primary interval spans completed canvas copies, visible GL submissions or bitmap transfers in the fixed window. Main rAF is separate. Its distribution includes the last callback that can overrun the window. The last column comes from a second scroll with an intrusive 12-bit marker on the output. It shows unique sampled IDs / eligible marked poses and the p95 from pose offer to first observed sample. It cannot measure display refresh. CDP can omit samples. The bitmap path requires an extra blit for this separate check.

| Profile | Engine | Submitted | Mean pixels | Gap p50 / p95 / p99 ms | Main rAF p95 ms | Marked IDs and age p95 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Desktop | Published | 37 | 241,224 | 118.4 / 363.2 / 409.0 | 376.1 | 35 / 36 · 282.5 |
| | Round 2 | 32 | 225,363 | 174.3 / 314.7 / 324.1 | 349.4 | 38 / 39 · 344.3 |
| | Lean | 64 | 200,939 | 90.0 / 174.5 / 206.8 | 175.0 | 56 / 58 · 232.5 |
| | Bitmap worker | 50 | 232,387 | 112.9 / 201.9 / 227.2 | 38.8 | 42 / 43 · 319.2 |
| Phone emulation | Published | 54 | 125,841 | 93.8 / 259.7 / 295.9 | 258.9 | 46 / 46 · 220.2 |
| | Round 2 | 68 | 123,972 | 69.8 / 149.7 / 273.8 | 153.5 | 54 / 55 · 255.1 |
| | Lean | 57 | 128,955 | 73.1 / 296.7 / 319.6 | 286.2 | 78 / 79 · 132.7 |
| | Bitmap worker | 51 | 119,749 | 83.1 / 235.9 / 296.4 | 34.2 | 50 / 50 · 315.8 |

Desktop lean submitted more often at 16.7% fewer pixels per submission than published. Phone lean used 2.5% more pixels and its p95 was worse than both controls. These runs retained the original adaptive scale and restored the same resting size. Only the fixed-input replay holds pixel area constant. The separate tagged run started at the already reduced scale, 544×306 or 298×323. Never divide sampled IDs by submissions from the unmarked run. All eight visits returned to the requested stop with restored resolution and no pending work. All preserved `allow-scripts allow-downloads` isolation. The worker exposed its lightweight and threaded flags, without a window-side adapter name.

The preliminary `f9ba260` visit had a different outcome. Desktop lean submitted 54 images vs 60 published and its p95 was 209.5 vs 179.2 ms. Phone lean submitted 82 vs 31, with 110,261 vs 132,888 mean pixels. This earlier visit used the prior demo, earlier startup logic and a different distribution of adaptive sizes. It illustrates why one live scroll cannot establish a portable gain.

## Coin contacts and accessibility

The original mixer, cue variations, stack physics and motion preferences remain in place. Earlier experimental changes tied some cues to visible submissions and rejected stale contacts. The functional audio trial enables the full-scene policy on this software adapter to exercise CoinStacks. It is excluded from performance results. In the Spanish example, raising points per message from two to three produces one arrival and one rebound per stack.

| Mode | Contacts / cues / starts | Independent playback rates / durations | Host delay p95 | Estimated submission to sound p95 | Estimated simulation to sound p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Direct lean | 20 / 20 / 20 | 20 / 5 | 2.0 ms | 50.0 ms | 59.6 ms |
| Bitmap worker | 20 / 20 / 20 | 20 / 5 | 1.1 ms | 49.1 ms | 730.1 ms |

In each trace the 20 starts shared 12 submission groups and 12 audio timestamps. The check matches each stack to its next cue and associates a start by event order. All matched the expected submission count and shared mixer. The wall estimate adds 48 ms of modeled audio delay to host timing. The worker waits for the frame before acknowledging its contacts. It can keep a cue near transfer and still delay it substantially relative to simulation. The recording covers the mixer only. Physical speaker latency, every interaction, and synchronization with actual scanout remain unverified.

## Revisions and controls

[Build identifiers](builds.json) · [Bundle checksums](kit-equivalence.json) · [Earlier CPU, grid and shader experiments](../../engine-research.md) · [Round 2](../max/README.md)

- The final Spanish entry used `2ab2c3e`, round 2 `235e8fe` with `?engine=geometry` and `7e2b3b5` with `?engine=lean` or `?engine=bitmap`. All use demo `276c679`. The 47 published root and landing hashes matched the production site manifest and the demo index matched the published HTML. The main branch advanced from `b3b2d2a` to `2ab2c3e` during testing. It added a separate Stage Engine link and documentation. No file under `landing/src/stage` changed.
- The 112-sample trajectory bundle was compiled at `f614d74` with the `b3b2d2a` reference. The final portable renderer is byte-identical. The lab app bundle has identical contents after normalizing its two revision IDs and temporary-directory comments. The subsequent page work changed readiness checks outside that renderer. The original draft, controls and older cold visits used earlier revisions as recorded in the CSVs. The `f9ba260` visits and probe pilot used demo `b017f57`.
- The live page used the system compositor with software WebGL allowed. The matched GL and WebGPU comparison used an explicit SwiftShader Vulkan control. Forcing the entire browser through the development Vulkan path introduced multi-second context and link stalls during exploratory page loads. Do not compare navigation times between those configurations.
- The reusable renderer accepts packed inputs or the original poses. WebGPU compute, camera and light culling and indirect draws apply to the synthetic opaque grid. The Machine still uses CPU physics and the original cues. A [prior Rust SIMD trial](../../wasm/README.md) saved about 0.0017 ms per 64 transforms. The measured rendering cost does not justify adding a WASM runtime to the interactive site.
- The new experiment keeps direct and worker paths behind query parameters. The existing renderer remains the default. Synchronous story setup failures can leave other slots active. Later context loss or asynchronous shader failure may still trigger the shared fallback. A driver can block during setup despite polling. Additional browser and hardware validation is required before rollout.
