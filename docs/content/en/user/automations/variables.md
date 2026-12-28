---
title: "Reuse and review runtime variables"
docId: "user.automations.variables"
translationKey: "user.automations.variables"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e98f6217a2fb46322aa22f433059faa3aef32c2cc4b0750ec0c92257b363d9a5"
translationRevision: "e98f6217a2fb46322aa22f433059faa3aef32c2cc4b0750ec0c92257b363d9a5"
order: 40
---

# Reuse and review runtime variables {#reuse-and-review-runtime-variables}

## Try it here {#goal-and-prerequisites}

**Automations** → **Variables**

<DemoFrame scenario="automation" locale="en" panel="automation" title="Try the automations workspace" />

## Save a local value {#save-a-local-value}

<TourFrame id="automationVariables" locale="en" title="Guided tour: Automations: variables" />

<DocSteps>

1. **Add global** → `showLabel` → `Evening show` → **Save globals**
2. **Actions** → **Write to the log** → **+** → **Insert variable**

</DocSteps>

```text
{{ globals.showLabel }}: {{ event.user.uniqueId }}
```

Test a log-only action to inspect the rendered text. Change `showLabel`, save again and run a new test. Existing action definitions can reuse the updated value without re-importing a template.

<details>
<summary>Keys and types</summary>

Add a variable named `showLabel`. Keys start with a letter or underscore and may contain letters, digits, dots, underscores and hyphens, up to `64` characters. Avoid duplicate keys.

Where typed editing is available, choose text and enter `Evening show`. Other supported kinds are number, boolean, list and secret. Lists use a JSON array of strings, such as `["red", "blue"]`.

</details>

<details>
<summary>Parameters and captures</summary>

Template `params` are substituted when applying a template; `globals` are read at execution. A missing runtime key renders as empty text, so verify spelling before using it in a destination or identifier. Use the field's variable suggestions for event paths appropriate to its trigger.

Conditions can also publish per-match values. When a filter declares a capture alias, the value that satisfied it is available while the event's actions render as <code v-pre>{{ match.&lt;alias&gt; }}</code> (or <code v-pre>{{ match.&lt;position&gt; }}</code> when no alias is set). For example, a `starts with` condition on the comment with alias `prefix` lets a log action print <code v-pre>{{ match.prefix }}</code>. Captures are bounded plain text, are only produced by the filters and alternatives that actually matched, and do not change cooldown keys.

</details>

## Review Cloud changes separately {#review-cloud-changes-separately}

Secret or blocked values are masked in comparisons and cannot be sent through this reviewed path. Never turn a secret into ordinary text merely to bypass that block.

## If it fails {#expected-result-status-and-recovery}

Local variables and capability-gated reviewed sharing are available; saving locally never uploads automatically. Invalid keys, invalid typed values and stale revisions block saving. Correct the highlighted field or reload before retrying. For account failures see [Cloud account](../cloud/account.md); for comparison behavior see [Changes](../cloud/changes.md).

## Command line operations {#command-line-operations}

<details>
<summary>Show commands and options</summary>

[full command reference](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-globals.en.md-->

</details>
