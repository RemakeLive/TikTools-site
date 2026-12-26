---
title: "TikTools Overlay SDK"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "en"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6fa9e11825f0f8a1c57dddbad9191da5f5859a11ef40904cadf11369d17458f8"
translationRevision: "6fa9e11825f0f8a1c57dddbad9191da5f5859a11ef40904cadf11369d17458f8"
order: 170
---

# TikTools Overlay SDK {#overlay-sdk}

## OBS {#goal-and-prerequisites}

With Bun and Node.js 22 or newer, run these commands in a project directory. Keep the terminal open. A simulated gift appears every four seconds.

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.1.2/tiktools-overlay-sdk-0.1.2.tgz
bun x --no-install tiktools-overlay --demo
```

Use the private URL from the local Overlay SDK as an OBS browser source on the same computer. Keep it secret.

## LIVE {#design-and-preview}

For LIVE events, stop the sample with Ctrl+C. Start TikTools with a connected account and run this command with the CLI on your PATH.

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

If the source is blank, check the terminal and test the sample. Each restart creates a new private URL. Replace the old address in OBS. Keep a separate backup of custom templates.

## WebView {#webview}

A trusted WebView can dispatch a `tiktools:overlay` CustomEvent containing a `live.event` envelope in `detail`. Forward the display fields to Stage Engine and unsubscribe when the view closes.

```ts
import { connectOverlay, webViewSource } from '@tiktools/overlay-sdk'

const stop = connectOverlay(webViewSource(window), (signal) => {
  player.signal(signal.name, signal.data, signal.id)
})
window.addEventListener('pagehide', stop, { once: true })
```

## Cloud {#use-the-cloud-library}

The local proxy is read-only. The SDK filters history and duplicate IDs. A future Cloud provider can implement `OverlaySource` with its own access checks. Cloud delivery is unavailable in this version.

[Overlay SDK 0.1.2](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.1.2/overlay-sdk)
