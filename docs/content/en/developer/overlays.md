---
title: "Widget SDK, gateway and overlay boundaries"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "en"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "67c8c1532f4009f8735fad9308dae59f1af33348a7c5a95f2b795e8276424874"
translationRevision: "67c8c1532f4009f8735fad9308dae59f1af33348a7c5a95f2b795e8276424874"
order: 170
---

# Widget SDK, gateway and overlay boundaries {#widget-sdk-gateway-and-overlay-boundaries}

## Goal and prerequisites {#goal-and-prerequisites}

For OBS, install the optional Event Gateway plugin from Plugins and enable it. The desktop app has no built-in widget editor.

## Add a template {#add-a-template}

The editor in the plugin repository is experimental. An existing source needs its manifest, compiled JavaScript and CSS. A running gateway alone cannot recreate a missing document.

Build and test the widget runtime in the plugin repository. The behavior factory is `src/widgets/runtime/behavior/factory.ts`

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

```sh
bun install --frozen-lockfile
bun run widgets
bun run test
```

## Gateway protocol {#gateway-protocol}

`src/widgets/shared/gateway-client.ts` owns authentication, subscriptions, heartbeat, reconnect and gap reporting. Widgets consume canonical domain envelopes, not TikTok directly. The widget endpoint is `/ws/widgets`; it differs from the full external gateway client surface. Parse envelopes through the shared parser and preserve credential boundaries instead of passing a full gateway token through the main WebView.

## Expected result and status {#expected-result-and-status}

Refresh the existing browser source and verify a test event in OBS. Keep credentials out of the URL and screenshots.

## Recovery {#recovery}

If output is blank, check the port and restore the matching files from a trusted backup with the same ID. Without a backup, keep the original files and collect diagnostics.

## Operational details {#operational-details}

Run the real gateway suite in the plugin repository with Rust and Chromium installed. Verify the URL in OBS with live events separately.

```sh
bun x --no-install playwright test --config src/widgets/playwright.gateway.config.ts
```
