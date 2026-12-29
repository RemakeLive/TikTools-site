---
title: "RemakeLive Studio in the browser"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "2efe8e20d3472c139a883c1587ac782a34cabf68452896f5170874b7be9a070b"
translationRevision: "2efe8e20d3472c139a883c1587ac782a34cabf68452896f5170874b7be9a070b"
order: 5
---

# RemakeLive Studio in the browser {#web-app}

<a href="../../app/login.html?locale=en" target="_blank" rel="noopener">Sign in to RemakeLive Studio</a> · You can still visit the homepage while signed in. Keep the workspace tab open for automations.

To link **Google**, choose the Google account that uses your Studio email. Enter your current Studio password once to confirm. You can then sign in either way and keep the same profiles and documents.

[Set up a greeting](#profile) to log `!hello` in RemakeLive Studio without posting to chat.

## Connect a public LIVE {#connect}

<GuideWalkthrough ids="webConnection feed feedInspector" />

<DocSteps>

1. Open <a href="../../app/?locale=en" target="_blank" rel="noopener">RemakeLive Studio web</a>. Sign in or use **Create account** with an email address and a password of 8 to 128 characters. The [demo](first-live.md#connect) uses fictional events. Your RemakeLive Studio account opens your own workspace.
2. **Connections** → Find a public LIVE or enter the creator’s handle → **Connect**
3. **Live feed** → Viewer → Points → **Analytics**. Disconnecting clears session totals and statistics.

</DocSteps>

### Connect Kick and test a reward {#kick}

In **Connections → Kick**, select **Connect**. If the channel requires permission, choose **Continue with Kick** to link your own channel. You are already signed in to Studio. Guests can only use approved channels.

Turn on **Reconnect on reload** to resume in this tab and retry temporary interruptions. Disconnecting stops the stream. Signing out of Studio leaves the link on your account. The server encrypts the grant and keeps it for up to 30 days after the last save or renewal. To unlink, disconnect and select **Revoke Kick access**. If the grant expires or Kick revokes it, authorize again.

**Kick events connected** means Studio can receive new events even when the broadcast is offline. Try a channel reward such as *Wave*. Check its cost and status in the feed. The cost uses Kick channel points and leaves your Studio loyalty balance unchanged.

For a browser alert, install **Stage Alerts**, save an overlay and create a **Show alert** action with a fixed greeting. In **Automations**, select **Kick reward accepted**, match `event.data.content` to `Wave` and link the action. Enable and save the rule. Only an accepted redemption runs it. Test in a private scene.

A KICKs gift and its message share a single row. A gift action can use <code v-pre>{{event.data.giftAmount}}</code> for the amount and <code v-pre>{{event.data.comment}}</code> for the optional message. Use a fixed message if you want to keep viewer text off air. New, renewed and gifted subscriptions use the subscription trigger.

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
2. **Templates… → Specific command** → `!hello` → Apply → **Save**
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
| `!hello` · `!HELLO Ana` | `Hello Ana` |
| `/hello` · `!helloworld` | No greeting |

[Command templates](automations/recipes.md#match-a-chat-command)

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

Start with the device voice and chat filter. To load a model, open the plugin in each tab and choose **Download** (Local TTS ≈ 380 MiB, Neural Moderation ≈ 392 MiB). Already have the files? Expand **Manual import → Select files**. You can add them in batches. Loading starts when every file is checked.

The model checks matching comments up to 220 characters long. Low risk passes. Medium and high risk trigger the action. The original filter applies to longer comments and whenever the model is busy or unavailable.

</details>

## Use Stage Alerts {#stage}

<GuideWalkthrough ids="webPlugins webStageAlerts" />

<DocSteps>

1. **Plugins → Web plugins → Stage Alerts** → **Install** or **Open**
2. Find a saved project in the selector or open **New** and choose **New 3D card** or **New caption**.
3. **Gift** → `Thanks {name} for {gift}!` → Adjust **Accent** and **Duration**, then check **Preview** → **Save overlay**
4. Expand **Browser source**. Choose **Create and copy URL** or **Copy overlay URL**. Paste the private link into a browser source.
5. While off air, switch to **Overlay output** and choose **Test**. All connected sources receive the alert.

</DocSteps>

If the link leaks, choose **Rotate token** and update each source, or **Revoke token** to stop access.

Existing projects keep their IDs and overlay links, including `stage-alerts` and `overlay-caption`. Each new project has its own link.

Each overlay retains its latest 128 alerts on **Free** or 512 on **Pro** for replay after a reconnect.

[Take a 3D card to desktop with Desktop JSON](overlays/index.md#stage-transfer)

<details>
<summary>Open the current alert in Stage Studio</summary>

Choose **Stage Studio**. Export the full design as JSON or HTML before closing the editor or applying a style.

**Apply style** copies only the accent and duration (2, 5 or 10 seconds) into the draft. Select **Save overlay** to update the overlay relay.

</details>

<details>
<summary>Listen or filter by rule</summary>

With a LIVE connected, enable **Send new events to the overlay** to show every matching event. Changing the event or message stops listening.

For greetings only, leave listening off. Link **Show alert** to `Greeting`, choose the saved project and paste the double-brace greeting template into the action text.

</details>

## Inspect and move saved documents {#documents}

<DocSteps>

1. Open **Settings → Account & Cloud → My documents**. Search by name or ID, filter by type and sort by name or file size. Select a JSON row to inspect the saved revision.
2. Use the download icon for one file. **Download ZIP** includes all downloadable JSON files, even when the list is filtered. Extract the archive before importing.
3. Choose **Import JSON**, select one file and open **Review changes**. Download the current version before replacing it.
4. Confirm the save. Preferences apply immediately. Each imported overlay gets a new ID and needs its own private link.

</DocSteps>

**Import JSON** also accepts Stage Alerts v2 files from desktop without custom images. Each one creates a new 3D project.

Replacing automations replaces every profile, rule, variable and point rate. Imported events start disabled. Review the actions before enabling them. Install plugins separately.

## Export your profile or delete your account {#privacy}

Open **Settings → Account & Cloud → Privacy and data**. **Download profile** saves your ID, email, sign-in methods and plan as JSON. Use **Download ZIP** separately for your documents. Keep both files private.

Choose **Delete account**, check the confirmation box and enter your current password or select your linked Google account. You can still cancel. The final **Delete account** permanently removes the profile, cloud documents, plan and overlay history from the active service. Sessions and overlay links stop working. Your Google account, local copies and separate backups remain.

## Troubleshooting {#troubleshooting}

<GuideWalkthrough ids="webAccount webSettings" />

- **No channel.** Confirm the handle and that the creator is live. Disconnect an existing stream on the account. If you hit a connection limit, wait a minute before retrying. Rooms requiring a TikTok session need the [desktop app](installation.md).
- **Missing changes.** Reopen the saved profile on the same account. If another tab changed the cloud copy, keep your draft text before reloading the newer version.
- **Desktop only.** Native plugins, global hotkeys and outgoing HTTP actions require desktop. Clear the search in **Plugins** to find the download link.
