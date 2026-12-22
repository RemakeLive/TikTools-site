# TikTools Web Redesign — Landing & Docs Separation

> Audience: an LLM or engineer executing a full redesign of the two public
> pages (the standalone landing and the documentation site).
> Read this whole document before editing anything. Every rule marked
> **MUST** is a hard boundary; do not redefine routes, ownership, or the
> shared kernel without updating this document first.

## 0. How to use this document

1. Execute the phases in section 15 in order. Do not skip verification gates.
2. Before each phase, re-read the section it references.
3. Keep the two builds independent until the assembly step: landing code
   must never import docs page components, and docs pages must never
   import from `landing/`. The only allowed coupling is the shared kernel
   in section 8.
4. After every phase, run the commands in section 14 and paste the results
   into the PR description.

## 1. Current state (inventory, do not assume — verify)

Repository: `RemakeLive/TikTools-site` (this repo). One domain serves both
pages: `https://remakelive.github.io/TikTools-app/` (legacy GitHub Pages,
`gh-pages` branch of `RemakeLive/TikTools-app`).

| Piece | Location | Build | Published paths |
| --- | --- | --- | --- |
| Landing (new, standalone) | `landing/` | Vite + Vue (`landing/vite.config.ts`) | `/landing/`, `/landing/<locale>/` |
| Docs home (`DocsHome`, no showcase) | `docs/.vizepress/theme/components/DocsHome.vue`, content in `docs/content/<locale>/index.md` | VizePress (via `docs/`) | `/`, `/<locale>/` |
| Docs articles | `docs/content/<locale>/**/*.md` | VizePress | `/<locale>/user/**`, `/<locale>/developer/**` |
| Interactive demo (shared) | `docs/.vizepress/theme/components/DemoFrame.vue` + contracts in `docs/.vizepress/theme/demo/` | embedded in both builds | iframe `/demo/` (owned by the app repo) |
| Data contract (pinned snapshot) | `docs/contracts/site-api.json` (from TikTools-app `api/v1/`) | — | read by `demo/catalog.ts` |

Known coupling today (the redesign must shrink or formalize it):

- `landing/src/LandingPage.vue` imports `DemoFrame`, demo contracts,
  `docs/locales.ts`, and `docs/experience/*` from the docs tree.
- `DemoFrame.vue` imports `useData`/`withBase` from `@remakelive/vizepress`;
  the landing substitutes `landing/src/vizepress-shim.ts`.
- Both builds share the frozen utility stylesheet
  `docs/.vizepress/theme/app.generated.css` and theme variable defaults.
- Assembly (`scripts/assemble-site.ts`) merges `dist/docs` + `dist/landing`
  into `dist/site` with a collision guard and appends landing URLs to the
  docs sitemap. One manifest (`site-manifest.site.json`, owner `site`)
  covers both builds.

## 2. Goals

- **G1. One domain, two pure pages.** The landing owns only `/landing/**`;
  the docs own the root and every article path. No page mixes both.
- **G2. Zero page-level coupling.** Landing and docs share only the kernel
  in section 8. Either page must build and change design without editing
  the other's page components.
- **G3. Docs home stays a docs home.** `DocsHome` remains inside docs,
  without the interactive showcase. The showcase lives only on the landing.
- **G4. Every existing docs URL keeps working.** `/`, `/<locale>/`,
  `/<locale>/user/**`, `/<locale>/developer/**` must never 404 or move.
- **G5. One design system, two compositions.** Same tokens, type, and
  dark-mode behavior; different layouts optimized per page purpose.

Non-goals: changing the demo app (`/demo/`, owned by TikTools-app),
changing published URLs, translating articles, or redesigning the
in-app component previews (`docs/examples/*.vue` are snippet sources).

## 3. Principles (hard boundaries)

1. **Landing is not the docs home.** Never reuse `DocsHome`, its slots, or
   its CSS classes in the landing. Never put docs navigation, search, or
   article layout in the landing.
2. **Docs home is not a marketing page.** No hero marketing sections and
   no embedded showcase in `DocsHome`. It links to the landing instead.
3. **Article demo embeds stay.** `DemoFrame`/`TourFrame` inside articles
   are documentation, not marketing. Only the home showcase moved.
4. **Shared means kernel only.** Anything shared lives in section 8 and is
   imported by explicit path. No cross-imports between page trees.
