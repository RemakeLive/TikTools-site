# Round 5 · WebGL 2 with more visible objects

**Keep the published renderer.** In two 1366 × 768 audit frames, 10,462 and 10,471 opaque instance IDs covered at least one pixel. The fastest software path for that workload still took 429.8 ms at the median. No tested load sustained a 16.67 ms budget in this environment. The new `?engine=swift` route and the dense-grid library remain optional. The real landing keeps its original object count and design.

[Run on hardware](../../hardware/README.md) · [Use the module](../../hardware/LIBRARY.md) · [Timings and memory](webgl.csv) · [Live visits](live.csv) · [Compositor samples](compositor.csv)

## What runs where

- The landing's `swift` variant shares the original simulation, assets, lights, texture resolution, transparency order and sound. It renders to an on-page WebGL 2 canvas, specializes the existing shadow sample indices, reuses clean shadow maps and instance ranges, and combines compatible shelf labels in a texture array. Software motion alone can skip triangles missing pixel samples, including sparse coin and petal faces. The optional prepass seeds opaque depth. No new mesh LOD or quality tier was introduced.
- The standalone `stream` grid keeps eight floats per seed. One [WebGL 2 transform feedback](https://registry.khronos.org/webgl/specs/latest/2.0/) pass writes transforms reused in the shadow and color passes. The grid uses the original 120-triangle mesh throughout. Each phase change uses a uniform update without resending per-instance data. A moving object's entire trajectory has to miss both camera and light frusta for the initial mixed-grid compaction to reject it.
- The standalone `packet` comparison trades CPU time and more draws for less triangle setup on a software rasterizer. In the lightweight motion pass only, it skips triangles with no covered samples, groups up to 256 instances per 16 KiB uniform block, binds windows of one transform upload for both passes and updates only the indices of a persistent mesh tile. Uncertain cases retain the original geometry. The grid's procedural animation and this CPU filter are alternatives. Neither moves the landing's contact simulation to the GPU.
- In an earlier 12-frame development comparison, replacing expanded triangle data with the reusable tile reduced 10k uploads from 40.42 to 2.54 MB per frame. Draws rose from 31 to 81. Completion p50/p95 moved from 335.8/614.5 to 165.3/203.5 ms. Pilot results varied. The longer trials below supersede those numbers.

## How to read the measurements

Chromium 156.0.8078.79 ran on Linux with a four-core quota. All timed WebGL contexts used ANGLE SwiftShader. A separate normal browser preflight rejected the adapter for hardware certification. No access to a physical GPU, phone, packaged WebView, monitor scanout, driver VRAM totals or sustained thermal data was available. The phone viewport ran on the same host.

Each paired block alternated engines using the same seed, trajectory, dimensions, shadow map (512²), one-sample motion policy and original resolve. The four-sample rest test uses the unchanged larger backing. The lab used explicit software Vulkan for [disjoint timer queries](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/). All primary lab frames returned queries. The `dirty` rows in the CSV are development controls. None contributes to the tables below. Their sum covers applicable transform feedback, shadow, color and resolve commands. It excludes the browser compositor and 2D copy. The timers here measure software execution. The live traces used the system compositor separately.

`complete` measures update, submission, optional copy and fence completion. `paced` measures start intervals in another continuous pass, with a separate drained mean. Submissions can accumulate before the renderer finishes. `cpu_submit` includes update, submission and time inside the copy call, including any driver waits. The lab replays a frozen Machine trajectory. The live visit includes simulation, events and the iframe. The CSV includes buffer allocations observed by instrumentation, CPU instance staging capacity and uploads in bytes. These exclude driver residency and other allocations. Percentiles use nearest rank. At 28 samples p99 is the maximum. At 12 and 14 samples both p95 and p99 are the maximum.

Visibility counts come from a separate depth-tested opaque ID pass at pixel centers. It excludes glass, the floor, postprocessing and edge-only multisample coverage. A Machine mesh can be one part of a larger object. Image metrics compare premultiplied RGBA8 buffers with the reference. The marker pass separately samples tagged compositor frames with CDP. It adds overhead, may miss frames and only bounds when a pose first became observable. It cannot establish a physical display rate.

## Denser grids

Each 544 × 306 row uses 28 timed frames and eight independent image checks. The larger grid uses 12 frames and two checks at 1366 × 768. All variants retained the measured visible counts at each checked pose. Times are milliseconds.

| Grid | Visible IDs | Engine | Complete p50 / p95 / p99 | Paced p95 | CPU p95 | GL scopes p95 |
| --- | --- | --- | --- | ---: | ---: | ---: |
| 1,000 | 1,000 | published | 73.7 / 125.2 / 210.8 | 139.4 | 1.3 | 116.2 |
| | | stream | 51.2 / 127.7 / 333.0 | 119.1 | 1.1 | 102.9 |
| | | packet | 42.0 / 74.4 / 88.1 | 57.1 | 15.2 | 56.8 |
| 5,000 | 4,975–4,988 | published | 365.3 / 1138.7 / 1630.5 | 771.8 | 6.9 | 1111.6 |
| | | stream | 311.5 / 865.3 / 1093.4 | 431.1 | 0.9 | 846.0 |
| | | packet | 135.2 / 281.5 / 548.6 | 87.5 | 65.6 | 236.1 |
| 10,000 | 9,798–9,842 | published | 654.7 / 1166.1 / 1609.3 | 1281.2 | 8.3 | 1155.8 |
| | | stream | 787.6 / 1161.9 / 1499.3 | 1694.2 | 10.9 | 1157.3 |
| | | packet | 215.6 / 358.7 / 369.9 | 580.4 | 169.0 | 259.5 |
| 10,500 | 10,462–10,471 | published | 876.4 / 1819.6 / 1819.6 | 1365.1 | 24.3 | 1745.0 |
| | | stream | 804.9 / 1495.8 / 1495.8 | 1098.3 | 1.9 | 1473.0 |
| | | packet | 429.8 / 1108.9 / 1108.9 | 601.8 | 326.2 | 791.5 |

At 10k, `stream` reduced recurring instance uploads from 640,000 bytes to zero. Measured CPU staging fell from 2,560,000 to 4,096 bytes and GL buffers increased from 2,146,432 to 2,466,432 bytes. It issued four draws including feedback vs three for the reference. Both rendered 1.2 million triangles per geometry pass. The p50 and paced p95 regressed on software. The transform feedback p95 was 4.4 ms, with color at 860.1 ms and shadows at 435.4 ms. Percentiles are independent.

At the same 10k, `packet` submitted 155,612 color and 160,356 shadow triangles on average. GL buffers totaled 1,347,584 bytes and CPU staging 1,280,000 bytes. CPU submission p95 reached 169 ms. The slower CPU path still improved completion p95 by 69% vs published here. The captured `packet` buffers matched the reference byte for byte in all 26 checks across these four grids. `stream` had a worst mean absolute channel difference of 0.004106 on a 0–255 scale and at most 26 pixels over 8 per image. Individual edge differences reached 201. A separate mixed control left 1,250 of 5,000 pieces visible and all three variants preserved them.

The three lower counts also had 16 tagged poses per variant. All 16 were observed in each run. The 10k offer-to-first-observation p95 was 2609 ms published, 1016 ms for `stream` and 275 ms for `packet`. All 28 serialized 10k completions exceeded 16.67 ms in every variant.

![Original 10,000-piece test with exact RGBA parity](grid.png)

## Original Machine

112 timed frames per moving profile cover the same 56 poses twice, with scroll, pointer, gift, textured TV, bell and coins. The new variant preserved all opaque ID counts across 112 paired captures. One desktop pixel differed by one level in one capture. Every phone-sized capture matched. No shadow map was reused on this changing trajectory. A stationary light alone does not justify reusing a map after a caster moves.

| Motion backing | Engine | Complete p50 / p95 / p99 | Paced p95 | CPU p95 | GL scopes p95 |
| --- | --- | --- | ---: | ---: | ---: |
| 544 × 306 | published | 87.7 / 218.5 / 244.4 | 175.6 | 3.3 | 194.3 |
| | lean | 71.1 / 136.1 / 153.6 | 121.8 | 11.2 | 126.7 |
| | swift | 71.1 / 152.7 / 199.0 | 118.1 | 13.2 | 127.7 |
| 298 × 323 | published | 93.3 / 186.2 / 243.6 | 229.9 | 1.5 | 170.0 |
| | lean | 69.9 / 154.4 / 297.2 | 88.9 | 9.7 | 142.3 |
| | swift | 62.1 / 167.5 / 261.2 | 101.8 | 17.2 | 146.7 |

The new direct path improved completion p95 vs published at both sizes. The earlier `lean` path beat it on that metric at both sizes and on phone-sized pacing. In the desktop replay, the additional sample tests reduced mean color triangles from 26,673 to 23,979 vs `lean` while adding CPU work. The 14 resting captures at each size were identical to the reference, with the original triangles and 4× MSAA. Resting completion p95 moved from 217.0 to 182.9 ms at 800 × 450 and from 564.1 to 538.5 ms at 739 × 800.

![Machine with the original TV texture and full rest antialiasing](machine.png)

## Shelf

The seven original label textures share one persistent array, with one dirty layer uploaded in the update test. All ten normal images and ten forced upload-fallback images matched the unbatched reference. Draws per pass fell from nine to three at idle and from fifteen to nine during fully visible turns. The culled color pass went from eleven to seven draws. The changed-label shadow pass remained at zero. Motion submitted more triangles, so this establishes draw reduction and pixel parity only. Program rejection retries on the original context. A separate lost-context test verifies that a pending frame cannot be acknowledged once context loss is detected.

![Shelf with its seven original labels](shelf.png)

## Actual landing with demo

The full-page test visited `/TikTools-app/landing/es/` on three loopback sites. Trials A and B used the `276c679` demo. Trial C followed the publication of #29 and used its `1644c43` demo. Its real app loaded in the isolated iframe and the sandbox excluded `allow-same-origin`. The desktop viewport was 1366 × 768 at DPR 1, the phone emulation 390 × 844 at DPR 3. Each trial moved through the same six scroll stops over six seconds of wall time. Trials A and B reversed visit order. Mobile reversed the desktop order within each trial. For C, the published site `e817e1d` and the integrated experiment `c42310d` each loaded the same 262 verified demo files. The two published revisions share the same stage source tree. The two experimental revisions also share their stage source tree. The site kept its adaptive behavior. The [live table](live.csv) lists actual backings and their scale together with process CPU, JS heap and final settling time.

Submissions are commands in the fixed time window. The last two columns come from a second pass with an intrusive marker on the actual destination canvas. Each ID must be offered, submitted, tagged and first observed within the six seconds. The observed age includes browser sampling delay. Compare rows within one method, as the primary and diagnostic runs do different work.

| Visit | Profile | Mode | Submitted | Submission interval p50 / p95 / p99 | Seen IDs / tagged | Observed age p95 |
| --- | --- | --- | ---: | --- | ---: | ---: |
| A | desktop | published | 63 | 73.1 / 278.0 / 360.0 | 67 / 68 | 201.8 |
| A | desktop | lean | 77 | 71.2 / 180.5 / 304.8 | 89 / 90 | 140.4 |
| A | desktop | swift | 84 | 65.6 / 127.1 / 150.6 | 64 / 65 | 236.0 |
| A | phone | published | 63 | 86.0 / 157.5 / 214.6 | 68 / 68 | 188.5 |
| A | phone | lean | 90 | 66.3 / 110.9 / 137.9 | 131 / 132 | 90.7 |
| A | phone | swift | 79 | 73.8 / 127.8 / 138.3 | 98 / 100 | 159.5 |
| B | desktop | swift | 82 | 67.5 / 113.9 / 180.5 | 70 / 71 | 164.4 |
| B | desktop | lean | 59 | 93.5 / 161.4 / 217.5 | 62 / 63 | 224.7 |
| B | desktop | published | 46 | 94.0 / 323.1 / 453.6 | 36 / 37 | 395.9 |
| B | phone | swift | 68 | 78.7 / 151.9 / 198.1 | 60 / 61 | 220.1 |
| B | phone | lean | 47 | 115.6 / 187.7 / 215.8 | 62 / 63 | 202.5 |
| B | phone | published | 38 | 145.1 / 296.7 / 319.9 | 47 / 47 | 256.3 |
| C | desktop | published | 26 | 202.3 / 477.9 / 488.8 | 20 / 20 | 557.2 |
| C | desktop | lean | 62 | 86.3 / 184.8 / 301.1 | 86 / 87 | 148.8 |
| C | desktop | swift | 55 | 100.3 / 247.7 / 278.9 | 56 / 57 | 217.1 |
| C | phone | published | 45 | 105.7 / 272.0 / 350.0 | 52 / 52 | 253.4 |
| C | phone | lean | 70 | 82.7 / 129.4 / 488.0 | 47 / 48 | 231.1 |
| C | phone | swift | 74 | 65.9 / 188.9 / 305.5 | 77 / 78 | 149.9 |

Every measured visit ended at the target and restored the resting backing. On the first desktop visit, `swift` submitted 84 poses vs 63 published, yet the marked replay saw 64 distinct poses vs 67 published. The earlier `lean` path showed 89. Reversing the visit order changed the ranking in the tagged replay. In C, `lean` led on the desktop, where its 184.8 ms submission p95 beat `swift` at 247.7 ms. Published used a 0.439 median backing-to-CSS ratio vs 0.398 for both direct paths in that visit. The live results include this adaptive difference. The integrated mobile run favored `lean` for submission p95 but the marked pass favored `swift` with 77 distinct poses vs 47 for `lean` and 52 for published. Across C, the GPU process consumed more than 20 CPU seconds over approximately six seconds of scroll per run, on a host limited to four cores. That is consistent with heavy software rendering. It does not establish the behavior of a physical GPU. Only the lab holds every pose and backing fixed. The submission improvement alone does not establish smoother animation. A preliminary run at `46f1264` also found worse `swift` submission p95 than published on both profiles (235.2 vs 213.4 ms desktop, 129.3 vs 100.0 ms phone). The preliminary desktop window could overlap TypeScript work. It is retained separately in both CSVs as `r5-live46`.

## First observed live image

With the original demo from A and B, a new browser context and its second tab used the real route and demo. After fonts were ready, the page scrolled instantly to the first story stop. Each screencast was compared to a visible reference and a control with the live canvas hidden. Entries show milliseconds after the scroll, followed by milliseconds from navigation. These are single observations with potentially missed earlier frames and uncontrolled OS caches. They are unsuitable for estimating startup percentiles.

| Profile | Site | Fresh browser, scroll / navigation | Repeat visit, scroll / navigation |
| --- | --- | ---: | ---: |
| desktop | published | 983.2 / 2872.1 | 581.9 / 1512.3 |
| desktop | lean | 1107.8 / 3196.0 | 634.3 / 1625.1 |
| desktop | swift | 542.4 / 1439.3 | 555.3 / 1459.6 |
| phone | published | 1240.7 / 2139.2 | 720.4 / 1848.2 |
| phone | lean | 728.9 / 1686.0 | 793.5 / 1800.1 |
| phone | swift | 494.5 / 1289.7 | 673.4 / 1403.3 |

After #29 the same check was repeated for the current entry point and real demo. Its results remain separate because the demo content changed.

| Profile | Site | Fresh browser, scroll / navigation | Repeat visit, scroll / navigation |
| --- | --- | ---: | ---: |
| desktop | published | 968.8 / 2605.9 | 944.4 / 2044.1 |
| desktop | swift | 820.2 / 2535.5 | 1212.8 / 2514.0 |
| phone | published | 596.1 / 2457.4 | 1000.3 / 1716.1 |
| phone | swift | 1009.0 / 2294.7 | 1060.2 / 2047.0 |

## Audio and accessibility

A separate functional run at `4b66509` on the same phone viewport forced the full scene set on the software adapter and changed the points setting. The original audio path produced 20 contacts on ten stacks, 20 matching cues and 20 source starts on the same mixer, across 12 groups. Each cue belonged to the contact's frame and each source started after that paint counter incremented. All 20 playback rates differed, across five durations and ten voices. Estimated timing relative to the paint's audio clock was 48.0 / 48.0 ms p50 / p95. The corresponding estimates relative to contact were 48.0 / 59.6 ms. A wall-clock estimate relative to paint was 48.2 / 51.1 ms. The recorded Web Audio stream contained signal. These figures include the browser latency estimate and exclude physical speaker and panel delay.

A second capture after the demo integration (`c42310d`) again yielded 20 contacts, cues and starts in 12 paint groups, with 20 rates, five durations and ten voices. Its estimated paint-relative p95 was 48.0 ms, contact-relative p95 was 56.7 ms and wall-clock paint-relative p95 was 48.6 ms.

The local distribution was tested with reduced motion enabled. The alert replay played with motion off after independent sound opt-in. The motion toggle then activated the scene after muting. Guarding lost contexts protects queued presentation cues. Predictive audio can already have played by submission time.

## Reproduction and decision

The original published source was `2ab2c3e`. Comparisons A and B pinned the earlier `lean` site to `6eaca94`. The 1k, 5k and 10k grid builds used `fb857c5`. The Machine, resting and 10.5k builds used `17bd95a`, which also contains the label array. The `4b66509` build adds shader-fallback and context-loss safeguards. It was used for visits A and B, audio, shelf, the system adapter preflight and the initial portable benchmark. At 1k, 5k and 10k, the repeated first grid frame in each mode matched the earlier raw RGBA. The integrated `c42310d` build includes #29 from `e817e1d`. Both releases of the standalone `stage.mjs` have SHA-256 `1436e2293cf54ec2442bad46ff7a5a0811e4278435745136c3e7d26a32141c5f`. The clean build passed 152 site tests and 35 experimental tests. Independent review caught the context-loss race and checked the fix. A separate transform test checked 4,494 transforms to within 1.2 × 10⁻⁷.

Build a [standalone bundle](../../hardware/README.md) from a clean checkout. These example commands assume Linux Chromium and its SwiftShader ICD. Each output directory must be new. The software test intentionally requests software rendering. Run the system gate with ordinary driver settings in a separate process.

```sh
bun experiments/hardware/build.mjs /tmp/tiktools-stage
node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --out /tmp/real-machine --gate --trajectory
node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --out /tmp/real-1000 --gate --count 1000

run_software() {
  node experiments/hardware/run.mjs --bundle /tmp/tiktools-stage --chrome /usr/bin/chromium \
    --swiftshader /usr/lib/chromium/vk_swiftshader_icd.json --audit "$@"
}
run_software --out /tmp/story --trajectory --samples 7 --rounds 16 --pace --engines published,lean,swift
run_software --out /tmp/phone --trajectory --samples 7 --rounds 16 --pace --engines published,lean,swift --size 298x323x390x422
run_software --out /tmp/still --still --samples 7 --rounds 2 --engines published,swift --size 800x450x1366x768
run_software --out /tmp/still-phone --still --samples 7 --rounds 2 --engines published,swift --size 739x800x390x422
for n in 1000 5000 10000
do
  run_software --out /tmp/grid-"$n" --count "$n" --samples 7 --rounds 4 --engines published,stream,packet --pace --markers
done
run_software --out /tmp/more --count 10500 --samples 4 --rounds 3 --engines published,stream,packet --pace --size 1366x768x1366x768
node experiments/hardware/check-shelf.mjs --out /tmp/labels --chrome /usr/bin/chromium --software
```

To repeat A and B, serve the three built sites with the same demo at their respective loopback URLs. Set `CHROMIUM` to your Chromium binary. Reverse the order of the URL arguments on the second run.

```sh
export BASE_URL=http://127.0.0.1:4530/TikTools-app/landing/es/
export PREV_URL=http://127.0.0.1:4531/TikTools-app/landing/es/
export CANDIDATE_URL=http://127.0.0.1:4532/TikTools-app/landing/es/
MARKERS=1 DURATION=6000 node scripts/engine-bench/page.mjs /tmp/visit-a \
  "$BASE_URL" "${PREV_URL}?engine=lean" "${CANDIDATE_URL}?engine=swift"
MARKERS=1 DURATION=6000 node scripts/engine-bench/page.mjs /tmp/visit-b \
  "${CANDIDATE_URL}?engine=swift" "${PREV_URL}?engine=lean" "$BASE_URL"
ENGINE=swift node scripts/engine-bench/audio.mjs /tmp/audio 4532
SYSTEM_COMPOSITOR=1 OUT=/tmp/start MODES=base,previous,swift VIDEO=swift node scripts/engine-bench/cold.mjs
```

For C, serve `e817e1d` on port 4540 and `c42310d` on port 4541 with the published `1644c43` demo on both. Use the same six-second test. The alternative `lean` entry point comes from that same integrated build.

```sh
export BASE_URL=http://127.0.0.1:4540/TikTools-app/landing/es/
export CANDIDATE_URL=http://127.0.0.1:4541/TikTools-app/landing/es/
MARKERS=1 DURATION=6000 node scripts/engine-bench/page.mjs /tmp/visit-c \
  "$BASE_URL" "${CANDIDATE_URL}?engine=lean" "${CANDIDATE_URL}?engine=swift"
ENGINE=swift node scripts/engine-bench/audio.mjs /tmp/integrated-audio 4541
SYSTEM_COMPOSITOR=1 OUT=/tmp/integrated-start MODES=base,swift VIDEO=swift node scripts/engine-bench/cold.mjs
```

Use the [hardware gate](../../hardware/gate.mjs) for the next decision. It requires an identified hardware adapter, full backing and MSAA, original shadow dimensions, complete paired timer data, image parity and visible IDs. It validates at least 112 completion samples and a separate run of at least 672 commands over ten seconds, including rolling cadence, outstanding work and fence age. CPU and GPU p95 must both fit 16.67 ms. Cadence checks explicitly tolerate timer jitter. If occlusion hides any requested grid ID in an audited image, the strict visibility result is inconclusive. A successful pipeline check still needs live page and display validation. Keep `stream` as the hardware candidate for many identical moving objects and `packet` as a software experiment. The evidence does not justify changing the site's default.
