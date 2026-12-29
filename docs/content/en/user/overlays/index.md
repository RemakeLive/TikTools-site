---
title: "Prepare overlays"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "en"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f6a9fdb0abf13cbb44fa70eeff55a80f7de5f4961caf94e36478b0018edbdd97"
translationRevision: "f6a9fdb0abf13cbb44fa70eeff55a80f7de5f4961caf94e36478b0018edbdd97"
order: 10
---

# Prepare overlays {#prepare-overlays-for-obs}

## Try alerts in the demo {#demo-alerts}

[First LIVE connection](../first-live.md) → **Connect** → **Stage Alerts** → **Install**

<DocSteps>

1. Enter a made-up name and select **Connect**. Under **Try alerts**, review and install **Stage Alerts**. Pick a gift, follow, chat message or ranking win. Edit the message and duration, then select **Play** to create a project and see the same 3D card in Stage Engine and the floating preview.
2. Choose a scene and select **Test** to play it once. Turn on **Listen** to react to simulated events. Each project starts with listening off and has its own ID, such as `main` or `overlay-2`.

</DocSteps>

<details>
<summary>More options</summary>

When the demo is in view, the virtual cursor can connect, install the local package and play a sample alert. Interacting pauses the guide briefly. Select Pause to keep it stopped. With reduced motion, select ▶ to start.

In the standalone demo, select **Copy local URL** and open it in two tabs of the same browser profile. Keep the demo open. Both tabs receive the next test of the selected scene. Opening the second leaves the first player running. To isolate one project in the demo preview, enter its document ID.

To try one Vue layer, choose **Copy component**. In **Automations → Quick template**, paste a component you trust and select **Run once**. This preview runs only on request.

</details>

## Move an alert to desktop {#stage-transfer}

[Back up and restore local work](../preferences/backups.md) → **Plugins** → **Stage Alerts**

In [Stage Alerts on the web](../web-app.md#stage), select a 3D card and click the **Desktop JSON** download icon beside **New**. This exports the current draft for the desktop plugin. Stage Studio uses a separate file format.

<DocSteps>

1. Download [tiktools.stage-alerts-0.7.2.plugin](https://github.com/RemakeLive/remakelive-studio-plugins/releases/download/stage-alerts-v0.7.2/tiktools.stage-alerts-0.7.2.plugin) from [Stage Alerts 0.7.2](https://github.com/RemakeLive/remakelive-studio-plugins/releases/tag/stage-alerts-v0.7.2). The desktop plugin is unsigned. Check the publisher and compare the file’s SHA-256 with [SHA256SUMS.txt](https://github.com/RemakeLive/remakelive-studio-plugins/releases/download/stage-alerts-v0.7.2/SHA256SUMS.txt) before installing it under **Plugins**. The `.tgz` is for browser builds.
2. Enable **Stage Alerts**. Open the matching project or choose **New project** and set **Target document** to the exact ID in the file. Choose **Move this document → Open JSON**, check **Play preview** and select **Save document**.
3. In **Automations**, choose a gift, follow, chat or ranking winner template. Enter the same ID, set the message and duration in the action and enable both the event and the action. New templates use the viewer’s nickname when available. Keep the saved project open in the plugin tab to receive matching alerts.

</DocSteps>

## Browser source {#goal-and-prerequisites}

In TikTok LIVE Studio, add a **Link** source. Other apps may call it **Browser** or **Web**. Paste the entire private URL, including the part after `#`. Test off air. The player is transparent between alerts.

For an iframe or WebView, use a trusted host that supports JavaScript modules, fetch, EventSource and transparency. Allow the player to keep its origin. A local URL requires access to the same computer. A public HTTPS page may block local resources.

| To try | Open |
| --- | --- |
| Browser | [RemakeLive Studio in the browser](../web-app.md#stage) → Stage Alerts → Browser source |
| Desktop | Overlay SDK → Browser source |

For a browser source, use the local Overlay SDK. In a project directory with Bun and Node.js 22 or newer, run these commands and leave the terminal open. A simulated gift appears every four seconds.

```sh
bun add https://github.com/RemakeLive/remakelive-studio-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

Use the private URL from the local Overlay SDK as a browser source on the same computer. Keep it secret.

## LIVE {#design-and-preview}

To receive LIVE events, stop the sample with Ctrl+C and connect your channel in RemakeLive Studio desktop. With the CLI on your PATH, run the following command.

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

If the source is blank, check the terminal and test the sample. Each restart creates a new private URL. Replace the old address in every source. Keep a separate backup of custom templates.

The local proxy is read-only. The SDK filters history and duplicate IDs.

[Overlay SDK 0.2.0](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)

To display your own 3D card or caption without Cloud, follow the [local Stage renderer setup](https://github.com/RemakeLive/remakelive-studio/blob/remake/scripts/dev/stage-local.md). Run `scripts/dev/stage-local.ts` from the remakelive-studio checkout with your downloaded overlay. It reads new LIVE events directly, independently of automation rules.

## Cloud {#use-the-cloud-library}

Open [Stage Alerts in the browser](../web-app.md#stage), select the 3D card or caption and copy its private URL into a browser source. Test off air with the web app open.
