# WebGPU grid correctness check

For the subsequent renderer with the original lighting, shadows, materials, browser surfaces, and a portable benchmark, see the [matched laboratory](../hardware/README.md). This page covers the earlier compute-only study with a single color pass.

This independent experiment exercises GPU animation, culling and indexed indirect drawing.
It leaves the landing, its WebGL2 renderer, motion preferences and audio unchanged.

Run from the repository root with project dependencies installed. Chromium uses an
intercepted localhost route, the actual decoded Machine pack and a WebGPU canvas.
The launcher sets no GPU flags. A missing API or adapter produces
`"available": false` and skips the GPU check. A failing check exits with an error.

```sh
bun experiments/webgpu/run.mjs --chrome /usr/bin/chromium
```

Alternatively, test offscreen in Node with [Dawn](https://github.com/dawn-gpu/node-webgpu)
and validate WGSL independently with Naga. These optional packages stay outside the project.
The example selects the installed Debian Chromium SwiftShader software Vulkan driver for
the Node process. Omit the environment assignment to use the default native adapter.

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" --ignore-scripts --no-audit --no-fund webgpu@0.6.2 naga-wasi-cli@0.1.0
"$deps/node_modules/.bin/naga" experiments/webgpu/grid.wgsl
VK_DRIVER_FILES=/usr/lib/chromium/vk_swiftshader_icd.json \
  bun experiments/webgpu/run.mjs --dawn "$deps/node_modules/webgpu/index.js"
```

Both paths accept `--count 1000` (default), `5000`, `10000` or `100000`.
A 100,000-object full grid submits 12 million triangles per pose. Start small on software.

## What runs

- The benchmark and the WGSL path share the same seed generator, packed
  120-triangle `cartridge_label` geometry and 544×306 projection.
- Each grid uploads the mesh and 32 bytes of initial state per instance once. The host
  updates a four-byte frame index per submission. A compute pass evaluates independent
  poses, tests conservative bounding spheres, and uses
  [atomic addition](https://www.w3.org/TR/WGSL/#atomic-builtin-functions) to append
  visible 64-byte rows and increment the indirect instance count. A separate render
  pass reads that buffer with [drawIndexedIndirect](https://www.w3.org/TR/webgpu/#dom-gpurendercommandsmixin-drawindexedindirect).
  Atomic order is only appropriate for this opaque batch. See the
  [WebGPU compute boids sample](https://webgpu.github.io/webgpu-samples/samples/computeBoids/)
  for the compute-to-vertex buffer pattern.
- The check copies the indirect arguments, instances and color target back and waits for
  mapping on each pose. It verifies exact instance IDs and counts, the mesh range, nonempty
  colored pixels, and affine rows and tints against the JS grid within 0.0001 absolute error.
  `bufferBytes` sums requested vertex, index, uniform, seed, instance and indirect buffer
  sizes. Textures, diagnostic readback and driver overhead are excluded.

## Observed here

Chromium 156.0.8078.79 exposed the WebGPU API but returned no adapter. Naga accepted
the shader. Node 24.22.3 with Dawn and SwiftShader 5.0.0 reported a fallback adapter.
At 1,000 objects the requested buffers totaled 1,602,500 bytes and maximum absolute
row or tint error was 0.0000358 (rounded).

| Grid | Instances per draw | Triangles per draw | Lit pixels at pose 0 | Lit pixels at pose 17 |
| --- | ---: | ---: | ---: | ---: |
| Full | 1,000 | 120,000 | 66,022 | 65,303 |
| Mixed | 250 | 30,000 | 17,008 | 16,890 |

This is a correctness check with a simple directional light and a single opaque color
pass. It omits the landing's material system, shadow pass and antialiasing. Pixel counts
are evidence of rasterization only. Browser presentation, scene parity, hardware timings
and speedups remain unverified.
