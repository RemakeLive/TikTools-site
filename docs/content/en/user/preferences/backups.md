---
title: "Back up and restore local work"
docId: "user.preferences.backups"
translationKey: "user.preferences.backups"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fdd61ff0ec05b8e7a129025689ca9d1dc95b56a8160b8fcfe2574fa28caa6603"
translationRevision: "fdd61ff0ec05b8e7a129025689ca9d1dc95b56a8160b8fcfe2574fa28caa6603"
order: 20
---

# Back up and restore local work {#back-up-and-restore-local-work}

## Before you start {#goal-and-prerequisites}

Export profiles while the app is open. Close RemakeLive Studio before copying its data folder.

[cloud backups](../cloud/account.md#back-up-to-your-account)

## Export reusable definitions {#export-reusable-definitions}

| Export | File |
| --- | --- |
| **Automations** · Active profile | `.tikprofile.json` |
| [Import templates and manage profiles](../automations/templates.md) | `.tiktemplate.json` |

Inspect the exported file before sharing it. Templates can contain destinations and configuration values. A profile export is not a copy of balances, analytics, runtime variables, media files or account credentials.

## Copy the local data {#copy-the-local-data}

| System | Data directory |
| --- | --- |
| Windows | `%LOCALAPPDATA%\TikTools` |
| Linux | `${XDG_DATA_HOME:-~/.local/share}/TikTools` |

<DocSteps>

1. Stop LIVE activity and any collaboration serving, then exit RemakeLive Studio normally. Wait until the host has stopped writing.
2. Copy the root and any separately overridden data, plugin, plugin-data and plugin-store directories to a dated backup folder. Copy the complete closed database directory, including any SQLite sidecar files present, rather than selecting only one `.db` file.
3. Preserve the referenced audio files separately: audio actions keep paths instead of importing sound bytes. Record the app version and custom directory locations with the backup.
4. Protect the copy because local configuration can contain private values. Cloud authentication lives in the operating system credential store and is not transported by this folder copy.

</DocSteps>

## Restore and verify {#restore-and-verify}

<DocSteps>

1. Keep the current directory as a separate fallback.
2. Restore the copy with RemakeLive Studio closed. Start a compatible build.
3. Active profile → **Points** → **Variables** → [Set up sounds and speech](../plugins/audio.md)

</DocSteps>

## If it fails {#expected-result-status-and-recovery}

Closed-app copies and the named import/export surfaces are available recovery methods, without a universal cross-version restore guarantee. Cloud Changes is not a full backup. If a restored version rejects data, stop and return to the preserved copy; reinstalling an older binary does not undo a database migration. See [updates](../updates.md) and [troubleshooting](troubleshooting.md).

## Default paths {#operational-details}

<details>
<summary>Custom folders</summary>

Individual path overrides take precedence over `TIKTOOLS_HOME`: `TIKTOOLS_DATA_DIR` contains the databases, `TIKTOOLS_PLUGINS_DIR` installed packages, `TIKTOOLS_PLUGIN_DATA_DIR` plugin state, and `TIKTOOLS_PLUGIN_STORE_DIR` package-store state. `TIKTOOLS_LOG_DIR` and `TIKTOOLS_TEMP_DIR` select logs and temporary files. Relative values resolve against the launching working directory. Before backup, inspect `tiktools api call system.info --json` for effective paths and record inherited overrides; copy data/package/state directories with the host stopped, including existing WAL/SHM sidecars. Logs are support evidence, not a replacement for the databases.

`system.info` reports effective home/dataDir; resolve the other directories from the host’s actual launch environment, not an unrelated terminal. Use `system.health` for analytics ready/pending and LIVE ingress counters.

</details>
