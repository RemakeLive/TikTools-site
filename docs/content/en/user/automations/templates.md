---
title: "Import templates and manage profiles"
docId: "user.automations.templates"
translationKey: "user.automations.templates"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "21980d7265394aee9c2a9f676bd6f94e4b8ece3679bd2d4510bcb32eff04a414"
translationRevision: "21980d7265394aee9c2a9f676bd6f94e4b8ece3679bd2d4510bcb32eff04a414"
order: 50
---

# Import templates and manage profiles {#import-templates-and-manage-profiles}

## Try it here {#goal-and-prerequisites}

**Automations**

<DemoFrame scenario="automation" locale="en" panel="automation" title="Try the automations workspace" />

## Choose the right surface {#choose-the-right-surface}

| File | Contents |
| --- | --- |
| `.tiktemplate.json` | **Event** → **Actions** |
| `.tikprofile.json` | Group of templates |

## Review and import {#review-and-import}

<TourFrame id="automationTemplates" locale="en" title="Guided tour: Rule templates" />

<DocSteps>

1. Open the intended import dialog and choose a file or paste supported JSON. Check the staged name and source before continuing.
2. For a template, inspect the trigger, action types and parameters. For a profile, also inspect the number of entries and any common parameters.
3. Replace example destinations, media paths and viewer identifiers with values appropriate to your own setup. Do not paste credentials into a file intended for sharing.
4. Check each switch before applying. Missing `enabled` can mean active.
5. Apply/import explicitly and wait for the result.
6. Start with a log-only test or inspect definitions first. Tests of HTTP, audio, points or plugins can execute effects.
7. Before confirming a profile switch, review that destination members will be enabled and all nonmembers disabled, including loose records and previously disabled destination members.

</DocSteps>

## Check the result {#expected-result-and-status}

Parameters such as <code v-pre>{{ params.giftName }}</code> resolve when applying a template. Runtime references such as <code v-pre>{{ event.user.uniqueId }}</code> remain for each event, while [globals](variables.md) provide shared saved values at execution.

## If it fails {#recovery}

For invalid JSON, use the reported parser errors and the expected document kind; renaming an arbitrary JSON file does not convert it. For a revision conflict, refresh the saved library before applying again. Retain the exported known-good profile and see [backups](../preferences/backups.md) for data that profile export does not include.

## Details and limits {#operational-details}

<details>
<summary>Import and activation</summary>

Manual template import first stores a catalog document; applying it creates linked actions/events. The parser defaults omitted `enabled` to true and application preserves those values. Manual profile import also prepares its entries for the owner review. Cloud catalog template import stores templates; Cloud profile import stages a profile mutation with source provenance. Neither origin nor a successful preview is a universal disabled-state guarantee. Inspect the final comparison and saved states. For CLI imports explicitly use `tiktools template import file.tiktemplate.json --disabled` or `tiktools template profile-import file.tikprofile.json --disabled`.

Switching profiles is an activation change: confirmation enables destination members and disables every nonmember action/event, including loose records. Previously disabled destination members may become enabled. Review both lists before confirming. Effects still require matching triggers, conditions and available runtime; the switch does not itself send a Cloud sync.

</details>

<details>
<summary>Plugin templates</summary>

Installed plugins can also contribute read-only rule templates to this catalog. They are merged while the plugin is installed, enabled and available, appear beside host templates without becoming user-owned copies, and disappear when the plugin is disabled or uninstalled. Manage them through the plugin rather than deleting a custom template. Below a 600 px window, template cards collapse to their icons; use search or widen the window when you need to compare descriptions.

</details>

## Command line operations {#command-line-operations}

<details>
<summary>Show commands and options</summary>

[full command reference](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-template.en.md-->

</details>
