---
title: "Menus"
docId: "developer.components.menus"
translationKey: "developer.components.menus"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "d63613d38a102b6f2d1680a575b2ed36617931b212a5c1a9c2ae2c001b0ccab5"
translationRevision: "d63613d38a102b6f2d1680a575b2ed36617931b212a5c1a9c2ae2c001b0ccab5"
---

# Menus {#menus}

<span id="purpose"></span>

Group secondary commands in an anchored menu. Keep the trigger available and restore focus after closing.

## Try the example {#example}

Choose the save command and look for `save` in the output. Reopen the menu and press <kbd>Esc</kbd>.

<DemoFrame scenario="settings" locale="en" route="/components/menus" title="Menus example" />

## Accessibility and recovery {#accessibility}

Repeat with the keyboard and a narrow window. If the preview stalls, reset its demo. [All components](index.md)

## Operational details {#keyboard-contract}

Review [keyboard, dialog exceptions and tooltip naming](../i18n-accessibility.md#operational-details) for this family. Check focus entry/return in the complete composed flow, including nonclosable dialogs and unmounted draft editors.

## Executable source {#source}

<<< @/../examples/menus.vue

## API {#api}

<!--@include: @/../.generated/components/menus.en.md-->
