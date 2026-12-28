---
title: "Prepare collaboration and team access"
docId: "user.cloud.collaboration"
translationKey: "user.cloud.collaboration"
locale: "en"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ff02ded7f2fab2315c93879c451c38ce7f031b273497698028283fb8a2adcc18"
translationRevision: "ff02ded7f2fab2315c93879c451c38ce7f031b273497698028283fb8a2adcc18"
order: 30
---

# Prepare collaboration and team access {#prepare-collaboration-and-team-access}

## Before you start {#goal-and-prerequisites}

[Cloud sign-in](account.md) → **Plugins** → `tiktools.remote-control`

Use two test accounts and a compatible relay. Start with `observer`.

## Configure remote access {#configure-remote-access}

<DocSteps>

1. Install and enable `tiktools.remote-control`, then open its **Remote control** page.
2. Create a team and enroll **this PC** as its host with a recognizable device label; start the relay link and wait for its status to reach `ready`.
3. Create an invitation and deliver its one-time token through a trusted channel. An invitation is not an approved active session.

</DocSteps>

## Prepare a controller device {#prepare-a-controller-device}

<DocSteps>

1. On the controlling device, sign in with its own account, enroll it as a controller and redeem the invitation token. A pending request then appears for the owner.
2. Review the incoming request and requested role. Approve only the expected operator; the grant stays `pendingHost` until the host link confirms it.

</DocSteps>

## Check the result {#expected-result-and-status}

Try one read-only request. Revoke access and verify that the same request now fails.

## If it fails {#recovery}

For stale grants, revoke access and review it again after the host link refreshes. For unconfirmed commands, inspect the recorded outcome before retrying. Stop the relay link or revoke access when ending a session. Keep invitation tokens and credentials out of public [diagnostic reports](../preferences/troubleshooting.md).

## Details and limits {#operational-details}

[the role and confirmation contract](../../developer/collaboration.md#operational-details) · [transports](../../developer/transports.md)

<details>
<summary>How it works</summary>

Delegated definition editing, adopting a definition as owner and approving delegated execution are distinct decisions. Read the saved source, referenced actions and permissions in the specific review. A definition preview alone does not authorize an effect.

Every remote command crosses the host's capability gate (`remote.command.dispatch`, `remote.pair.list`, `remote.grant.list`, `remote.grant.revoke`, `remote.controller.ticket`); the plugin never receives a Control API or a full bearer token. An active transport or team membership alone grants no native access. Observer is read-oriented; moderator adds selected operational controls, automationEditor adds selected editing, and custom requires an explicit reviewed policy. None grants unrestricted scripts or external effects. See [the role and confirmation contract](../../developer/collaboration.md#operational-details) and [transports](../../developer/transports.md) for the current boundary.

</details>
