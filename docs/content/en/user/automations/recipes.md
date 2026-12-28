---
title: "Adapt practical automation recipes"
docId: "user.automations.recipes"
translationKey: "user.automations.recipes"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f3247a3a5a82cf8cbbde795d8e9c91bf16487b3698b10c065a75c58a45229ab7"
translationRevision: "f3247a3a5a82cf8cbbde795d8e9c91bf16487b3698b10c065a75c58a45229ab7"
order: 30
---

# Adapt practical automation recipes {#adapt-practical-automation-recipes}

## Try it here {#goal-and-prerequisites}

[logging rule](first-rule.md) → `core.log`

<DemoFrame scenario="automation" locale="en" panel="automation" title="Try the automations workspace" />

## Match a chat command {#match-a-chat-command}

<TourFrame id="automationEventChat" locale="en" title="Guided tour: Chat events and commands" />

**Someone comments** → **Templates…**

| Template | Value | Matches | Skips |
| --- | --- | --- | --- |
| **Specific command** | `!hello` | `!HELLO Ana` | `/hello` |
| **Any command** | — | `/play` · `!help` | `! help` |
| **Command prefix** | `/` | `/play` | `!play` |
| **Command arguments** | `Blue` | `/play Blue Moon` | `/blue` |
| **Message starts with** | `!hel` | `!helper` | `/help` |

To accept `hello` with any supported prefix, use this condition → `live.chat` → `event.data.command` → `eq` → `hello`

```text
Hello {{ event.user.uniqueId }}
```

| Field | `!HELLO Ana` |
| --- | --- |
| `event.data.prefix` | `!` |
| `event.data.command` | `hello` |
| `event.data.args` | `Ana` |

Cooldown → 30 s per viewer

<details>
<summary>Command arguments and roles</summary>

For a command with arguments, add a second condition `event.data.args` not equal (`neq`) to an empty value, so the bare command without arguments does not fire. Read the arguments in action templates as <code v-pre>{{ event.data.args }}</code> — a song request rule passes them straight to its search action, with no prefix-stripping configuration at all. Older rules that filter `event.data.comment` with starts-with keep working unchanged.

Moderator-only or subscriber-only reactions use the same field rule: add `event.user.isModerator` or `event.user.isSubscriber` with `is-true`. Either field can be `null` or absent when the platform does not report that role, so do not read `is-false` as a reliable “not a moderator” or “not a subscriber” gate unless inspected events explicitly carry `false`.

</details>

## Choose a comparison operator {#choose-a-comparison-operator}

| Operator | Comparison | Letters |
| --- | --- | --- |
| `eq` | Exact equality; numeric when both sides parse as numbers | Case-sensitive |
| `neq` | Inverted equality; with a list it reads “is none of” | Case-sensitive |
| `in` | Whole value equals one list entry, surrounding space ignored | Case-insensitive |
| `contains` | Substring anywhere in the value | Case-insensitive |
| `starts-with` | Prefix of the value | Case-insensitive |
| `not-starts-with` | Prefix absent; with a list, every prefix must be absent | Case-insensitive |
| `gt` `gte` `lt` `lte` | Numeric comparison; never matches plain text | — |
| `is-true` `is-false` | Boolean state, takes no compared value | — |

## Record a qualifying gift {#record-a-qualifying-gift}

<TourFrame id="automationEventGift" locale="en" title="Guided tour: Gift events" />

`live.gift` → `event.data.diamondCount` → `gte` → `10`

```text
Gift {{ event.data.giftName }} from {{ event.user.uniqueId }}
```

Inspect actual gift details first. A gift's diamond value, repeat count and completion flag are different fields. If you require a completion-only reaction, check that the incoming payload supplies `event.data.repeatEnd`, then use the boolean true condition. Do not infer one execution per completed combo from a name filter alone.

## Bound a shared reaction {#bound-a-shared-reaction}

<TourFrame id="automationEventSocial" locale="en" title="Guided tour: Social events" />

Create a `live.follow` event with a global cooldown of `10` seconds. Link a short log action. If two viewers follow during that interval, the global cooldown can suppress the later reaction. Use per-user scope instead when each viewer needs a separate allowance.

## Check execution {#expected-result-and-status}

**Recent runs**

| Test input | Logged result |
| --- | --- |
| `!hello` · `/HELLO` · `-Hello` | `hello` |
| `diamondCount = 9` | No match |
| `diamondCount = 10` | `live.gift` |

## If it fails {#recovery}

If a recipe fails, return to a single log action, inspect the payload and temporarily simplify conditions. Do not disable limits on a busy stream while investigating. Audio, points, HTTP and plugin tests can perform real effects. Check [audio setup](../plugins/audio.md), [variables](variables.md) and [run diagnostics](../preferences/troubleshooting.md) before adding those dependencies.

<details>
<summary>More options</summary>

For multiple actions, order the list and keep all-actions mode when each step is required. Random mode chooses an action; it does not execute every step in random order. Add `core.delay` only when later steps should wait.

</details>

<TourFrame id="automationEventRoom" locale="en" title="Guided tour: Room events" />

<TourFrame id="automationActionHttp" locale="en" title="Guided tour: Webhook actions (HTTP)" />

<TourFrame id="automationActionVars" locale="en" title="Guided tour: Variables in actions" />
