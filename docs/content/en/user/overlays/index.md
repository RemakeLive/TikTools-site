---
title: "Prepare overlays for OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "en"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f16e93b3c5b9600b00cb19bdeb7e3ac3efceb78359c71ea06d3b521a43fe0ab5"
translationRevision: "f16e93b3c5b9600b00cb19bdeb7e3ac3efceb78359c71ea06d3b521a43fe0ab5"
order: 10
---

# Prepare overlays for OBS {#prepare-overlays-for-obs}

## Try alerts in the demo {#demo-alerts}

In **Plugins → Explore**, search for **Overlay Preview**, review permissions and install the simulated plugin. The editor opens with gift and follow alerts enabled. Edit the message and select **Save and trigger** to test it. You can also close the editor and select **Play** to see alerts with fictional events. The installation lasts until you reload the demo and does not connect to OBS.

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
