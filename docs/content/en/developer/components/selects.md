---
title: "ComboBox and SearchSelect"
docId: "developer.components.selects"
translationKey: "developer.components.selects"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8effc4d2fc192cf5eda7c3bda3ff8684472e5b1cf3bd07c2497768f55bfbab9c"
translationRevision: "8effc4d2fc192cf5eda7c3bda3ff8684472e5b1cf3bd07c2497768f55bfbab9c"
---

# ComboBox and SearchSelect {#combobox-and-searchselect}

<span id="purpose"></span>

Choose a stable value from labelled options. SearchSelect searches labels and values; an unknown selected value is displayed as-is.

## Try the example {#example}

Pick the second option. The search field and dropdown share one value. Change either one to check both.

<DemoFrame scenario="settings" locale="en" route="/components/selects" title="ComboBox and SearchSelect example" />

## Accessibility and recovery {#accessibility}

Repeat with the keyboard and a narrow window. If the preview stalls, reset its demo. [All components](index.md)

## Operational details {#operational-details}

Supply the selected option even while loading so its label can render; an absent option falls back to the raw model value. `search` emits the query for the owner’s optional remote lookup, while internal matching still searches label and value. Arrow keys/Home/End move among enabled options; Enter selects the active row. With `allowCustom`, committing a typed value trims it; Escape cancels that edit. Check an unloaded selected ID, disabled rows and a custom value in addition to a successful selection.

## Operational details {#keyboard-contract}

Review [keyboard, dialog exceptions and tooltip naming](../i18n-accessibility.md#operational-details) for this family. Check focus entry/return in the complete composed flow, including nonclosable dialogs and unmounted draft editors.

## Executable source {#source}

<<< @/../examples/selects.vue

## API {#api}

<!--@include: @/../.generated/components/selects.en.md-->
