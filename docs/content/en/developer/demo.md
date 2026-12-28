---
title: "Browser demo architecture and limits"
docId: "developer.demo"
translationKey: "developer.demo"
locale: "en"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "cd6540a6bdfdaff593bbb199af28eb50b6afa0cc50d7025cada2fff03cde5886"
translationRevision: "cd6540a6bdfdaff593bbb199af28eb50b6afa0cc50d7025cada2fff03cde5886"
order: 140
---

# Browser demo architecture and limits {#browser-demo-architecture-and-limits}

<span id="goal-and-prerequisites"></span>

Try the connection and event controls here. The guide uses local examples from the published catalog. It loads neither the app nor the API.

<GuideWalkthrough ids="webConnection webEvents" />

## Components and Markdown {#components-and-markdown}

Paste this into Markdown. The guide inherits the page language. Use the IDs in `api/v1/site-api.json`.

```vue
<GuideWalkthrough ids="webConnection webEvents" />
```

To test the actual Vue panel with fictional data, embed a `DemoFrame`. Match the locale, scenario and panel. Use `TourFrame` for a guided route through the workspace.

```vue
<DemoFrame scenario="connection" locale="en" panel="connection" title="Try the LIVE connection panel" />
```

## Build and inspect {#build-and-inspect}

Edit tours in `remakelive-studio` under `src/web/features/guided-help/tours/`. Build the demo and export the catalog.

```sh
bun ci
bun scripts/task.ts demo build
bun scripts/build/generate-site-artifacts.ts
```

In `remakelive-studio-site`, refresh the snapshot in `docs/contracts/` and check all six languages.

```sh
bun ci
bun run docs:check
bun run site:build
```

## Preserve the application boundary {#preserve-the-application-boundary}

Keep one instance per frame. Check the origin, sending window and instance before accepting a playback command. Never forward arbitrary RPC calls.

<span id="expected-result-and-status"></span>

## Recovery and verification {#recovery-and-verification}

Reset one frame. The other should keep its progress. Stop if the simulation sends real events or contacts a live service. [Testing](testing.md)
