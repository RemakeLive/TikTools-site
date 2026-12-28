---
title: "Downloads and updates"
docId: "user.start.updates"
translationKey: "user.start.updates"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "653e2e0872da0cff5057702f211c236ab5fb238f7b358b0c0fbd57ecbe2db8ac"
translationRevision: "653e2e0872da0cff5057702f211c236ab5fb238f7b358b0c0fbd57ecbe2db8ac"
order: 40
---

# Downloads and updates {#downloads-and-updates}

## Before you start {#goal-and-prerequisites}

**Settings** → **General** → **Application updates**

[Back up and restore local work](preferences/backups.md)

## Select a channel {#select-a-channel}

The [release list](https://github.com/RemakeLive/remakelive-studio/releases) identifies stable versions and prereleases. A candidate such as `-rc` is intended for verification. The application updater distinguishes stable and beta feeds; it authenticates signed metadata before offering a version. An unsigned JSON file or a changed installer is not an accepted update.

**Migrating from TikTools?** The old updater checks the TikTools feed. When a package named `RemakeLive-Studio-…` appears in the release list, back up your profile and install that version manually once. Check the version and profile after restarting.

## Check and install {#check-and-install}

<DocSteps>

1. **Check for updates**
2. Read the release notes and choose the package for your platform.
3. For a manual update, close RemakeLive Studio, replace or install the complete verified package, and reopen it. Keep the data directory separate from the application files.

</DocSteps>

## Check the result {#expected-result}

The restarted app reports the chosen version and can read the expected local profile. Portable ZIP/TAR packages require manual replacement. Unknown or extracted layouts may also require a manual path even when an AppImage installer exists.

## Recovery and limitations {#recovery-and-limitations}

A failed signature check is a failed update; download a fresh official copy and verify the release checksums. Do not bypass verification. Automatic AppImage replacement and NSIS handoff have separate build gates and are experimental. There is no general automatic rollback. Returning to an older binary does not undo a migrated SQLite schema.

Report the installed version, package format and updater error from Diagnostics. Do not attach signing keys, invitation tokens or account data. The [installation guide](installation.md) describes the supported package layouts.

## Details and limits {#operational-details}

<details>
<summary>How it works</summary>

Run the available check. Builds without the configured public key/feed capability show that checks are unavailable.

When the build offers a download/manual handoff, follow that path. The release workflow enables authenticated checks only when the repository public-key variable is configured; automatic installation has additional gates.

Updater capability is fixed when the app is built. Checks require a configured feed and public key. Automatic AppImage replacement additionally requires the common install gate and a detected supported installation; NSIS requires that same common gate AND the NSIS-specific gate. Setting environment variables after installation does not enable those compiled gates. Portable/extracted/unknown layouts use manual replacement. Verify version, restart and profile after an actual installation; download, checksum or installer launch alone cannot establish completion.

</details>
