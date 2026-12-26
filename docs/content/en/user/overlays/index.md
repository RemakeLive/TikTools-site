---
title: "Prepare overlays for OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "en"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8c032f3de1871b5f2cc115dd2666057574ea3394d70ea815ab3eb0410e749540"
translationRevision: "8c032f3de1871b5f2cc115dd2666057574ea3394d70ea815ab3eb0410e749540"
order: 10
---

# Prepare overlays for OBS {#prepare-overlays-for-obs}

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

## Cloud {#use-the-cloud-library}

The local proxy is read-only. The SDK filters history and duplicate IDs. A future Cloud provider can implement `OverlaySource` with its own access checks. Cloud delivery is unavailable in this version.

[Overlay SDK 0.1.2](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.1.2/overlay-sdk)
