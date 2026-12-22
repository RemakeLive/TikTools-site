---
title: "Prepare overlays for OBS"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "en"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "c0365c559df967699e4220ca7afe9235e9c5db7ba082f7d3f5e2b52a6f97cd57"
translationRevision: "c0365c559df967699e4220ca7afe9235e9c5db7ba082f7d3f5e2b52a6f97cd57"
order: 10
---

# Prepare overlays for OBS {#prepare-overlays-for-obs}

## Goal and prerequisites {#goal-and-prerequisites}

Applies to desktop builds including [#490](https://github.com/RemakeLive/TikTools-app/pull/490). Earlier releases may still include the editor. For OBS, install the optional Event Gateway plugin from Plugins and enable it. The desktop app has no built-in widget editor.

## Design and preview {#design-and-preview}

For a new source, first obtain a published document ID from a compatible publisher. The packaged gateway cannot create one. With that ID, add a Browser Source in OBS and use the URL below, replacing `<id>` and adjusting the port. Without a publication, see the [plugin requirements](https://github.com/RemakeLive/plugins-example-tiktools/tree/main/plugins/event-gateway#document-compatibility).

`http://127.0.0.1:17452/widgets/cloud-overlay/#doc=<id>`

Keep your original document ID and browser source URL. Use the same computer for the gateway and OBS. The default health endpoint is `http://127.0.0.1:17452/health`

The editor in the plugin repository is experimental. An existing source needs its manifest, compiled JavaScript and CSS. A running gateway alone cannot recreate a missing document.

## Back up to the Cloud {#use-the-cloud-library}

Keep a private backup of the working document and its files before reinstalling. The current plugin does not expose Cloud revision management. Importing a copy under a new ID changes the URL.

## Expected result and status {#expected-result-and-status}

Keep legacy URLs with tokens private. For the current same-origin gateway, retain the document ID and remove the token from the fragment. Refresh the existing browser source and verify a test event in OBS. Keep credentials out of the URL and screenshots.

## Recovery {#recovery}

Before switching from a legacy bundle, stage the complete set of manifests, JavaScript and CSS outside the active directory. Creating the private documents directory switches every ID at once. Missing files return 404 even if the old bundle contains them.

If output is blank, check the port and restore the matching files from a trusted backup with the same ID. Without a backup, keep the original files and collect diagnostics.

## Operational details {#operational-details}

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)
