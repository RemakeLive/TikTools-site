---
title: "Lists and tables"
docId: "developer.components.collections"
translationKey: "developer.components.collections"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fc5444b035386095310ebdee2a871812570bfbabb062e34d3ac0e70670b2c333"
translationRevision: "fc5444b035386095310ebdee2a871812570bfbabb062e34d3ac0e70670b2c333"
---

# Lists and tables {#lists-and-tables}

<span id="purpose"></span>

Select stable keys and activate records with keyboard or pointer. Sorting changes the model; the owner supplies ordered rows.

## Try the example {#example}

Select a row, then sort by **#**. The list and table should still show the same selection.

<DemoFrame scenario="settings" locale="en" route="/components/collections" title="Lists and tables example" />

## Accessibility and recovery {#accessibility}

Repeat with the keyboard and a narrow window. If the preview stalls, reset its demo. [All components](index.md)

## Operational details {#operational-details}

The runnable snippet keeps state in its parent. Table sort is a bound model used by a computed ordering of three rows; changing the header changes row order while selection keeps the stable ID. Tab editors store drafts outside the keyed child, so typing, switching and returning preserves each draft. A tab or dialog does not persist drafts itself. Choose parent state, mounted content or KeepAlive deliberately.

## Executable source {#source}

<<< @/../examples/collections.vue

## API {#api}

<!--@include: @/../.generated/components/collections.en.md-->
