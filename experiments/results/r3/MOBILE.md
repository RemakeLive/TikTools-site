# Mobile follow-up · Cost of the extra depth draw

**The next narrow-screen candidate is `?engine=lean&prepass=off`.** It keeps the original depth test, color, shadow map, transparent order and motion scale. The difference from `?engine=lean` is that it omits an additional opaque depth pass and the associated branch in the fragment shader. The full WebGL tier never adds that pass. The lightweight tier includes software renderers and devices where the browser declines the preferred context. This is an explicit experiment. No resolution or site default changed.

[Main comparison](README.md) · [Renderer samples](mobile.csv) · [Page observations](mobile-visits.csv) · [Hardware reproduction](../../hardware/README.md)

## Why compare this

A second test through the portable UI ran on ordinary Chromium with WebGL and SwiftShader. Each renderer completed one 56-pose cycle. Desktop lean again improved completion p95 from 212.9 to 169.3 ms. The 298×323 profile reversed direction, from 232.4 to 297.5 ms. Its start gap p95 rose from 295.0 to 433.3 ms. The same motion images matched the earlier run, including the single one-level desktop difference. This pointed to a need to separate additional depth draws from the rest of the pipeline.

## Same 298×323 buffer, two orders

The CLI repeated the full 56-frame story twice per engine. The first run included six variants. The second used four, moving lean to the other end of the test. Each block and cycle alternated order as before. Both ran Chromium 156 on the same Linux host with SwiftShader, four CPU cores, 390×422 camera framing and a 512² shadow map. The ordinary compositor had no GPU timers available. Completion waits for the GPU and includes queue and poll latency. The paced pass uses two end fences. These timings in ms describe the software browser.

| Group | Backend | Completion p50 / p95 / p99 | Start gap p95 | Mean including drain |
| --- | --- | ---: | ---: | ---: |
| Six | Published | 131.9 / 383.5 / 401.6 | 198.0 | 112.6 |
| | Lean | 102.7 / 247.4 / 311.8 | 170.9 | 97.3 |
| | **Shaded** | **82.9 / 181.7 / 204.7** | **112.3** | 70.1 |
| | Projected | 97.5 / 210.4 / 247.6 | 217.0 | 98.3 |
| | Filtered | 91.0 / 221.7 / 245.6 | 130.0 | 70.1 |
| | Round 2 | 100.4 / 278.9 / 301.5 | 131.6 | 74.8 |
| Four | Published | 112.9 / 184.7 / 334.5 | 169.3 | 108.9 |
| | Round 2 | 80.0 / 192.9 / 257.7 | **118.7** | 77.2 |
| | **Shaded** | **73.5 / 143.3 / 184.2** | 126.4 | 72.3 |
| | Lean | 76.4 / 172.8 / 279.4 | 152.6 | 88.0 |

Shaded's completion p95 was 26.6% and 17.1% lower than lean in those runs. Lean submitted 1.45 additional depth draws and 959 more indexed triangles per frame on average. All variants matched all 56 RGBA8 images in each run. The gain was uneven. In the second run shaded's gift-phase p95 increased to 184.2 ms from lean's 136.4 ms and round 2 had a better start gap p95. The published control itself moved from 383.5 to 184.7 ms between runs. There is substantial noise, and no basis for a 60 Hz claim.

## What changed on the complete page

Each backend ran a six-second wall-clock scroll of the actual Spanish landing page with the same sandboxed demo at 390×844, emulated DPR 3. The order was shaded, lean, round 2, published. Each visit retained adaptive resolution, including the original restoration on stop. Only the preceding table controls the exact backing size. The candidate with no extra depth pass averaged 3.3% more pixels per frame than lean.

| Backend | Submitted / offered | Mean pixels | Submission gaps p50 / p95 / p99 ms | rAF gap p95 ms | Sampled IDs / eligible | Offer to sample p95 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Published | 44 / 44 | 117,910 | 118.3 / 294.5 / 308.2 | 298.1 | 57 / 57 | 196.8 |
| Round 2 | 92 / 92 | 111,093 | 58.1 / 121.1 / 143.8 | 120.6 | 73 / 74 | 149.8 |
| Lean | 73 / 73 | 111,308 | 74.7 / 181.4 / 389.2 | 182.7 | 56 / 57 | 284.0 |
| Shaded | 87 / 88 | 115,007 | 56.9 / 110.0 / 420.0 | 108.9 | 72 / 73 | 145.3 |

Shaded left one accepted pose pending at the cutoff. There were no cancellations. The last two columns come from a separate, instrumented run with CDP sampling and a marker at 298×323. They measure distinct pose IDs sampled in compositor images and their ages. The samples may miss images. Neither column measures physical display rate. The short page test favored shaded on p95 but its longest gap was 420 ms. With fewer than 100 intervals the p99 is the maximum. Round 2 still submitted more frames and had a much shorter worst gap.

## Repeating on the downloadable build

The lab at `133c483` exported another WebGL-only cycle of 56 poses at 298×323. All 56 shaded captures matched the published pixels. Completion p95 was 319.6 / 294.3 / 235.9 / 103.1 ms for published / round 2 / lean / shaded. The independent start interval p95 was 273.2 / 134.3 / 151.5 / 156.3 ms and the corresponding mean with drain was 132.8 / 75.7 / 86.5 / 100.6 ms. Shaded improved isolated completion again, but paced slower than lean and round 2 in this run. This is why the option stays experimental.

![Identical gift frame on the three WebGL variants](shaded-phone-51.png)

The [captured PNG](shaded-phone-51.png) from the six-variant run was byte-identical for published, lean and shaded at pose 51. The per-image comparisons used the full RGBA8 arrays.

## Try it

For the full site use `/TikTools-app/landing/es/?engine=lean&prepass=off`. The test was recorded at `133c483`. In the bundled lab select **Comparar sin pase previo de profundidad** to add `shaded` to the standard WebGL comparison. See `shadedOptions` in `stage.mjs`. The controlled CLI data above used the existing `shaded` diagnostic from `7e2b3b5`. That configuration now lives in a shared options object. It uses the same projected lighting, coverage filter, resident ranges, lamp specialization and shadow reuse as lean. Only `colorWork` is false.
