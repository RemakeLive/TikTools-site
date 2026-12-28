---
title: "Manage LIVE connections"
docId: "user.live.connections"
translationKey: "user.live.connections"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e495a824f08528bfdc4b59f62d911562afa82a7cc365f69b184d7ac4e44c3437"
translationRevision: "e495a824f08528bfdc4b59f62d911562afa82a7cc365f69b184d7ac4e44c3437"
order: 10
---

# Manage LIVE connections {#manage-live-connections}

## Try it here {#goal-and-prerequisites}

**Connections** → `demo_creator` → **Connect**

<DemoFrame scenario="connection" locale="en" panel="connection" title="Try the LIVE connection panel" />

[desktop installation](../installation.md) · [requirements](../requirements.md)

## LIVE providers {#providers}

**Connections** → **Add platform** → Choose a provider if several are enabled.

## Connect by handle {#connect-deliberately}

<TourFrame id="connection" locale="en" title="Guided tour: Connect a creator" />

<DocSteps>

1. **Connections** → Creator handle
2. Start without a cookie. Leave monitoring off for one attempt.
3. **Connect** → **Live** → [Live feed](feed.md)

</DocSteps>

Only enter a session cookie in the masked desktop field if the room requires it. Never share it.

## Check the result {#expected-result-and-status}

<TourFrame id="feed" locale="en" title="Guided tour: Live feed" />

<TourFrame id="feedInspector" locale="en" title="Guided tour: Feed inspector" />

<details>
<summary>More options</summary>

After a successful direct connection, enable monitoring to wait for a creator to go live. Waiting and checking are distinct from being connected. Stop monitoring before editing a locked handle. Selecting a recent creator starts a connection; it is more than filling the input.

The explorer offers discovered rooms, but results can become stale. Refresh before assuming a room is still available. Plugin server connections in the lower panel configure their own services; a connected plugin does not establish TikTok or Cloud authentication.

Direct connections, monitoring and plugin connection controls are available. Reconnecting to the same creator preserves the current feed context; changing creator starts another context. Actual TikTok access depends on the upstream room and session, and is not guaranteed by a successful local test.

</details>

## If it fails {#recovery}

<TourFrame id="connectionRecovery" locale="en" title="Guided tour: Connection recovery" />

For offline rooms, verify that the creator is live. For session or rate-limit errors, follow the reported retry condition. Repeated reconnect clicks do not refresh authentication. Use [troubleshooting](../preferences/troubleshooting.md) to collect the failing component and time without exposing credentials.

## Command line operations {#command-line-operations}

<details>
<summary>Show commands and options</summary>

[full command reference](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-live.en.md-->

</details>
