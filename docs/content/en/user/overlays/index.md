---
title: "Prepare overlays for OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "en"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "2276f8e998732087c5d86455f7c9930f5e14c02cb2ea78cc8fe11d9b5e0c4eef"
translationRevision: "2276f8e998732087c5d86455f7c9930f5e14c02cb2ea78cc8fe11d9b5e0c4eef"
order: 10
---

# Prepare overlays for OBS {#prepare-overlays-for-obs}

## Try alerts in the demo {#demo-alerts}

When the demo is in view, the virtual cursor can connect, install the local package and play a sample alert. Interacting pauses the guide briefly. Select Pause to keep it stopped. With reduced motion, select ▶ to start.

Enter a made-up name and select **Connect**. Under **Try alerts**, review and install **Stage Alerts**. Pick a gift, follow, chat message or ranking win. Edit the message and duration, then select **Play** to create a project and see the same 3D card in Stage Engine and the floating preview.

Choose a scene and select **Test** to play it once. Turn on **Listen** to react to simulated events. Each project starts with listening off and has its own ID, such as `main` or `overlay-2`.

In the standalone demo, select **Copy local URL** and open it in two tabs of the same browser profile. Keep the demo open. Both tabs receive the next test of the selected scene. Opening the second leaves the first player running. To isolate one project in the demo preview, enter its document ID.

To try one Vue layer, choose **Copy component**. In **Automations → Quick template**, paste a component you trust and select **Run once**. This preview runs only on request.

## Move an alert to desktop {#stage-transfer}

Back up your profile and projects first. TikTools `4.8.0-alpha.6` uses manual installation with automatic updates off. Stage Engine projects and desktop plugin settings use different JSON formats. Recreate the alert on desktop using the same document ID.

Download [tiktools.stage-alerts-0.7.2.plugin](https://github.com/RemakeLive/plugins-example-tiktools/releases/download/stage-alerts-v0.7.2/tiktools.stage-alerts-0.7.2.plugin) from [Stage Alerts 0.7.2](https://github.com/RemakeLive/plugins-example-tiktools/releases/tag/stage-alerts-v0.7.2). The desktop plugin is unsigned. Check the publisher and compare the file’s SHA-256 with [SHA256SUMS.txt](https://github.com/RemakeLive/plugins-example-tiktools/releases/download/stage-alerts-v0.7.2/SHA256SUMS.txt) before installing it under **Plugins**. The `.tgz` is for browser builds.

Enable **Stage Alerts**, open its tab and choose **New project**. Set **Target document** to `main` or your own ID, try **Play preview** and select **Save document**. Saving under a different ID creates a copy.

In **Automations**, choose a gift, follow, chat or ranking winner template. Enter the same ID, set the message and duration in the action and enable both the event and the action. New templates use the viewer’s nickname when available. Keep the saved project open in the plugin tab to receive matching alerts.

## OBS {#goal-and-prerequisites}

For an OBS browser source, use the local Overlay SDK. In a project directory with Bun and Node.js 22 or newer, run these commands and leave the terminal open. A simulated gift appears every four seconds.

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

Use the private URL from the local Overlay SDK as an OBS browser source on the same computer. Keep it secret.

## LIVE {#design-and-preview}

To receive LIVE events, stop the sample with Ctrl+C and connect your channel in TikTools desktop. With the CLI on your PATH, run the following command.

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

If the source is blank, check the terminal and test the sample. Each restart creates a new private URL. Replace the old address in OBS. Keep a separate backup of custom templates.

## Cloud {#use-the-cloud-library}

The local proxy is read-only. The SDK filters history and duplicate IDs. A future Cloud provider can implement `OverlaySource` with its own access checks. Cloud delivery is unavailable in this version.

[Overlay SDK 0.2.0](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
