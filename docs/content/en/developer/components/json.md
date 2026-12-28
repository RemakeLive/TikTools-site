---
title: "JSON view and diff"
docId: "developer.components.json"
translationKey: "developer.components.json"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "06949811040a896616691add1488b3fe1a68f17f662697fe3b80f9effc374d65"
translationRevision: "06949811040a896616691add1488b3fe1a68f17f662697fe3b80f9effc374d65"
---

# JSON view and diff {#json-view-and-diff}

<span id="purpose"></span>

Inspect bounded JSON as code or a tree and compare changes. Values are escaped; large documents are truncated with a visible notice.

## Try the example {#example}

Find `enabled` in the tree. Compare `false` → `true` in the diff and check that `title` is unchanged.

<DemoFrame scenario="settings" locale="en" route="/components/json" title="JSON view and diff example" />

## Accessibility and recovery {#accessibility}

Repeat with the keyboard and a narrow window. If the preview stalls, reset its demo. [All components](index.md)

## Executable source {#source}

<<< @/../examples/json.vue

## API {#api}

<!--@include: @/../.generated/components/json.en.md-->
