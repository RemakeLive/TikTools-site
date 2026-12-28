---
title: "Import and review"
docId: "developer.components.import-review"
translationKey: "developer.components.import-review"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "5464fd2ad1042491ca882fe35f37d8337e6c8c6f5b8f6b6dddb76f61bad309d9"
translationRevision: "5464fd2ad1042491ca882fe35f37d8337e6c8c6f5b8f6b6dddb76f61bad309d9"
---

# Import and review {#import-and-review}

<span id="purpose"></span>

Read a bounded file or pasted document, stage parsed records and ask for explicit import. The shell never executes imported content.

## Try the example {#example}

Open the dialog, paste `{"name":"Ana"}` and check for **Demo** in the preview. Try invalid JSON next.

<DemoFrame scenario="settings" locale="en" route="/components/import-review" title="Import and review example" />

## Accessibility and recovery {#accessibility}

Repeat with the keyboard and a narrow window. If the preview stalls, reset its demo. [All components](index.md)

## Executable source {#source}

<<< @/../examples/import-review.vue

## API {#api}

<!--@include: @/../.generated/components/import-review.en.md-->
