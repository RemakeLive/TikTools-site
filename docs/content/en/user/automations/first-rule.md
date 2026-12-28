---
title: "Create your first logging rule"
docId: "user.automations.first-rule"
translationKey: "user.automations.first-rule"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "203cadf46b86f16b12a4208cefe8093d11b1dc688bb8792f303a3646cf154b69"
translationRevision: "203cadf46b86f16b12a4208cefe8093d11b1dc688bb8792f303a3646cf154b69"
order: 20
---

# Create your first logging rule {#create-your-first-logging-rule}

## Try it here {#goal-and-prerequisites}

For this test, link only `core.log` and use fictional data. Audio, HTTP and plugins can have real effects.

[the web greeting rule](../web-app.md#profile)

<DemoFrame scenario="automation" locale="en" panel="automation" title="Explore the automation editor" />

## Create the action {#create-the-action}

<TourFrame id="automationActions" locale="en" title="Guided tour: Automations: actions" />

<DocSteps>

1. **Automations** → **Actions** → **New action…** → **Write to the log** → `Chat check`
2. Paste this template into the message, save and enable the action.

</DocSteps>

```text
Chat check: {{ event.user.uniqueId }} said {{ event.data.comment }}
```

## Create the event {#create-the-event}

<TourFrame id="automationEvents" locale="en" title="Guided tour: Automations: events" />

<DocSteps>

1. **Events** → **New event** → `Chat check event` → **Someone comments** → `Chat check`
2. Cooldown → 10 s · Global
3. **Save** → **Test event** → **Dry run**
4. `event.data.command` → `eq` → `hello` → **Save** → Enable
5. **Check a real chat.** Connect to a [LIVE](../live/connections.md) you are authorized to test. Observe a new `!hello` chat in the [feed](../live/feed.md), then check automation history after the cooldown allows it.

</DocSteps>

## Check execution {#expected-result-and-status}

**Recent runs**

| Test input | Logged result |
| --- | --- |
| `!hello` | `Chat check: ana said !hello` |
| `hello` | No match |

## If it fails {#recovery}

Confirm the active profile, enabled action, enabled event, matching message and elapsed cooldown. Seeing a chat in the feed alone does not prove that an automation ran.

Disable the event when done. [recipes](recipes.md)
