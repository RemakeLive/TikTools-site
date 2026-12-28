---
title: "Forms"
docId: "developer.components.forms"
translationKey: "developer.components.forms"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "03012440d572ceb96a61ec06cc2830789e6836d4bb70f38c35898dddaa37856d"
translationRevision: "03012440d572ceb96a61ec06cc2830789e6836d4bb70f38c35898dddaa37856d"
---

# Forms {#forms}

<span id="purpose"></span>

Associate labels, hints and errors with their actual control. Form rows support both automatic association and explicit scoped attributes.

## Try the example {#example}

Select the error state. Focus the required field and check that its error reaches the input via `controlAttrs`.

<DemoFrame scenario="settings" locale="en" route="/components/forms" title="Forms example" />

## Accessibility and recovery {#accessibility}

Repeat with the keyboard and a narrow window. If the preview stalls, reset its demo. [All components](index.md)

## Operational details {#operational-details}

`BaseSchemaForm` owns a JSON-object model, not persistence. Pass a JSON schema, `uiHints.fields`, `fieldOptions`, `fieldErrors`, optional `suggestionsFor` and `openMediaPicker`. A field hint uses `showIf:{key,equals,notEquals}` for conditional visibility; `advanced` groups optional fields. Dynamic options belong to the owner, which must load them and preserve the selected value. Errors are keyed by field; a media control needs a supplied picker to select real media. The runnable example combines a conditional textarea/media form and a control group. Accepted values update the model; domain/host validation still runs when saving.

`BaseFormRow` infers one input unless `group` is true. Its default slot exposes `controlAttrs:{id,aria-describedby,aria-invalid,aria-required}` for the actual control. For multiple controls use `group`, name each child independently and do not spread the same id onto every child; group help/error is associated with the group. `useSplitAttrs` routes class/style to the wrapper and other attributes/listeners to the control. File upload accepts one file and checks configured size/type; failure clears the model and exposes an error. Upload selection is not a remote upload.

## Executable source {#source}

<<< @/../examples/forms.vue

## API {#api}

<!--@include: @/../.generated/components/forms.en.md-->