5. **Links are the connection.** Landing ↔ docs connection happens through
   header links, CTA buttons, and `demoHref` anchors — never through
   shared page state or shared routing.
6. **Docs build must not emit `/landing/**`, and the landing build must
   not emit docs article paths.** Assembly fails on any overlap.

## 4. URL & ownership map (normative)

Base: `https://remakelive.github.io/TikTools-app/` (`siteConfig().base`).

| Path pattern | Owner build | Notes |
| --- | --- | --- |
| `/` | docs | Language selector + docs home (`DocsHome` selector variant). |
| `/<locale>/` (`en es pt fr zh ja`) | docs | Docs home per locale. Header links to the landing. |
| `/<locale>/user/**`, `/<locale>/developer/**` | docs | Articles. Demo embeds allowed here. |
| `/assets/**`, `/sitemap.xml`, `/404.html`, `/hashmap.json` | docs (+ landing URLs appended to sitemap at assembly) | Docs framework output. |
| `/landing/` | landing | English landing (canonical landing root). |
| `/landing/<locale>/` | landing | Localized landings; `/landing/en/` mirrors `/landing/`. |
| `/landing/landing-assets/**` | landing | Landing build assets (`assetsDir`), never shared with docs `assets/`. |
| `/demo/**`, `/api/**`, `/updates/**` | TikTools-app (other repo) | This repo must never write these paths. |

Language switcher contract:

- Docs switcher (in docs header) navigates locale→locale keeping the
  article path. It never points at `/landing/**`.
- Landing switcher navigates `/landing/<locale>/` ↔ `/landing/`. It never
  points at docs homes.
- `SiteLandingLink` (docs header) points to `/landing/` (en) or
  `/landing/<locale>/`. It is the only landing-ward link in the docs chrome.

## 5. Target repository structure

```text
TikTools-site/
├── landing/                  # standalone landing build (Vite + Vue)
│   ├── index.html            # en (root of the landing)
│   ├── <locale>/index.html   # es pt fr zh ja (+ en alias)
│   ├── vite.config.ts        # base = site base + landing/, assetsDir landing-assets
│   ├── package.json          # workspace @tiktools/landing
│   └── src/
│       ├── main.ts           # mount, locale from window.__TIKTOOLS_LOCALE__
│       ├── LandingPage.vue   # ONLY landing composition (header/hero/features/showcase/cta/footer)
│       ├── content.ts        # landing copy per locale (single source for landing text)
│       ├── landing.css       # landing-only styles + VP variable defaults
│       └── vizepress-shim.ts # useData/withBase stand-ins for shared kernel code
├── docs/                     # documentation build (VizePress), unchanged ownership
│   ├── content/<locale>/     # articles; index.md = docs home slots (no showcase)
│   ├── experience/           # frame/landing copy consumed by DocsHome & DemoFrame chrome
│   ├── locales.ts            # DocLocale, docCopy, documentLocale
│   ├── contracts/            # pinned snapshot from TikTools-app api/v1 (refresh, never hand-edit)
│   └── .vizepress/
│       ├── config.ts         # nav must link to /landing/ (SiteLandingLink), never embed it
│       └── theme/
│           ├── components/   # DocsHome (no showcase), DemoFrame, TourFrame, switches…
│           ├── demo/         # frozen demo kernel (section 8)
│           ├── landing.css   # docs-home styles (DocsHome only)
│           └── app.generated.css  # frozen utility snapshot (refresh from app)
├── scripts/
│   ├── assemble-site.ts      # merge dist/docs + dist/landing → dist/site, collision guard, sitemap merge
│   ├── check-site.ts         # verify manifest + landing/docs entry pages exist
│   ├── publish-site.ts       # CAS publisher, owner `site`
│   └── lib/                  # site-config.ts (base/origin), build-provenance.ts, fs-artifacts.ts
└── tests/site/               # Playwright specs (landing under landing/**, docs elsewhere)
```

## 6. Landing page specification

Purpose: product presentation + interactive demo. It is a marketing page;
it contains **zero article content** (short feature blurbs linking out are
allowed; paragraphs of documentation are not).

Sections (in order, one `<main>`):

