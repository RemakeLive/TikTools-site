# 60 ms checkpoint

The hero redraw intervals improved. The Machine replay exceeds 60 ms. Keep the draft open. No 3D backend switch or production rollout.

## Spanish landing

Chromium 156.0.8078.79 on Linux, four CPU quota, no physical GPU. SwiftShader allowed for WebGL. Canvas 2D raster backend unverified. Both local builds included the same sandboxed demo e7096234. The comparison used main 65f05e8 and the experiment integrated locally with that main. The wave source is blob 5f8db31. Each nominal five-second window followed 2.2 s of settling. A, B, B, A order. No page errors. Values below are p50 / p95 / p99 milliseconds **between wave redraw starts** from clearRect, not GPU completion or display times. The wave clock already aimed for 30 Hz.

| Profile | Reference 1 | Candidate 1 | Candidate 2 | Reference 2 |
| --- | --- | --- | --- | --- |
| 1366×800 hero | 56.6 / 94.9 / 135 | 33.3 / 41.6 / 80.3 | 33.4 / 46.3 / 84.2 | 78.7 / 168.8 / 181.7 |
| 1366×800 providers centered | 54 / 82.9 / 134.3 | 33.5 / 49.5 / 69.3 | 33.4 / 39.8 / 59.1 | 80.6 / 183.4 / 233 |
| 390×844 hero, emulated | 42.8 / 72.5 / 91.9 | 33.3 / 37.3 / 57.8 | 33.5 / 43.3 / 92.5 | 50.2 / 81.5 / 131.4 |

Desktop canvas 1366×370, scroll Y 0 and 665. Emulated mobile DPR 3, canvas 780×884, scroll Y 0. Desktop draws all 10,305 dots in 45 separate row fills. A final source-in pass colors the accumulated coverage. The shared gradient has opaque stops, and dots within a row are spatially separated. Blending across rows is preserved.

Checks on Chromium and Firefox covered pause, resume, light and dark themes, both sizes, and the paused initial canvas. Mean absolute error in premultiplied RGBA across eight comparisons ranged from 0.096 to 0.372 levels out of 255. Antialiasing changed some edges. Maximum individual difference was 36 levels. Less than 0.8% of pixels differed by over 10 levels in any channel in each comparison.

Run against two served builds including their demo and provider section.

```sh
CHROMIUM=/usr/bin/chromium SOFTWARE=1 node scripts/engine-bench/waves.mjs /tmp/waves \
  http://127.0.0.1:4660/TikTools-app/landing/es/ \
  http://127.0.0.1:4661/TikTools-app/landing/es/
```

## Machine

A software diagnostic repeated all 56 moving poses at 544×306 with 1366×768 framing, single-sample motion and the 512 shadow map. This was a development build. No acceptance claim. Completion p50 / p95 / p99 was 123.8 / 457.4 / 598.8 ms for the pinned shared renderer and 85.4 / 225.6 / 258.6 for swift. Paced start p95 was 308.3 vs 258.3 ms. Timing varied considerably between trials. A second experiment used uniform pages for dense batches, including groups of at least three 2,800-triangle coins. Completion was 92.5 / 204.6 / 350.6 ms. Mean gift-phase calls fell from 47.43 to 45.43 but gift-phase median completion rose from 69.4 to 85.4 ms. That trial was discarded. See [previous matched evidence](../r5/README.md) for earlier results.

## Six-second interactive Machine scroll

Each local ES landing loaded the real demo and verified the sandbox. The first run was interrupted. The complete rerun after reconnect used the same Chromium version and SwiftShader on both sides. Desktop ran reference first, phone-sized ran candidate first. Both returned to a verified resting pose at the software renderer’s normal capped resolution (800 px maximum on the longest axis). The fixed-pose run above was measured before reconnect. Compare within a trial only.

| View and engine | Submit gaps p50 / p95 / p99, ms | Distinct compositor IDs | Sampled fresh gaps p50 / p95 / p99, ms | Offer to sampled output p95, ms |
| --- | --- | ---: | --- | ---: |
| 1366×768 main | 67.2 / 103.0 / 170.2 | 102 | 50.0 / 83.3 / 116.7 | 112.1 |
| 1366×768 swift | 54.3 / 118.7 / 201.5 | 113 | 50.0 / 100.0 / 116.7 | 109.2 |
| 390×844 main | 49.3 / 83.9 / 94.7 | 106 | 50.0 / 83.3 / 116.7 | 98.4 |
| 390×844 swift | 36.1 / 78.1 / 122.9 | 148 | 33.3 / 66.7 / 83.3 | 76.9 |

Submission times come from the unmarked run. Distinct IDs, gaps and age come from a separate intrusive CDP screencast. These samples can miss frames and cannot confirm physical display time. Use the first in-window observation per eligible ID and exclude any observed before submission. Both sampled p95 gaps exceed 60 ms. The desktop tail regressed even as the median submission gap improved. Keep swift opt-in.

A second [control](control.json) compared the opt-in lean variant (index 0) with the default engine on the branch (index 1). In the same six-second procedure, submission p95 was 98.4 vs 105.4 ms on desktop and 72.2 vs 70 ms at phone size. Sampled fresh-gap p95 was 116.7 vs 100 ms and 250 vs 133.3 ms respectively. The intrusive mobile replay captured only 64 and 68 distinct IDs. The large spread across trials precludes treating these values as a stable frame rate.

[Landing results](landing.json) · [Wave timing samples](waves.json) · [Audio capture](impacts.webm) · [Audio verification](audio.json)

A separate functional test forced the full scene selection on the same software renderer. Each of 20 contacts had one corresponding cue and one audio start on the matching paint, with 20 distinct playback rates and 10 voices. The browser reported 48 ms audio latency. The capture verifies non-silent output, and the event log verifies scheduling. Physical speaker timing remains unknown.

```sh
CHROMIUM=/usr/bin/chromium MARKERS=1 DURATION=6000 node scripts/engine-bench/page.mjs /tmp/story-page \
  http://127.0.0.1:4660/TikTools-app/landing/es/ \
  'http://127.0.0.1:4661/TikTools-app/landing/es/?engine=swift'
CHROMIUM=/usr/bin/chromium ENGINE=swift node scripts/engine-bench/audio.mjs /tmp/story-audio 4661
```

## Reproduce on hardware

Use the [portable lab build](../../hardware/README.md) from a clean checkout. These tests require a browser-reported physical adapter and reject the software control.

```sh
bun experiments/hardware/build.mjs /tmp/tiktools-stage
node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --out /tmp/machine-60ms --trajectory --gate60ms
bun test tests/experiments/gate.test.mjs
```

The CLI keeps the original 60 Hz assessment in report.gate and reports the separate 60 millisecond verdict in report.gate60ms. It requires validated native quality and matching coverage, p95 completion, submission gaps, CPU submission time, GPU time and observed fence age at or below 60 ms, a drained mean within that budget and at most two pending frames. Missing evidence is inconclusive. A passing pipeline still needs observed display freshness and interaction checks on the landing.
