# remakelive-studio-site

Documentation, landing page and site publication for RemakeLive Studio. This repo
is independent from the app source: it consumes the versioned data
contract the app publishes (`api/v1/site-api.json` plus the RPC/CLI/event
contracts), pinned under `docs/contracts/`.

## Layout

- `design/` contains the Canvas wave renderer, SVG mark, shared color
  tokens and Public Sans with its SIL Open Font License. Both headers animate the waves
  in view and support pausing and reduced motion.
  Both builds bundle these static assets independently.

- `landing/` — a standalone landing page (own Vite + Vue build, own
  design and copy in `landing/src/content.ts`) published at `/` and
  `/landing/`. It embeds the interactive demo showcase and links into
  the docs; it shares no page structure with the docs home.
  The gift machine story and the other sections keep their copy in
  `story-content.ts` and `sections-content.ts`.
- `landing/src/stage/` — the 3D toys of the landing: a small WebGL 2
  renderer, the physics of the gifts and one module per scene, loaded
  when the first scene gets near the window. On software WebGL 2 only the scroll-driven
  machine runs, with a capped resolution. Without WebGL 2 or with data
  saver on, every scene stays a picture from
  `landing/src/pictures/`, rendered from the same models.
  `stage/models/*.bin` are compressed meshes of original models made for
  this site. `stage/engine/models.ts` reads them. Run
  `bun scripts/machine-motion.mjs` to rebuild the alternate triangle ranges
  from the full-detail model and regenerate the curved gear window.
  The lightweight profile uses these ranges while moving. At rest the
  machine restores the original geometry. Where worker WebGL is available,
  it can then refine one still up to 1200 px and approximately one megapixel.
  New motion, resizing or leaving the scene cancels that work.
  The standalone `stage/engine/` modules have no Vue or site dependencies.
  Implement `Scene.update` (seconds) and `Scene.shoot` (camera and draws)
  to add a scene. Keep browser lifecycle and asset selection in `Studio`.
  For headless tests, feed elapsed seconds into `FixedClock.advance`, call
  `World.step(clock.step)` once per returned tick, and inspect body positions.
  Run `bun test tests/landing` for regressions and `bun scripts/bench-physics.ts`
  for CPU timings.
- `landing/src/stage/synthesis.ts` renders the sound bank with Web Audio on
  first opt-in. The browser caches the buffers for this visit. No audio
  files are fetched. Keep short impacts mono so `sounds.ts` can pan each
  contact at its screen position. For alerts, use `pan` on accents and
  keep the main tone centered. The editor's sound toggle auditions the
  current event and shares mute with the header, bench and demo. To check
  event routing, replay, mute and coin timing, run
  `bun run test:site landing-audio.spec.ts` against a built site.
- `docs/content/` — articles in six locales (source of truth: `en`),
  including the docs home (`DocsHome`, without the demo showcase, which
  lives on the landing now). Docs serve the language picker at `/docs/` and every
  `/<locale>/...` route; the header links back to the localized landing.
- `docs/.vizepress/` — VizePress config and theme; the demo frame
  contract lives in `docs/.vizepress/theme/demo/` as a frozen, site-local
  copy driven by the pinned snapshot. Assembly fails on any path overlap
  between the landing and docs builds.
- `docs/contracts/` — pinned snapshot of the app `api/v1/` output.
  Refresh: run `bun scripts/build/generate-site-artifacts.ts` in
  remakelive-studio and copy `site-api.json`, `provenance.json` (as
  `api-provenance.json`) and `contracts/*.json` over this directory.
- `docs/scripts/check.ts` — validates articles, links, TourFrame/DemoFrame
  parameters against the snapshot, and snapshot hashes.
- `scripts/publish-site.ts` — multi-owner CAS publisher for the shared
  `gh-pages` branch (owner `site`, manifest `site-manifest.site.json`).
  The app owns `app/`, `demo/` and `api/` under `site-manifest.app.json`; neither
  writer touches the other's paths.

`docs/examples/*.vue` are source snippets for app readers. They are not
compiled by this site; live component previews run in the demo
(`/demo/` routes such as `/components/buttons`).

The utility stylesheet `docs/.vizepress/theme/app.generated.css` is a
frozen copy of the app-generated file; refresh it from remakelive-studio
(`bun scripts/task.ts utility-css`) when it changes.

## Commands

```sh
bun install
bun run docs:check        # article/link/snapshot validation
bun run docs:build        # generate references + VizePress build
bun run site:dev          # local build (dirty tree allowed) + assemble + preview at http://127.0.0.1:4173/studio/
bun run site:build        # check + docs build + landing build + assemble + verify
bun scripts/publish-site.ts --owner site            # dry-run plan
```

The public site, its assets and local previews use `/studio/`. Build the demo
and web app with the same `TIKTOOLS_SITE_BASE` when staging them locally.
The `Site` workflow publishes to the `gh-pages` branch of
`RemakeLive/remakelive-studio` when dispatched with `publish=true`.
GitHub Pages still serves the repository at `/remakelive-studio/`.
The public domain proxies [`/studio/`](https://remakelive.stream/studio/)
to that path. Direct visits to landing pages and guides on the GitHub host
return to the public domain with the original query and fragment.

### Link previews

The landing page and guides share one 1200 × 630 JPEG per language. Edit
`cardCaptions` in `docs/scripts/social.ts`, then run `bun scripts/render-social.ts`
with Playwright Chromium and Noto Sans CJK installed. Review and commit the six
files under `docs/content/public/social/`. The earlier PNG remains available
to cached links. The production build uses the checked-in assets directly.