1. **Header** (sticky): brand → `/landing/`; nav = Docs (`/<locale>/user/`),
   Developer docs (`/<locale>/developer/`), Demo (`/demo/`), GitHub repo;
   right side = language `<select>` (`aria-label` = `docCopy[locale].language`)
   + theme toggle button (`aria-label` = `docCopy[locale].darkTitle|lightTitle`).
2. **Hero**: eyebrow, `h1`, subtitle, actions = primary `#demo` anchor,
   Download (app releases URL), Read docs (`/<locale>/`), Developer docs.
   Exactly one `h1` per page.
3. **Features**: one `h2` + grid of cards. Each card: `h3`, one paragraph,
   whole card links to one docs guide (`/<locale>/user/<guide>`).
4. **Showcase** (`id="demo"`): heading + one paragraph, then the stage:
   step buttons (one per `showcaseSteps` entry, `data-testid` from
   `stageTestId`), play/pause toggle (`stageTestId.tourToggle`), lesson
   title/text for the active step, guide link for the active step,
   context counter, and exactly one `DemoFrame` (`scenario="feed"`,
   `showcase`, `autoload`, `minimal`). The frame's teleported controls
   mount into `#product-stage-tools` inside the stage bar.
5. **CTA band**: `h2`, one paragraph, Download + Install guide
   (`/<locale>/user/installation.html`).
6. **Footer**: brand, links to locale docs home and GitHub.

Copy rules: all strings live in `landing/src/content.ts` keyed by locale;
components must not hardcode user-visible text (except brand/GitHub).
Feature guides MUST exist in docs for every locale (verify with the docs
check, section 14).

## 7. Docs specification

Purpose: reference and learning content. The docs home is a directory,
not a landing page.

- **Root `/`**: `DocsHome` selector variant (stable, no showcase).
- **Locale homes `/<locale>/`**: `DocsHome` with slots from
  `docs/content/<locale>/index.md`: eyebrow, intro, actions
  (`demoHref` → `/landing/#demo`), start, directory, user, developer,
  resources, footer. Topics grid links to user guides; no demo iframe.
- **Articles**: existing layout, search, sidebar, `DemoFrame`/`TourFrame`
  embeds, `ReleaseList`, callouts/steps/tabs unchanged.
- **Header chrome**: brand → locale home; nav; **Landing link**
  (`SiteLandingLink`) immediately before the language switcher; language
  switcher keeps article path. Mobile menu keeps exactly one visible
  language selector.
- **Dark mode**: framework-managed (`html.dark`); the landing reads the
  same class (section 9), and embedded demos follow it via the
  `frame-messages` theme command.

## 8. Shared kernel (the only allowed coupling)

These modules may be imported by both builds. Everything else is private
to its build. When in doubt, copy small presentational code instead of
importing across the boundary.

| Module | Consumers | Contract |
| --- | --- | --- |
| `docs/.vizepress/theme/demo/catalog.ts` | landing stage, docs `TourFrame`, docs checks | Pins `docs/contracts/site-api.json`: scenarios, routes, tours, `showcaseSteps`, locales. Refresh only via the app snapshot (section 10). |
| `docs/.vizepress/theme/demo/contract.ts` | `DemoFrame` (both), checks | Frozen wire constants: param names, `FLAG_ON`, limits, message types. Mirror of the app demo contract; never edit values without regenerating the snapshot. |
| `docs/.vizepress/theme/demo/frame-messages.ts` | `DemoFrame` (both) | `isDemoFrameState`, `parseFrameCommand`, `connectionCases`, `AppTheme`. The landing gets `useData` from its shim (below). |
| `docs/.vizepress/theme/demo/scenarios.ts` | `DemoFrame` (both), docs check | `parseDemoOptions` reimplemented from snapshot data. Landing and docs MUST validate identically. |
| `docs/.vizepress/theme/demo/toolbar-copy.ts`, `test-ids.ts` | `DemoFrame`, landing stage | Player labels per locale; `frameTestId`/`stageTestId` test hooks. |
| `docs/.vizepress/theme/components/DemoFrame.vue` | landing showcase, docs articles | Props: `scenario, route, tour, locale, title, autoload, minimal, scale, viewportHeight…`; emits `state` (DemoFrameState); exposes `command(action)`. Teleports chrome to `#product-stage-tools` in minimal mode. |
| `docs/.vizepress/theme/components/icons/*.vue` | both | Presentational re-exports from `@remakelive/ui/icons`. Copying a wrapper is allowed; editing icon internals is not. |
| `docs/locales.ts` (`DocLocale`, `docCopy`, `docLocales`) | both headers/switchers | Locale codes/labels and chrome labels (language, theme titles, nav names). |
| `docs/experience/**` copy modules | landing stage labels, docs home | `experienceCopy` (topics, connection states), `landingCopy` (stage hints), `frameCopy`, `userGuidePath`. Landing may read labels/hints; it must not render docs-home slots from these. |
| `scripts/lib/site-config.ts` | both vite configs, assembly | Single source for `base`/`origin`/`url` (`TIKTOOLS_SITE_BASE`, default `/TikTools-app/`). |
| `docs/.vizepress/theme/app.generated.css` | both (frozen snapshot) | Utility classes + `--site-*` tokens via `common.css`. Refresh from the app; never hand-edit. |
| `landing/src/vizepress-shim.ts` | landing only | `useData()` (fixed locale + `isDark` bound to `<html class>`) and `withBase()`. Aliased in `landing/vite.config.ts` with an exact-match regex. |

