---
title: "TikTools in the browser"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "50082650b432ff47882fe6fb87fe3cf87b28b1c9370a336a7968c1db27da7577"
translationRevision: "50082650b432ff47882fe6fb87fe3cf87b28b1c9370a336a7968c1db27da7577"
order: 5
---

# TikTools in the browser {#web-app}

<a href="../../app/login.html?locale=en" target="_blank" rel="noopener">Sign in to TikTools</a> · You can still visit the homepage while signed in. Keep the workspace tab open for automations.

[Set up a greeting](#profile) to log `!hello` in TikTools without posting to chat.

## Connect a public LIVE {#connect}

<GuideWalkthrough ids="webConnection feed feedInspector" />

<DocSteps>

1. Open <a href="../../app/?locale=en" target="_blank" rel="noopener">TikTools web</a>. Sign in or use **Create account** with an email address and a password of 8 to 128 characters. The [demo](first-live.md#connect) uses fictional events. Your TikTools account opens your own workspace.
2. **Connections** → Find a public LIVE or enter the creator’s handle → **Connect**
3. **Live feed** → Viewer → Points → **Analytics**. Disconnecting clears session totals and statistics.

</DocSteps>

## Prepare a greeting {#profile}

<GuideWalkthrough ids="webVariables" />

<DocSteps>

1. **Automations** → **New profile…** → `Chat`
2. **Variables** → **Add global** → `greeting` → Text → `Hello` → **Save globals**
3. **Actions → New action…** → **Write to the log** → Name `Welcome` → Paste the template below into **Message** → **Save**

</DocSteps>

```text
{{ globals.greeting }} {{ event.user.nickname }}
```

Enable the action. Globals are shared across profiles. Keep secrets out of them.

## Match a comment {#rule}

<DocSteps>

1. **Events → New event** → `Greeting` → **Someone comments** → `Welcome`
2. **Templates… → Message contains text** → `!hello` → Apply → **Save**
3. **Test event → Edit data and fire** → Paste the JSON below → **Dry run** → `Hello Ana`

</DocSteps>

```json
{
  "type": "live.chat",
  "user": { "uniqueId": "ana", "nickname": "Ana" },
  "data": { "comment": "!hello" }
}
```

A real test can play audio or send alerts. Test events never change points.

Enable → **Confirm change** → **Recent runs**

| Try | Look for |
| --- | --- |
| `!hello` | `Hello Ana` |
| `good morning` | No greeting |

## Try one browser action at a time {#actions}

<GuideWalkthrough ids="webBonus webEvents webSpeak webModerate webPoints webAnalytics" />

In **Plugins**, install **Local TTS** for speech or **Neural Moderation** for chat filters. Return to **Automations** and link one action at a time. Leave random selection off.

| Setting | Example |
| --- | --- |
| **Speak aloud** | Greeting template · Local voice · 240 characters · queue of 3 |
| **Award bonus points** | +10 · 30 s per viewer |
| **Moderate chat** | **Someone comments** → `!quiet` → 0 s |

Create a separate rule. Try `!hello !quiet`. **Hide message** skips the feed, points and actions. **Mute speech** skips speech only. The message stays on TikTok.

<details>
<summary>When to load an ONNX model</summary>

Start with the device voice and the chat filter. For a model, open the plugin in each tab and choose a download or local files. Local TTS uses about 399 MB and Neural Moderation about 411 MB.

The model checks matching comments up to 220 characters long. Low risk passes. Medium and high risk trigger the action. The original filter applies to longer comments and whenever the model is busy or unavailable.

</details>

## Use Stage Alerts or a text overlay in OBS {#stage}

<GuideWalkthrough ids="webPlugins webStageAlerts" />

<DocSteps>

1. In **Plugins**, search under **Web plugins** for **Stage Alerts** and choose **Install** or **Open**. Select the first project, `stage-alerts`, or create a separate overlay for testing.
2. **Gift** → `Thanks {name} for {gift}!` → **Save overlay**
3. **Preview** shows your edits. **OBS output** waits for an alert. Choose **Test** off air. All connected sources receive it.
4. Choose **Create and copy URL** or **Copy overlay URL**. Paste the link into an OBS browser source. Keep it private. If it leaks, **Rotate token** and update OBS, or **Revoke token** to stop access.

</DocSteps>

For a lower third, install **Declarative overlay** from **Plugins**. Choose a gift, follow or chat trigger, enter the text and set **Accent** and **Duration**. Select **Save overlay** before testing. Check **OBS output** and copy this project’s own URL into OBS.

<details>
<summary>Listen or filter by rule</summary>

With a LIVE connected, enable **Send new events to the overlay** to show every matching event. Changing the event or message stops listening.

To show only `!hello`, leave listening off. Link **Show alert** to `Greeting`, select the saved Stage Alerts or Declarative overlay project from the list and use the double-brace greeting template as the action text.

</details>

## Inspect and move saved documents {#documents}

<DocSteps>

1. Open **Settings → Account & Cloud → My documents**. Search by name or ID, filter by type and sort by name or file size. Select a JSON row to inspect the saved revision.
2. Use the download icon for one file. **Download ZIP** includes all downloadable JSON files, even when the list is filtered. Extract the archive before importing.
3. Choose **Import JSON**, select one file and open **Review changes**. Download the current version before replacing it.
4. Confirm the save. Preferences apply immediately. Each imported overlay gets a new ID and needs its own OBS link.

</DocSteps>

Replacing automations replaces every profile, rule, variable and point rate. Imported events start disabled. Review the actions before enabling them. Install plugins separately.

## Troubleshooting {#troubleshooting}

<GuideWalkthrough ids="webAccount webSettings" />

- **No channel.** Confirm the handle and that the creator is live. Disconnect an existing stream on the account. If you hit a connection limit, wait a minute before retrying. Rooms requiring a TikTok session need the [desktop app](installation.md).
- **Missing changes.** Reopen the saved profile on the same account. If another tab changed the cloud copy, keep your draft text before reloading the newer version.
- **Desktop only.** Native plugins, global hotkeys and outgoing HTTP actions require desktop. Clear the search in **Plugins** to find the download link.
