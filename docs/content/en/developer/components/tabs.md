---
title: "Tabs and toolbars"
docId: "developer.components.tabs"
translationKey: "developer.components.tabs"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "0ba4f7df9a5e1ce6eb584b7ee98c74e465c62950e4fd083ec7c5b0b975792f0f"
translationRevision: "0ba4f7df9a5e1ce6eb584b7ee98c74e465c62950e4fd083ec7c5b0b975792f0f"
---

# Tabs and toolbars {#tabs-and-toolbars}

<span id="purpose"></span>

Switch between related views without losing drafts. Give tab groups accessible labels and keep toolbar commands keyboard reachable.

## Try the example {#example}

Write a different draft in each tab. Return to the first tab and check that your text is still there.

<DemoFrame scenario="settings" locale="en" route="/components/tabs" title="Tabs and toolbars example" />

## Accessibility and recovery {#accessibility}

Repeat with the keyboard and a narrow window. If the preview stalls, reset its demo. [All components](index.md)

## Operational details {#operational-details}

The runnable snippet keeps state in its parent. Table sort is a bound model used by a computed ordering of three rows; changing the header changes row order while selection keeps the stable ID. Tab editors store drafts outside the keyed child, so typing, switching and returning preserves each draft. A tab or dialog does not persist drafts itself. Choose parent state, mounted content or KeepAlive deliberately.

## Operational details {#keyboard-contract}

Review [keyboard, dialog exceptions and tooltip naming](../i18n-accessibility.md#operational-details) for this family. Check focus entry/return in the complete composed flow, including nonclosable dialogs and unmounted draft editors.

## Executable source {#source}

<<< @/../examples/tabs.vue

## API {#api}

<!--@include: @/../.generated/components/tabs.en.md-->