Forbidden imports (fail review if present):

- `landing/**` importing from `docs/content/**`, `docs/.vizepress/theme/index.ts`,
  `DocsHome`, docs `landing.css`, or any docs page component other than `DemoFrame`.
- `docs/**` importing anything from `landing/**`.
- Either build importing app-repo source (`TikTools-app` `src/**`). Data
  crosses repos only as the pinned snapshot in `docs/contracts/`.

## 9. Design system

- **Tokens**: `--vp-c-bg`, `--vp-c-bg-soft`, `--vp-c-divider`, `--vp-c-text-1/2/3`,
  `--vp-c-brand-1/2/3`, `--vp-font-family-base`, `--vp-font-family-mono`
  (from docs `style.css`/`common.css`; the landing defines the `--vp-*`
  defaults in `landing/src/landing.css` because VitePress injects them in docs).
- **Dark mode**: `html.dark` is the single source of truth. Docs: framework
  toggle. Landing: inline script in each entry HTML applies `dark` before
  first paint from `localStorage['tiktools-theme']` or
  `prefers-color-scheme`; the header toggle flips the class and persists.
  Both pages MUST honor `prefers-color-scheme` on first visit.
- **Type scale**: hero `h1` = `clamp(40px, 6vw, 72px)` desktop, ≤ 36px on
  mobile (tests assert both bounds); section `h2` 26–28px; body 14–15px.
  Landing eyebrow is uppercase 12px with `white-space: nowrap`.
- **Layout**: landing content max-width 1280px, side padding 40px desktop /
  20px mobile; docs keep the framework layout untouched.
- **Motion**: respect `prefers-reduced-motion`; never autoplay motion-heavy
  heroes. The demo showcase may autoplay only under no-preference, matching
  the existing `DemoFrame` behavior.
- **Focus/controls**: every interactive control is a real `<button>`, `<a>`,
  or `<select>` with an accessible name. No div-buttons, no icon-only
  controls without `aria-label`.

## 10. Content & i18n rules

- Locales: `en` (source), `es`, `pt`, `fr`, `zh`, `ja` — always all six.
- Docs articles: English is authored first; translations carry
  `sourceRevision`/`translationRevision` frontmatter refreshed only via
  `bun docs/scripts/record-review.ts <path>` after a real review.
- Landing copy: `landing/src/content.ts` is the single source. Adding a
  string means adding it to all six locales in the same change.
- Links between pages: landing → docs links are absolute from the site
  base (`${base}<locale>/user/...`); docs → landing links go through
  `SiteLandingLink`/`demoHref`. Never hardcode `https://…github.io/…`
  in components; use `siteConfig().base` / `withBase`.
- Snapshot refresh (never hand-edit `docs/contracts/`): in TikTools-app run
  `bun scripts/build/generate-site-artifacts.ts`, then copy
  `site-api.json`, `provenance.json` → `api-provenance.json`, and
  `contracts/*.json` into `docs/contracts/`. A snapshot version bump MUST
  re-run section 14 checks (tour coverage and showcase steps change).
- Retired demo features (e.g. an ended scenario/tour/step) must be removed
  from: app snapshot, `catalog.ts` types if hardcoded, landing stage,
  docs home topics/slots, and site specs — in one coordinated change.

