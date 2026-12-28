---
title: "Configure point rules"
docId: "user.points.rules"
translationKey: "user.points.rules"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ca0d6c1387483c298255d18520d0f830f6334ad72a897d17a9024af98db176bb"
translationRevision: "ca0d6c1387483c298255d18520d0f830f6334ad72a897d17a9024af98db176bb"
order: 10
---

# Configure point rules {#configure-point-rules}

## Test one message {#goal-and-prerequisites}

**Points** → **Point rules** → **Chat messages** → 1

<DemoFrame scenario="points" locale="en" panel="points" title="Try point rules and viewer balances" />

## Set the earning policy {#set-the-earning-policy}

<TourFrame id="points" locale="en" title="Guided tour: Points" />

| Setting | Example |
| --- | --- |
| **Currency name** | `Stars` |
| **Chat messages** | 1 |
| **Likes** | 0.1 |
| **Subscriber bonus** | 0 % |
| **Points per level** | 100 |

**Save rules** → **Rules saved**

## Check the result {#expected-result-and-status}

Connect through [Connections](../live/connections.md), observe a new chat event in the [feed](../live/feed.md), then use **Refresh leaderboard** and search for that viewer.

| Try | Look for |
| --- | --- |
| **Chat messages** | 1 × 1 = **+1** |
| **Likes** | 10 × 0.1 = **+1** |

<DocCallout title="Compare the resulting balance" tone="info">

An automation that also awards points can add a second award. Verify the enabled sources and active automations if a viewer receives more than the isolated one-point chat award.

</DocCallout>

## If it fails {#recovery}

Check the source enable switch, saved rate and viewer identifier first. Reset controls are locked during active/busy LIVE connections. Disconnect before a planned reset, read its confirmation and keep a [closed-app backup](../preferences/backups.md) before clearing accumulated balances.

## Reset points {#operational-details}

<DocCallout title="Understand the reset scope" tone="warning">

The row menu resets one viewer to 0 points and level 1 and adds a reset marker. **Reset all points** affects every stored viewer in this installation, across creators: it sets all balances to 0 and levels to 1 and deletes the points transaction history. It keeps viewer records and accumulated counters, and does not clear the feed or Analytics. Disconnect LIVE, export a closed-app backup and read the scope before confirming.

</DocCallout>

<details>
<summary>Rates and adjustments</summary>

Gift and like rates use received contribution quantities. For example, a like contribution of `10` at `0.1` points per like yields `1` point before any applicable bonus. A displayed feed row is not necessarily one contribution unit. Changing rates sets the policy for subsequent awards; it does not recalculate the past.

Positive manual adjustments use the saved subscriber bonus: +100 with a 50% bonus awards +150 to a subscriber. A −100 adjustment does not receive that bonus; balances stop at zero. Check the resulting balance rather than assuming the entered delta is exact. The table searches only its current top-100 snapshot; a missing match does not prove that the viewer has no saved record.

</details>

## Command line operations {#command-line-operations}

<details>
<summary>Show commands and options</summary>

[full command reference](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-points.en.md-->

</details>
