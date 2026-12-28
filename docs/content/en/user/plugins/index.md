---
title: "Install and manage plugins"
docId: "user.plugins.index"
translationKey: "user.plugins.index"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "41c4fc9116e2cb89faad394c5ec1bf43e808e07ee91d10fc09327ff90100e6a7"
translationRevision: "41c4fc9116e2cb89faad394c5ec1bf43e808e07ee91d10fc09327ff90100e6a7"
order: 10
---

# Install and manage plugins {#install-and-manage-plugins}

## Try it here {#goal-and-prerequisites}

| To try | Open |
| --- | --- |
| Browser | [Speech and moderation plugins](../web-app.md#actions) · [install Stage Alerts for OBS](../web-app.md#stage) |
| Desktop | **Plugins** → **Explore** |
| **Automations** | [Automations](../automations/templates.md) |

<TourFrame id="plugin" locale="en" title="Demo: plugins" />

## Review before enabling {#review-before-enabling}

A native plugin can run code on your computer. Check the publisher, runtime, compatibility, signature and requested access before installing.

<DocSteps>

1. **Plugins** → **Explore** → `hotkeys`
2. **Install** → Wait for the package job result.
3. Open the plugin's Settings or Connection pane. Supply its service address and credentials only in the intended fields. Use a declared connection check when offered.
4. Enable the plugin, then check whether its action types or pages appear. Create a narrowly scoped [logging rule](../automations/first-rule.md) before attaching a powerful external action.

</DocSteps>

<TourFrame id="pluginSetup" locale="en" title="Guided tour: Configure a plugin" />

## Choose how plugins update {#choose-how-plugins-update}

**Plugins** → **Preferences**

| Setting | Example |
| --- | --- |
| **Channel** | **Stable** / **Beta** |
| **Automatic updates** | **Notify me** |
| **Check every** | `24 h` (1–168 h) |
| **Allow local package installation** | `.plugin` |
| **Versions** | **Keep this version (pin)** |

<details>
<summary>More options</summary>

**Automatic updates** is one of **Never check**, **Notify me**, **Install fixes automatically** or **Install fixes and features automatically**.

To override the defaults for one plugin installed from a registry, open its details, go to **Versions** and change its own channel and automatic-update setting, or select **Keep this version (pin)** to stop it moving. The same controls exist as `tiktools plugin policy`, `plugin pin` and `plugin unpin`. An update that needs new permissions or a new major version always waits for your review, whatever the setting.

</details>

## Server connections and Cloud webhooks {#server-connections-and-cloud-webhooks}

**Connections** → **Server connections** → **Servers**

Select a server, edit its settings and run its test if available.

<details>
<summary>Webhooks</summary>

[Cloud sign-in](../cloud/account.md) → **Connections** → **Webhooks**

1. Type a connection name of 1 to 120 characters and select **Create webhook**.
2. Copy the delivery address and the signing secret now. The secret is shown once, so use **Copy secret** and store it where the outside service keeps its signing secrets, then select **Done**.
3. Each connection shows whether it is **Active** or **Revoked**. **Events** lists the recent deliveries it received, and **Disconnect** (followed by **Confirm disconnect**) revokes it.

</details>

## Plugins you may find {#plugins-you-may-find}

<details>
<summary>Hotkeys · Minecraft · PEAK · R.E.P.O. · Sonora · Text Intelligence</summary>

| Plugin | What it does | Setup notes |
| --- | --- | --- |
| Hotkeys (`hotkeys`) | Publishes global shortcut and key-sequence events (`hotkey.pressed`) that automations can trigger on, and reports listener health as `hotkey.status`. | Desktop only. It uses a native addon, so review its trust level before enabling. |
| Minecraft Server (`minecraft.server`) | Drives a local Minecraft server through the CommandAPI mod: give items, spawn mobs, apply effects, change weather, send messages and run commands. | Set the **Server URL**; its port changes on every Minecraft start unless you pin it in game. There is no connection probe, so use an action test. |
| PEAK Game (`peak.game`) | Controls PEAK through its local PEAKapi: spawn items, entities and hazards, and clear what the API created. | Start PEAK with BepInEx and PEAKapi once, then use **Connect automatically** on its connection page to import the token. |
| R.E.P.O. Game (`repo.game`) | Controls R.E.P.O. through its local REST API: spawn enemies, items, valuables and upgrades, heal or revive a player, and clear API-spawned enemies. | Start R.E.P.O. with REPOapi once, then use **Connect automatically** on its connection page. |
| Sonora (`sonora`) | Controls a running Sonora music player: search and play, search and queue, play, pause, next and previous track. | Leave the socket path empty to use the default control socket of the player. |
| Text Intelligence (`textintel`) | An evidence processor that analyzes chat comments and viewer names with a local engine before automation filters run. Annotations appear under `event.intel` and raw fields are never changed. | Choose what to analyze in its settings. If analysis fails, the original event passes through unchanged. |

</details>

## Check the result {#expected-result-and-status}

**Automations** → **Actions** → **New action…** → [logging rule](../automations/first-rule.md)

## If it fails {#recovery}

For installation failure, read the job error for compatibility, signature, runtime or download problems. Do not weaken verification just to clear an error. If an update causes trouble, inspect retained versions and use rollback where available. Review dependent automations before disabling or uninstalling a plugin. Keep [backups](../preferences/backups.md) of plugin data and configuration before removing them.

## Command line operations {#command-line-operations}

<details>
<summary>Show commands and options</summary>

[full command reference](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-plugin.en.md-->

<!--@include: @/../.generated/cli-domain-registry.en.md-->

<!--@include: @/../.generated/cli-domain-processor.en.md-->

</details>
