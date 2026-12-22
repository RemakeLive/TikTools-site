# TikTools-site

Documentation, landing page and site publication for TikTools. This repo
is independent from the app source: it consumes the versioned data
contract the app publishes (`api/v1/site-api.json` plus the RPC/CLI/event
contracts), pinned under `docs/contracts/`.

## Layout

- `design/` contains the Canvas wave renderer, SVG mark, shared color
  tokens and Public Sans with its SIL Open Font License. The landing animates
  the waves when in view, while the documentation uses a static frame.
  Both builds bundle these static assets independently.

- `landing/` — a standalone landing page (own Vite + Vue build, own
  design and copy in `landing/src/content.ts`) published at `/` and
  `/landing/`. It embeds the interactive demo showcase and links into
  the docs; it shares no page structure with the docs home.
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
  TikTools-app and copy `site-api.json`, `provenance.json` (as
  `api-provenance.json`) and `contracts/*.json` over this directory.
- `docs/scripts/check.ts` — validates articles, links, TourFrame/DemoFrame
  parameters against the snapshot, and snapshot hashes.
- `scripts/publish-site.ts` — multi-owner CAS publisher for the shared
  `gh-pages` branch (owner `site`, manifest `site-manifest.site.json`).
  The app owns `demo/` + `api/` under `site-manifest.app.json`; neither
  writer touches the other's paths.

`docs/examples/*.vue` are source snippets for app readers. They are not
compiled by this site; live component previews run in the demo
(`/demo/` routes such as `/components/buttons`).

The utility stylesheet `docs/.vizepress/theme/app.generated.css` is a
frozen copy of the app-generated file; refresh it from TikTools-app
(`bun scripts/task.ts utility-css`) when it changes.

## Commands

```sh
bun install
bun run docs:check        # article/link/snapshot validation
bun run docs:build        # generate references + VizePress build
bun run site:build        # check + docs build + landing build + assemble + verify
bun scripts/publish-site.ts --owner site            # dry-run plan
```

Publication to GitHub Pages is manual via the `Site` workflow
 cross-repo into `RemakeLive/TikTools-app` `gh-pages` (preserving the
`/TikTools-app/` base), gated on `publish=true`.
