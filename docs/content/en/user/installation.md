---
title: "Install Windows or Linux"
docId: "user.start.installation"
translationKey: "user.start.installation"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "bfde662fa0d1a5901c516c3b916668fcd5d712be0b327b39f11736fa350a1b30"
translationRevision: "bfde662fa0d1a5901c516c3b916668fcd5d712be0b327b39f11736fa350a1b30"
order: 20
---

# Install Windows or Linux {#install-windows-or-linux}

## Before you start {#goal-and-prerequisites}

[GitHub releases](https://github.com/RemakeLive/remakelive-studio/releases)

<DocRequirements title="Before you start">

- Check the [system requirements](requirements.md) and choose a compatible package for your computer.
- Close any running RemakeLive Studio instance before replacing the application.
- Read the release notes and keep the release's `SHA256SUMS.txt` available to verify your download.
- Before trying another version, back up the data directory with the app stopped.

</DocRequirements>

## Choose a package {#choose-a-package}

<DocTabs label="Choose your system">

<template #windows>

| Package | Use |
| --- | --- |
| `installer.exe` | Windows x86_64 · WebView2 |
| `ZIP` | Portable folder |

[Follow the Windows instructions](#windows)

</template>

<template #linux>

| Package | Use |
| --- | --- |
| `installer.AppImage` | Linux x86_64 · `chmod +x` |
| `installer.deb` | Debian / Ubuntu |
| `TAR.GZ` | Portable folder |

[Follow the Linux instructions](#linux)

</template>

</DocTabs>

## Windows {#windows}

<DocSteps>

1. Download the x86_64 installer and verify its checksum.
2. Run the installer under the user account that will run RemakeLive Studio. Install WebView2 if requested.
3. Launch RemakeLive Studio. Open **Settings → General** to select the interface language.
4. For a portable ZIP, extract the whole directory. Keep `web/` and other packaged resources beside the executable; do not run only a copied EXE.

</DocSteps>

## Linux {#linux}

<DocSteps>

1. Download the matching AppImage, DEB or portable archive and verify its checksum.
2. For AppImage, allow execution in the file manager or run `chmod +x` on the downloaded file, then open it.
3. For DEB, install through your system package manager so its runtime dependencies are resolved.
4. For TAR.GZ, extract the full directory and launch its desktop executable with the packaged resources intact.

</DocSteps>

## Check the result {#expected-result}

RemakeLive Studio opens in an offline state. Data is stored separately from the installation, normally under `%LOCALAPPDATA%/TikTools` on Windows or `~/.local/share/TikTools` on Linux.

## If it fails {#recovery}

If the package fails before a window appears, check diagnostics and missing library errors before modifying account or migration settings. Back up the data directory with the app stopped before trying another version. Reinstalling an older executable does not reverse database migrations. Continue with [your first LIVE](first-live.md) or [updates](updates.md).

## Details and limits {#operational-details}

If the window never opens, use native `tiktools.log`: Windows `%LOCALAPPDATA%/TikTools/logs`, Linux `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs`, unless `TIKTOOLS_HOME` or `TIKTOOLS_LOG_DIR` changes the location. Logging initialization can fail before a file exists. Retain any terminal error and follow [diagnostic retention and privacy](preferences/troubleshooting.md#operational-details) before sharing.