## 11. SEO & metadata

- One `<title>` and one `h1` per page. Landing titles come from each entry
  HTML (`<locale>` + `/landing/` variants); docs titles from frontmatter.
- `<html lang>` MUST equal the page locale on every landing entry and
  docs page.
- Canonical URLs are absolute from `siteConfig().url`.
- Sitemap: docs build emits `sitemap.xml`; assembly appends the seven
  landing URLs (`/landing/`, `/landing/<locale>/`). The landing build
  emits no sitemap of its own.
- Landing pages are client-rendered Vue; keep entry HTML meaningful
  (title, meta description, lang) since crawlers may not run the app.

## 12. Accessibility & performance budgets

- No horizontal scroll at 360px or desktop widths on landing or docs home
  (tests assert `scrollWidth <= clientWidth`).
- All images/icons decorative-by-default (`aria-hidden`); informative
  images need `alt`. Interactive demo stage must be keyboard operable:
  step buttons and play/pause are real buttons with visible labels.
- Landing initial JS (gzip) target: only the landing bundle; lazy-load
  nothing from docs. If the catalog snapshot import grows the bundle past
  ~450 KB gzip, split `catalog.ts` so the landing imports a slim showcase
  module instead of the whole snapshot (record the decision here).
- Demo iframes: exactly one on the landing, zero on the docs home,
  article-count unchanged in docs.

## 13. Build & publish pipeline

Commands (from repo root):

```sh
bun install
bun run docs:check      # snapshot hashes, articles, links, tour coverage
bun run site:build      # docs check + docs build + landing build + assemble + check-site
bun run test:site       # Playwright suite (needs dist/site/demo staged)
```

Pipeline contract:

1. `docs build` → `dist/docs/**` (owns root + articles; must not contain `landing/`).
2. `landing build` → `dist/landing/**` (owns only its root; assembled under `landing/`).
3. `scripts/assemble-site.ts` merges with `force: false` (collision = failure),
   appends landing URLs to `sitemap.xml`, writes `site-manifest.site.json`
   (owner `site`, clean tree required unless `TIKTOOLS_SITE_ALLOW_DIRTY=1`).
4. `scripts/check-site.ts` verifies the manifest and the four entry pages
   (docs root, docs `<locale>` home, landing root, landing `<locale>`).
5. Publish (manual, `Site` workflow `publish=true`): CAS publish to
   `RemakeLive/TikTools-app` `gh-pages` with `RELEASE_REPO_TOKEN`; first
   publish seeds ownership from the legacy single-writer manifest.
   The app repo owns `/demo/`, `/api/`, `/updates/` — this repo's publisher
   must refuse (via manifest ownership) to overwrite them.
6. The app's post-publish `repository_dispatch` (`site-api-updated`,
   validation-only) rebuilds this repo; it never publishes by itself.

## 14. Testing & verification checklist

Run all of these; paste outputs into the PR. A filter matching zero tests
is not evidence.

```sh
bun install --frozen-lockfile
bun docs/scripts/check.ts                                   # links, revisions, snapshot hashes, tour coverage (481 articles)
bun test docs/scripts tests/publish-site.test.ts tests/refresh-docs-releases.test.ts
bun docs/node_modules/typescript/bin/tsc --runExternalCode --noEmit -p docs/tsconfig.json
bun docs/node_modules/typescript/bin/tsc --runExternalCode --noEmit -p landing/tsconfig.json
bun run site:build                                          # full assembly on a clean tree
# stage the pinned demo (same commit as docs/contracts/api-provenance.json) then:
bun run test:site                                           # Playwright: design, showcase, interactive-guides, documentation, tours…
```

Boundary checks (grep must return nothing):

```sh
grep -rn "landing/src" docs/.vizepress docs/content        # docs never imports the landing app
grep -rn "DocsHome\|docs-home" landing/src                  # landing never reuses docs home
grep -rn "product-stage" docs/content/<locale>/index.md     # docs home has no showcase slot
```

Live checks after publish: `/` shows docs (no `landing-assets`),
`/<locale>/` shows the docs home with zero iframes, `/landing/` and
`/landing/<locale>/` show the landing with exactly one demo iframe,
`/demo/` and `/api/v1/site-api.json` still 200, both manifests present.

## 15. Phased migration plan

