---
title: "Review statistics across dates"
docId: "user.points.statistics"
translationKey: "user.points.statistics"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6f1793a73e4216e7aab714879acc299f7057086fa9735d81b8fe8ddaa9e13bb2"
translationRevision: "6f1793a73e4216e7aab714879acc299f7057086fa9735d81b8fe8ddaa9e13bb2"
order: 20
---

# Review statistics across dates {#review-statistics-across-dates}

## Try it here {#goal-and-prerequisites}

[Connections](../live/connections.md) → **Analytics** → **Overview**

<DemoFrame scenario="analytics" locale="en" title="Demo: analytics" />

## Query the recorded period {#query-the-recorded-period}

<TourFrame id="analytics" locale="en" title="Guided tour: Analytics" />

<DocSteps>

1. Desktop → Creator handle → **Today** / **7 days** / **30 days** / **90 days**
2. Read the displayed date span and session count before comparing results.
3. **Overview** → **Gifts**
4. **Contributors** → **Search contributors…**
5. **Sessions**

</DocSteps>

## Check the result {#expected-result-and-status}

| Scope | Result |
| --- | --- |
| Desktop | Recorded totals for the creator and dates |
| Browser | Current LIVE session, cleared on disconnect |
| **Points** | [earning rates](rules.md) |

## If it fails {#recovery}

If data seems absent, clear the contributor search, widen the date range, confirm the creator and refresh. After a host error, retain its diagnostic code and retry once the connection recovers. Clearing the feed does not erase analytics. A fresh data directory has no earlier history; use [backups](../preferences/backups.md) when moving installations.

## Details and limits {#operational-details}

<details>
<summary>How it works</summary>

The current page calls the native `analytics.summary` operation with a creator and date span. It reads persisted aggregates, including previously recorded sessions; it is not limited to the events still held in the current feed. The analytics database stores aggregates rather than a chat transcript.

Analytics currently requests 10 top contributors for the selected creator/date range. Its search filters the received subset; it is not a global viewer lookup. These persisted aggregates have a different period and unit from the feed’s session diamond/like rankings and from saved points balances. Keep the creator, dates and metric visible when exporting or comparing results.

</details>
