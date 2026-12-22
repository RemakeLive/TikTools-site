---
title: "Prepare overlays for OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "en"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f5761b4efc7a25cf09a376e18e68b273c05e0f50daf8e15c2ea4ae982682fe61"
translationRevision: "f5761b4efc7a25cf09a376e18e68b273c05e0f50daf8e15c2ea4ae982682fe61"
order: 10
---

# Prepare overlays for OBS {#prepare-overlays-for-obs}

## Goal and prerequisites {#goal-and-prerequisites}

For OBS, install the optional Event Gateway plugin from Plugins and enable it. The desktop app has no built-in widget editor.

## Design and preview {#design-and-preview}

Keep your original document ID and browser source URL. Use the same computer for the gateway and OBS. The default health endpoint is `http://127.0.0.1:17452/health`

The editor in the plugin repository is experimental. An existing source needs its manifest, compiled JavaScript and CSS. A running gateway alone cannot recreate a missing document.

## Back up to the Cloud {#use-the-cloud-library}

Keep a private backup of the working document and its files before reinstalling. The current plugin does not expose Cloud revision management. Importing a copy under a new ID changes the URL.

## Expected result and status {#expected-result-and-status}

Refresh the existing browser source and verify a test event in OBS. Keep credentials out of the URL and screenshots.

## Recovery {#recovery}

If output is blank, check the port and restore the matching files from a trusted backup with the same ID. Without a backup, keep the original files and collect diagnostics.

## Operational details {#operational-details}

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

`/widgets/cloud-overlay/#doc=<id>`
