---
title: "Tests and evidence boundaries"
docId: "developer.testing"
translationKey: "developer.testing"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fb5f56913a75b04a5be755e3f5d2cd5806b338e72de0a39af147870b31d68ced"
translationRevision: "fb5f56913a75b04a5be755e3f5d2cd5806b338e72de0a39af147870b31d68ced"
order: 210
---

# Tests and evidence boundaries {#tests-and-evidence-boundaries}

<span id="goal-and-prerequisites"></span>

Install with `bun ci` using Bun 1.5.0. Use disposable hosts and accounts.

## Choose a focused suite {#choose-a-focused-suite}

```sh
bun scripts/task.ts test
bun scripts/task.ts test web control-client
bun scripts/task.ts test bun automation
bun scripts/task.ts test rust tiktools-core batched_likes --features persistence,provider-runtime
bun scripts/task.ts rust test -p tiktools-client --test parity --locked
bun scripts/task.ts contracts --check
```

The default fast suite combines Bun units and web/widget Vitest suites. The targeted runner validates arguments and rejects missing Rust test filters rather than accepting zero matching tests. Use the `rust` passthrough when you need Cargo target flags beyond the targeted runner's grammar.

## Verify the actual boundary {#verify-the-actual-boundary}

Vue component tests use the shared fake control client. Main Playwright tests exercise the same SPA against a fake `window.ipc` host installed before navigation. Unknown RPCs fail loudly and console/page errors are checked. They run Chromium, not Wry. Plugin UI browser suites live with the external plugin repository. Widget tests cover SDK delivery and compiled templates.

For authorized browser work after building assets, use `bun scripts/task.ts test e2e`. This launches a browser, so it is intentionally separate from documentation editing and headless source review. Native-shell, OBS Browser Source, phone, OS credential-store, updater replacement and two-PC tests need their real environments and explicit evidence.

## Execution time and CI cost {#execution-time-and-ci-cost}

Start with a file/name filter or `bun scripts/task.ts test --changed` locally. A full frontend run keeps all files isolated; Vitest uses `vmThreads` to reuse the DOM runtime per worker rather than sharing application state across files.

CI compares the complete push or pull-request range. Reviewed documentation paths omit native jobs; Vue/demo changes run the frontend gate. Native sources, build infrastructure, dependency manifests, unknown paths or an unavailable comparison retain every existing gate. `scripts/ci/ci-scope.mjs` is the tested selection policy. Manual CI offers `frontend`, `native` or `full`; reusable callers default to full validation. The final CI status rejects failed or cancelled selected jobs.

Rust caches are separated by role, OS, toolchain, lockfile and source revision. CI retains line-table debug information and disables incremental sessions to reduce cache volume. Serial SQLite/profile tests remain serial until their shared resources are independently isolated. Do not remove that guard to obtain a faster timing.

[Site](https://github.com/RemakeLive/remakelive-studio-site/blob/main/.github/workflows/site.yml) · CI checks relevant pull requests and pushes to main, plus a weekly run. Publishing requires a manual or repository dispatch with `publish` enabled and passing build and browser tests.

## Expected result and status {#expected-result-and-status}

**remakelive-studio** · `bun scripts/task.ts frontend-lint` · `bun scripts/task.ts frontend-build`

[remakelive-studio-site](https://github.com/RemakeLive/remakelive-studio-site) · `bun run docs:check` · `bun test docs/scripts`

## Recovery {#recovery}

If a filter matches nothing, fix the filter instead of reporting success. If a fixture misses a newly required RPC, extend its explicit contract rather than making unknown calls succeed. Keep uncertain/skipped manual acceptance visible. The [test runner](https://github.com/RemakeLive/remakelive-studio/blob/remake/scripts/lib/test-runner.ts) defines current command syntax; [performance](performance.md) explains reproducible load evidence.

<span id="operational-details"></span>

<details>
<summary>Operational details</summary>

**remakelive-studio**

```sh
bun x --no-install playwright install chromium
bun scripts/task.ts test e2e
```

[remakelive-studio-site](https://github.com/RemakeLive/remakelive-studio-site)

Build both repositories before the site browser tests. The Site workflow stages the pinned demo and web app beside the docs.

```sh
bun run site:build
git clone https://github.com/RemakeLive/remakelive-studio.git app-src
git -C app-src checkout --detach "$(jq -r .sourceCommit docs/contracts/api-provenance.json)"
(cd app-src && bun ci && bun scripts/task.ts demo build && bun scripts/task.ts web-app build)
cp -r app-src/dist/demo dist/site/demo
cp -r app-src/dist/web-app dist/site/app
bun x --no-install playwright install --only-shell chromium
bun run test:site
```

</details>
