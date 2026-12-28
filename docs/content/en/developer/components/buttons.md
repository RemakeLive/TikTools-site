---
title: "Buttons and actions"
docId: "developer.components.buttons"
translationKey: "developer.components.buttons"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "034c07a752d632c374b7c1d5a096ce0d3a0070dd25f5a60f985acf9a3e640afd"
translationRevision: "034c07a752d632c374b7c1d5a096ce0d3a0070dd25f5a60f985acf9a3e640afd"
---

# Buttons and actions {#buttons-and-actions}

<span id="purpose"></span>

Expose an action with a clear accessible name. Use primary for the current task and danger for a reviewed destructive operation.

## Try the example {#example}

Click once, then press <kbd>Enter</kbd>. The counter should read 2. Disable the button and try again.

<DemoFrame scenario="settings" locale="en" route="/components/buttons" title="Buttons and actions example" />

## Accessibility and recovery {#accessibility}

Repeat with the keyboard and a narrow window. If the preview stalls, reset its demo. [All components](index.md)

## Operational details {#keyboard-contract}

Review [keyboard, dialog exceptions and tooltip naming](../i18n-accessibility.md#operational-details) for this family. Check focus entry/return in the complete composed flow, including nonclosable dialogs and unmounted draft editors.

## Executable source {#source}

<<< @/../examples/buttons.vue

## API {#api}

<!--@include: @/../.generated/components/buttons.en.md-->
