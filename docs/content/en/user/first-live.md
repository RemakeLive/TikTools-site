---
title: "First LIVE connection"
docId: "user.start.first-live"
translationKey: "user.start.first-live"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "65a2b36cd6d19fe68f4391e3b4fc9d6a51ab78bce04033c9ca953864df7dfae1"
translationRevision: "65a2b36cd6d19fe68f4391e3b4fc9d6a51ab78bce04033c9ca953864df7dfae1"
order: 30
---

# First LIVE connection {#first-live-connection}

## Try it here {#goal-and-prerequisites}

The two panels use independent fictional sessions. For a real public TikTok LIVE, use your account. [connect from the web app](web-app.md#connect)

## Connect {#connect}

**Connections** → `demo_creator` → **Connect** → **Live**

<DemoFrame scenario="connection" locale="en" panel="connection" title="Try the LIVE connection panel" />

## Check the result {#expected-result}

**Live feed** → Select a comment → Check the viewer and time

<DemoFrame scenario="feed" locale="en" panel="feed" title="Inspect fictional LIVE events" />

## Monitoring and reconnecting {#monitoring-and-reconnecting}

| Where | What to do |
| --- | --- |
| **Monitor and auto-connect** | **Waiting for LIVE** → **Checking creator** |
| **Reconnect** | Same creator |
| **Disconnect** | Change creator |

## If it fails {#recovery}

For an offline creator, confirm the room is live before retrying. For authentication or rate-limit errors, inspect **Diagnostics** and follow the reported retry condition; repeated clicks do not repair an expired upstream session.

<DocCallout title="Keep session cookies private" tone="warning">

Only enter a session cookie in the masked desktop field if the room requires it. Never share it.

</DocCallout>

[Manage LIVE connections](live/connections.md) · [Read and inspect the LIVE feed](live/feed.md)
