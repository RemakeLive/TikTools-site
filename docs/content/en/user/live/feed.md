---
title: "Read and inspect the LIVE feed"
docId: "user.live.feed"
translationKey: "user.live.feed"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e6baa6972a22c3d56e9b7e7da61c40d192208e571ca9e7f5d95a329eb854abea"
translationRevision: "e6baa6972a22c3d56e9b7e7da61c40d192208e571ca9e7f5d95a329eb854abea"
order: 20
---

# Read and inspect the LIVE feed {#read-and-inspect-the-live-feed}

## Try it here {#goal-and-prerequisites}

[LIVE connection](connections.md) → **Live feed** → **Chat** → `Luna`

<DemoFrame scenario="feed" locale="en" title="Demo: feed" />

## Inspect activity {#inspect-activity}

<DocSteps>

1. **Pause auto-scroll** → Scrolling stops. Events and rules continue.
2. Select an event to open its inspector.
3. Select a viewer's name or avatar to inspect their tracked profile.
4. **All** → **Resume auto-scroll**

</DocSteps>

## Check the result {#expected-result-and-status}

Check the event type and viewer. A missing role badge means the role may be unknown.

[Analytics](../points/statistics.md)

## If it fails {#recovery}

If the feed is empty, remove filters, resume scrolling and check connection status. A quiet room may be healthy. Reconnecting to the same creator retains context; switching creator changes it. **Clear** empties the working feed and does not reset points or analytics. Investigate loss indicators through [diagnostics](../preferences/troubleshooting.md), without assuming all missing display rows are missing upstream events.

## Details and limits {#operational-details}

<details>
<summary>Roles and history</summary>

Chat, emote-chat and gift rows can show **MOD** or **SUB** badges when TikTok reports that author as a moderator or subscriber of the current creator. A row without a badge does not prove the opposite state because the platform can omit an unknown value. Automation filters can inspect `event.user.isModerator` and `event.user.isSubscriber`; a `null` or missing value means unknown, not false.

This version retains up to 300 displayed events and stages up to 900 while presentation waits. Retention evicts the oldest non-gift row first; gifts are evicted only when no other types remain. An older gift can therefore outlast a newer chat. Pausing scrolling does not stop ingestion or guarantee retention. Filters cannot restore evicted rows; a loss warning is evidence of an incomplete view, not permission to replay points or actions.

</details>
