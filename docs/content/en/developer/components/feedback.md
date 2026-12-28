---
title: "Alerts, empty states and status"
docId: "developer.components.feedback"
translationKey: "developer.components.feedback"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "35c4f0769a031fc0f167642cd477d95a0e38c77b26121184664cfbe38bc85bcd"
translationRevision: "35c4f0769a031fc0f167642cd477d95a0e38c77b26121184664cfbe38bc85bcd"
---

# Alerts, empty states and status {#alerts-empty-states-and-status}

<span id="purpose"></span>

Show failures and progress in the surface where work happens. Provide a recovery action; never present a failed fetch as an empty success.

## Try the example {#example}

Switch from loading to empty, then to error. Check how the message changes as the request finishes or fails.

<DemoFrame scenario="settings" locale="en" route="/components/feedback" title="Alerts, empty states and status example" />

## Accessibility and recovery {#accessibility}

Repeat with the keyboard and a narrow window. If the preview stalls, reset its demo. [All components](index.md)

## Executable source {#source}

<<< @/../examples/feedback.vue

## API {#api}

<!--@include: @/../.generated/components/feedback.en.md-->
