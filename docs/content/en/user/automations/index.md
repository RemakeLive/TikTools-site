---
title: "Organize automations"
docId: "user.automations.index"
translationKey: "user.automations.index"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "1f8f6670792c055a2c33aa6693f40becd471405937ab612a36c300dadf4daffe"
translationRevision: "1f8f6670792c055a2c33aa6693f40becd471405937ab612a36c300dadf4daffe"
order: 10
---

# Organize automations {#organize-automations}

## Try it here {#goal-and-prerequisites}

**Automations** → [first logging rule](first-rule.md)

<DemoFrame scenario="automation" locale="en" panel="automation" title="Try the automations workspace" />

## Understand the library {#understand-the-library}

| To try | Open |
| --- | --- |
| **Actions** | **Write to the log** |
| **Events** | **Someone comments** → `core.log` |
| **Variables** | [Variables](variables.md) |
| [LIVE connection](../live/connections.md) | **Recent runs** |

For this test, link only `core.log` and use fictional data. Audio, HTTP and plugins can have real effects.

<TourFrame id="automationFilters" locale="en" title="Guided tour: Filters and conditions" />

<TourFrame id="automationCooldowns" locale="en" title="Guided tour: Cooldowns and run modes" />

<DocSteps>

1. Open **Automations** and confirm the active profile before editing.
2. Choose a trigger supported by the current host. Use the field picker to add filters for that trigger.
3. Set a cooldown and its scope. A global cooldown limits the rule across viewers; a per-user cooldown tracks viewers separately.
4. Link the intended actions in order. The normal mode runs the chosen list; random mode selects an action from it.
5. Save, review any displayed definition changes, then explicitly enable the records you intend to run. Check the run history for the action name, outcome and error.

</DocSteps>

## Check execution {#expected-result-and-status}

Check both switches in the active profile. Enable required plugins before choosing their triggers.

**Changes** → [local reference comparison](../cloud/changes.md)

## If it fails {#recovery}

For no run, check active profile, enabled states, trigger, filters, cooldown and missing actions in that order. For a revision conflict, read the current saved definition and review again. Do not overwrite another person's update blindly. Export a known-good [profile](templates.md) before broad changes.

## Details and limits {#operational-details}

Before changing profiles or importing, read the [activation rules by surface](templates.md#operational-details). Profile switching can enable members that you had individually disabled. Cooldown state is in memory, capped at 24 hours; missing viewer uniqueId shares one anonymous scope. The table clears when it reaches 8,192 retained keys, so overload or restart can allow extra runs. It is not a durable quota or replay guarantee.

<details>
<summary>Filters and captures</summary>

Every comparison can take a list of values instead of a single one. The default combines them as “any”: the condition passes when at least one value matches. Switch the quantifier to “all” when every value must match — for “is not” this reads “is none of”. A condition can also name a capture alias; the winning value is then available to action templates as <code v-pre>{{ match.&lt;alias&gt; }}</code> (or <code v-pre>{{ match.&lt;position&gt; }}</code> without an alias). Below the always-required conditions you can add up to four **alternatives**: groups whose conditions must all pass inside the group, where any single group is enough for the event to fire.

</details>

## Command line operations {#command-line-operations}

<details>
<summary>Show commands and options</summary>

[full command reference](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-automation.en.md-->

<!--@include: @/../.generated/cli-domain-workflow.en.md-->

</details>
