---
title: "Diagnose a failed operation"
docId: "user.preferences.troubleshooting"
translationKey: "user.preferences.troubleshooting"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "219f29f73093c6fc891e78e2d0ba6397b9e870f54249cca12a6172492239c359"
translationRevision: "219f29f73093c6fc891e78e2d0ba6397b9e870f54249cca12a6172492239c359"
order: 30
---

# Diagnose a failed operation {#diagnose-a-failed-operation}

## Try it here {#goal-and-prerequisites}

**Diagnostics**

<TourFrame id="diagnostics" locale="en" title="Demo: diagnostics" />

[backup](backups.md)

## Inspect the nearest evidence {#inspect-the-nearest-evidence}

<DocSteps>

1. **View logs**
2. Filter by source, level or text.
3. Select the relevant entry and retain its time, code, request/entity identifiers and short description. Expand details when available.
4. Copy the filtered diagnostics or export the text report. If clipboard/export fails, use the displayed fallback text. Review it before sharing; remove private tokens, cookies, invitation links and personal content.
5. Include a short reproduction: page, selected creator/profile/plugin, action taken, expected result and actual result. Explain whether it happened before or after an update.

</DocSteps>

## Isolate common failures {#isolate-common-failures}

| Where | What to do |
| --- | --- |
| **Live feed** | **All** → **Resume auto-scroll** → [connection](../live/connections.md) |
| **Automations** | Active profile → **Events** → **Actions** → **Recent runs** |
| **Plugins** | [Install and manage plugins](../plugins/index.md) |
| **Application updates** | [manual update guidance](../updates.md) |

## Check the result {#expected-result-and-status}

Windows · WebView2 / Linux · WebKitGTK → [requirements](../requirements.md)

## If it fails {#recovery}

Retry after correcting the specific cause. For revision conflicts, reload and review the current saved state. For an unconfirmed remote command, inspect its journal/status before sending another: a timeout can follow a successful effect. If startup fails, report the package/version and startup log rather than deleting the data directory.

## Log files {#operational-details}

If no window opens, inspect native `tiktools.log` in `%LOCALAPPDATA%/TikTools/logs` on Windows or `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs` on Linux. `TIKTOOLS_HOME` changes the root and `TIKTOOLS_LOG_DIR` overrides the log directory. If logging itself failed, the file may not exist; retain a terminal/startup error when available. Native logs are not guaranteed to have UI redaction: review all exports before sharing.

<details>
<summary>Retention and export</summary>

Diagnostics is an in-memory UI log, limited to 2,000 entries or 2 MiB. Repeated entries within five seconds are grouped. The view initially shows 100; export includes all matching filtered entries, whereas **Clear** deletes the whole log. Copy/export evidence before closing, restarting, clearing, or switching/signing out of a known Cloud account: those account changes clear this UI history.

</details>

## Command line operations {#command-line-operations}

<details>
<summary>Show commands and options</summary>

[full command reference](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-system.en.md-->

</details>
