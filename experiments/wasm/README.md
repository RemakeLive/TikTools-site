# Bulk coin transforms and visibility

**Keep this experimental.** Chromium saved about 0.002 ms at 64 visible
objects. Even at 100k, a faster median does not guarantee a better tail.
These are CPU batch times only. No graphics, physics solver, browser frame
pacing, asset loading or audio is included. The landing imports none of this.

## Reproduce

From this directory with the repository dependencies, Bun 1.5, Playwright
Chromium and Rust 1.90 with the wasm32-unknown-unknown target installed, run

```sh
sh build.sh
bun test ./checks.js
bun bench.js
```

Use `CHROMIUM_PATH=/usr/bin/chromium bun bench.js` for system Chromium,
`bun bench.js --firefox` for Playwright Firefox, or append `--smoke` for
one short verification run. Chromium 156.0.8078.79 on Linux x86-64 (cloud
AMD EPYC 9V74, four CPU quota) produced the table. Firefox's headless
content processes crashed during sandbox initialization here. Mobile and
hardware GPU performance remain unmeasured by this experiment.

## Method

Seed 11 generates poses using the shipped coin mesh bounds, the 1.65 aspect
CoinStacks camera and studio light. The dense and mixed distributions vary
only in spread. Each call shifts height, converts position, quaternion and
nonuniform scale to an affine transform, tests oriented bounds against the
camera and light, and packs visible rows in stable order. Equal lists share
one range. Each row contains 16 floats including tint and glow. Tests compare
both counts and bytes against the renderer from 2e27b7e4, including disabled
shadows, empty, odd and fully culled inputs. The browser also compares all
output words between JS and both Rust builds at three offsets for each size.

One typed-array JS implementation and two Rust builds reuse buffers and
precomputed planes. SIMD evaluates both sides of an axis together with
f64x2 to preserve JS precision through the culling decision. The resident
columns include a single JS→Wasm call per mesh. Copy-in adds a bulk copy
of 14 doubles/object each call. All variants leave output directly readable
via Float32Array. Object-to-buffer conversion and GL uploads are excluded.
Wasm allocates before creating JS views and never grows memory on fill.
100k objects need 24 MB of input and output storage per implementation.
SIMD linear memory was 25,165,824 bytes, excluding any external input.
The stripped SIMD module was 22,985 bytes. One compile including byte-array
conversion took 3.8 ms, insufficient to estimate cold startup.

## Milliseconds per call, p50 / p95 / p99

After 15 warmups, 120 samples rotate method order. Each sample averages
781, 50, 5 or 1 calls at 64, 1k, 10k or 100k respectively to mitigate
timer granularity. Counts are at zero offset. Small differences and tail
outliers are noisy on the shared host.

| Objects | Visible / shadow | Typed JS | Scalar Rust | SIMD Rust | SIMD + copy-in |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 64 | 64 / 64 | 0.00576 / 0.00935 / 0.0128 | 0.00589 / 0.00948 / 0.01344 | 0.0041 / 0.00691 / 0.01063 | 0.00435 / 0.00653 / 0.00794 |
| 64 | 25 / 34 | 0.00576 / 0.00896 / 0.0146 | 0.0041 / 0.00653 / 0.00986 | 0.00346 / 0.00538 / 0.0064 | 0.00371 / 0.00538 / 0.00768 |
| 1000 | 1000 / 1000 | 0.112 / 0.19 / 0.238 | 0.082 / 0.12 / 0.146 | 0.062 / 0.116 / 0.154 | 0.062 / 0.092 / 0.2 |
| 1000 | 283 / 429 | 0.082 / 0.12 / 0.15 | 0.052 / 0.088 / 0.132 | 0.044 / 0.082 / 0.098 | 0.048 / 0.084 / 0.098 |
| 10000 | 10000 / 10000 | 1.04 / 1.46 / 1.68 | 0.8 / 1.26 / 1.74 | 0.56 / 0.94 / 1.16 | 0.64 / 1.02 / 1.18 |
| 10000 | 2830 / 4207 | 1.04 / 1.4 / 1.64 | 0.76 / 1.42 / 1.76 | 0.68 / 1.04 / 1.82 | 0.66 / 1.2 / 1.32 |
| 100000 | 100000 / 100000 | 11.6 / 17.1 / 27 | 8.7 / 19.6 / 48.8 | 6.2 / 13 / 50.5 | 7.7 / 12.2 / 20.6 |
| 100000 | 28788 / 42085 | 11.2 / 17.4 / 24.7 | 8.6 / 13.5 / 22.1 | 7.6 / 11.3 / 26.4 | 8.7 / 14.7 / 17.8 |

At 100k fully visible objects, copying 11.2 MB into Wasm raised the median
from 6.2 to 7.7 ms. Resident SIMD p99 reached 50.5 ms versus 27 ms for JS.
Consider SIMD only for large, persistent batches after measuring integrated
frame times. Keep the JS path for small batches and unsupported targets.

## References

- [Rust wasm32 intrinsics](https://doc.rust-lang.org/core/arch/wasm32/) for the SIMD build and vector operations.
- [V8 SIMD guidance](https://v8.dev/features/simd) for browser feature support and separate builds.
- [WebAssembly memory growth](https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/Memory/grow) for typed-array lifetime.
