---
title: "TikTools in the browser"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "19651538bc94e870c52527fa2823087f42686dc3a7baedfb1de1f1a243ad62eb"
translationRevision: "19651538bc94e870c52527fa2823087f42686dc3a7baedfb1de1f1a243ad62eb"
order: 5
---

# TikTools in the browser {#web-app}

Keep the tab open. `!hello` logs a greeting in TikTools only. [prepare the rule](#profile)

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

Link each action separately. Keep random selection off.

| Setting | Example |
| --- | --- |
| **Speak aloud** | Greeting template · Local voice · 240 characters · queue of 3 |
| **Award bonus points** | +10 · 30 s per viewer |
| **Moderate chat** | **Someone comments** → `!quiet` → 0 s |

Create a separate rule. Try `!hello !quiet`. **Hide message** skips the feed, points and actions. **Mute speech** skips speech only. The message stays on TikTok.

## Test Stage Alerts in OBS {#stage}

<GuideWalkthrough ids="webPlugins webStageAlerts" />

<DocSteps>

1. In **Plugins**, search under **Web plugins** for **Stage Alerts** and choose **Install** or **Open**. Select the first project, `stage-alerts`, or create a separate overlay for testing.
2. **Gift** → `Thanks {name} for {gift}!` → **Save overlay**
3. **OBS output** → **Test** → Test off air. All connected sources receive it.
4. Select **Copy overlay URL** and paste it into an OBS browser source. Test again with that scene visible. Keep the URL private. If it leaks, use **Rotate token** and update the source, or **Revoke token** to stop access.

</DocSteps>

<details>
<summary>Listen or filter by rule</summary>

With a LIVE connected, turn on **Send new events to the overlay** for the selected event. Editing the message or changing the event turns listening off. For filtered alerts, leave that switch off and link a **Show alert** action to `Greeting`. Target `main` for the first project or enter the other project’s ID. Use the double-brace greeting template in the action.

</details>

## Troubleshooting {#troubleshooting}

<GuideWalkthrough ids="webAccount webSettings" />

- **No channel.** Confirm the handle and that the creator is live. Disconnect an existing stream on the account. If you hit a connection limit, wait a minute before retrying. Rooms requiring a TikTok session need the [desktop app](installation.md).
- **Missing changes.** Reopen the saved profile on the same account. If another tab changed the cloud copy, keep your draft text before reloading the newer version.
- **Disabled installation.** Native plugins, global hotkeys, local files and outgoing HTTP requests need desktop support. From **Plugins**, clear the search to see desktop options and the download link. The **Automations** shortcut opens the built-in browser actions without a native plugin.
