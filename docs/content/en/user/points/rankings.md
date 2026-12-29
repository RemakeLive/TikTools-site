---
title: "Understand rankings and competitions"
docId: "user.points.rankings"
translationKey: "user.points.rankings"
locale: "en"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f9fada312e1b14d01b8a74f0a7b654ec2dade95617fee33b198353134da6c8d3"
translationRevision: "f9fada312e1b14d01b8a74f0a7b654ec2dade95617fee33b198353134da6c8d3"
order: 30
---

# Understand rankings and competitions {#understand-rankings-and-competitions}

## Try it here {#goal-and-prerequisites}

[Points](rules.md) · [Live feed](../live/feed.md)

<DemoFrame scenario="points" locale="en" panel="points" title="Try rankings and viewer points" />

## Use the right view {#use-the-right-view}

| Where | What to do |
| --- | --- |
| **Points** | In **Points**, search for a viewer and sort by points, level or viewer identity. |
| **Live feed** | In **Live feed**, inspect the available ranked viewer panels. |
| Browser source | [Overlays](../overlays/index.md) |

## Configure an experimental ranking {#configure-an-experimental-ranking}

The dedicated **Rankings & competitions** workspace is experimental. Its frontend route is `#/rankings`, but it is deliberately hidden from the main navigation and is not restored as the startup tab.

<details>
<summary>More options</summary>

If your environment exposes that workspace, start with one creator, one room, grouping by user and a session window. Add one advertised metric, such as `live.like` / `like.count`, with weight `1`. Set a modest result limit and create the definition. The form also supports rolling and daily windows, with explicit duration/event bounds or timezone offset.

Read the resulting snapshot before introducing additional sources. Pause and resume affect ranking collection; reset intentionally clears ranking state. Competition options and vote-related sources have their own grouping rules. Do not assume a points reset also resets a competition, or that every custom grouping works with every metric.

</details>

## Check the result {#expected-result-and-status}

A chat can earn points without adding diamonds or likes. Check the room and period before comparing totals.

## If it fails {#recovery}

Check creator, room, source enablement, window and pause state when scores stay empty. Remove unsupported source/group combinations rather than inventing field names. Preserve important data through [backups](../preferences/backups.md) before resets, and include definition ID and diagnostic code in a report.

## Details and limits {#operational-details}

The Points table requests 100 viewers and filters/sorts only those received rows. Refreshing or sorting by name does not search the entire database. Feed rankings show 10 rows per creator/room session: gift diamonds for Top and counts for Likes, with tracking bounded to 5,000 viewers. They do not measure saved points. Compare units and session boundaries before comparing totals.

## Command line operations {#command-line-operations}

<details>
<summary>Show commands and options</summary>

[full command reference](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-ranking.en.md-->

<!--@include: @/../.generated/cli-domain-competition.en.md-->

</details>
