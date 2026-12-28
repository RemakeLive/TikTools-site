---
title: "Panels and dialogs"
docId: "developer.components.panels"
translationKey: "developer.components.panels"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6d16ca19d817adfed70e68c5a354940a1d4c9ece7f63ac7c658d2acc0f9a29d8"
translationRevision: "6d16ca19d817adfed70e68c5a354940a1d4c9ece7f63ac7c658d2acc0f9a29d8"
---

# Panels and dialogs {#panels-and-dialogs}

<span id="purpose"></span>

Use a panel for related content and a dialog for an explicit task. Dialogs own focus containment and native Escape behavior.

## Try the example {#example}

Open the dialog from the panel. Press <kbd>Tab</kbd> to check that focus stays inside until you close it.

<DemoFrame scenario="settings" locale="en" route="/components/panels" title="Panels and dialogs example" />

## Accessibility and recovery {#accessibility}

Repeat with the keyboard and a narrow window. If the preview stalls, reset its demo. [All components](index.md)

## Operational details {#keyboard-contract}

Review [keyboard, dialog exceptions and tooltip naming](../i18n-accessibility.md#operational-details) for this family. Check focus entry/return in the complete composed flow, including nonclosable dialogs and unmounted draft editors.

## Executable source {#source}

<<< @/../examples/panels.vue

## API {#api}

<!--@include: @/../.generated/components/panels.en.md-->