Execute in order; each phase ends green (section 14 subset noted).

- **Phase 0 — Freeze inventory.** Record current routes, article count,
  iframe counts per page type, and bundle sizes (landing JS gzip).
  Gate: inventory table added to the PR description.
- **Phase 1 — Kernel extraction.** Move anything in section 8 that still
  lives inside a page tree into the kernel location; add the vizepress
  shim alias if the landing needs it. No visual change.
  Gate: docs check + both typechecks + `git diff --stat` shows no
  content/route changes.
- **Phase 2 — Landing redesign.** Rewrite `LandingPage.vue`, `content.ts`,
  `landing.css` to sections 6/9. Keep `DemoFrame` usage contract identical
  (same props, `minimal`, `#product-stage-tools`).
  Gate: landing specs (`design`, `showcase`, landing parts of
  `interactive-guides`) pass against `landing/**` routes only.
- **Phase 3 — Docs home simplification.** Ensure `DocsHome` has no
  showcase/iframe/step state; `demoHref` points to `/landing/#demo`;
  header shows `SiteLandingLink` before the switcher.
  Gate: docs home specs pass; home iframe count is 0 in every locale.
- **Phase 4 — Assembly & sitemap.** Collision guard on, sitemap merge on,
  `check-site` entry-page asserts on. Publish to a preview artifact first.
  Gate: `site:build` clean-tree pass + artifact inspection (section 14).
- **Phase 5 — Publish & observe.** Manual publish, live checks (section 14),
  watch one app `repository_dispatch` cycle end-to-end.
  Gate: live URL checks all 200 with correct owners (`site-manifest.site.json`
  sourceCommit = the publish commit).

## 16. Anti-patterns (learned the hard way — do not repeat)

- **Do not move `DocsHome` into the landing.** The docs home belongs to
  docs. A previous attempt ported it as the landing root; it was wrong.
- **Do not put the landing at the domain root.** The root is the docs
  selector/home. The landing lives only under `/landing/**`.
- **Do not reuse docs-home slots, classes, or copy structure in the
  landing.** Shared labels from the kernel are fine; shared page layout is not.
- **Do not embed the demo in the docs home.** One showcase, on the landing.
  Articles keep their own focused embeds.
- **Do not add a third writer or a second manifest namespace** on this
  branch. App owns `demo/api/updates`; site owns everything else.
- **Do not hardcode locale lists.** Always derive from `docLocales` /
  content directories so a new locale appears in both builds by config.
- **Do not edit `docs/contracts/**` by hand.** Refresh from the app snapshot.

## Appendix A — Component inventory (current → target)

| Component | Lives in | Used by | Target home |
| --- | --- | --- | --- |
| `DocsHome` | docs theme | docs root + locale homes | docs (no showcase) |
| `SiteLandingLink` | docs theme | docs header | docs |
| `SiteLanguageSwitcher` (docs) | docs theme | docs header/screen | docs (article-preserving) |
| Landing header/switcher | landing src | landing only | landing (locale-root navigating) |
| `DemoFrame` | docs theme (kernel) | landing showcase + docs articles | kernel (section 8) |
| `TourFrame` | docs theme | docs articles only | docs |
| `LandingPage` | landing src | `/landing/**` | landing (own design) |
| Stage controls | landing src | landing showcase | landing (kernel DemoFrame state protocol) |

## Appendix B — Decisions log

| Decision | Choice | Why |
| --- | --- | --- |
| Repo split | One repo (`TikTools-site`), two builds | One publish domain/owner; separation is by build + path ownership, not by repo. |
| Landing path | `/landing/**` only | Root and locale homes stay docs; no URL ever moves. |
| Showcase location | Landing only | Marketing proof belongs on the landing; docs home is a directory. |
| Shared code | Kernel table (section 8) | Demo embedding is genuinely shared; page composition is not. |
| Publish trigger | Manual (`publish=true`) in both repos | Prevents accidental cross-repo overwrites; dispatch validates without publishing. |

Open questions for the redesign owner: (1) landing bundle split if the
snapshot import exceeds the gzip budget in section 12; (2) whether the
landing should SSR/prerender a static hero for crawlers; (3) custom
domain (`landing.`/`docs.` subdomains) timing — the URL map in section 4
already supports it by changing only `siteConfig()` bases.

