---
title: "Requirements"
docId: "user.start.requirements"
translationKey: "user.start.requirements"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "792b14c9cabe3349c330b498e48bcdcdfd778c8652a6dfa4c541729d5ba93ab1"
translationRevision: "792b14c9cabe3349c330b498e48bcdcdfd778c8652a6dfa4c541729d5ba93ab1"
order: 10
---

# Requirements {#requirements}

## Before you start {#goal}

Use a graphical session on Windows or Linux. The desktop packages target x86_64.

## What you need {#what-you-need}

| Platform | Runtime |
| --- | --- |
| Windows | Microsoft WebView2 |
| Linux | GTK · WebKitGTK |
| TikTok LIVE | Internet access · active room |

- Storage outside the installation directory for SQLite data, plugins and logs. The app resolves a per-user data directory; moving the executable does not move that data.

<details>
<summary>More options</summary>

A Cloud account is needed for account-based catalog or collaboration operations, not for every local editor. To display a web overlay, choose streaming software with a browser or link source. Audio/TTS integrations may require a separately installed plugin and its own provider or service.

</details>

## Check the environment {#check-the-environment}

<DocSteps>

1. On Windows, install WebView2 if the installer reports it missing. On Linux, resolve missing runtime libraries through your distribution package manager.
2. Continue with [installation](installation.md) and then [your first LIVE](first-live.md).

</DocSteps>

## Check the result {#expected-result}

The application opens and its main navigation is usable while offline.

## If it fails {#recovery}

For a blank window or an early exit, collect startup diagnostics and the exact package version. The AppImage and DEB are different installation formats; neither is an Android executable. See [Termux and headless scope](termux.md) for that environment. Building from source has additional requirements in the developer guide.

## Details and limits {#operational-details}

If the window never opens, use native `tiktools.log`: Windows `%LOCALAPPDATA%/TikTools/logs`, Linux `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs`, unless `TIKTOOLS_HOME` or `TIKTOOLS_LOG_DIR` changes the location. Logging initialization can fail before a file exists. Retain any terminal error and follow [diagnostic retention and privacy](preferences/troubleshooting.md#operational-details) before sharing.
