---
title: "Review changes by area"
docId: "user.cloud.changes"
translationKey: "user.cloud.changes"
locale: "en"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "24e7a503001f5ebf207593019937b5b80d2cd47ba024cb494c81516ca42b0728"
translationRevision: "24e7a503001f5ebf207593019937b5b80d2cd47ba024cb494c81516ca42b0728"
order: 20
---

# Review changes by area {#review-changes-by-area}

## Try it here {#goal-and-prerequisites}

**Automations** → **Events** → **Changes**

<TourFrame id="changes" locale="en" title="Demo: cloud" />

## Review Events and Actions locally {#review-events-and-actions-locally}

Read the notice: this area compares current definitions with a reference retained on this device. The first loaded visit seeds that reference, so it can legitimately show no changes.

<DocSteps>

1. Select an added, modified or deleted record and inspect the before/after values.
2. Choose **Mark as reviewed** only when you want the current section to become the new local reference. This does not upload definitions or approve delegated execution.

</DocSteps>

[Back up and restore local work](../preferences/backups.md)

Use **Reset** only when you intend to restore the reference. For a newly added record, reset removes it; for a modified/deleted record, it restores the retained definition. Save an export first if needed.

## Review Variables and Plugins explicitly {#review-variables-and-plugins-explicitly}

| Scope | Result |
| --- | --- |
| **Variables** | [Variables](../automations/variables.md) → [signed-in account](account.md) |
| **Plugins** | Plugin Changes uses its supported synchronization workspace for plugin selections and staged settings. |
| [library/editor](../overlays/index.md) | Save a revision |

## Resolve an Owner library change {#resolve-an-owner-library-change}

<DocSteps>

1. Read the operation line at the top (for example, Import profile) and the before/after cards. The text states how many events and actions are affected; they are applied together as one atomic operation. A new record can be renamed before it is saved.
2. Select **Apply reviewed changes** to confirm. Switching profiles only changes which records are enabled: records outside the selected profile are disabled, not deleted.

</DocSteps>

## If it fails {#expected-result-status-and-recovery}

Do not create a replacement operation to get around an unconfirmed outcome; read the current library first.

| Where | What to do |
| --- | --- |
| **Read current library** | **Use this reviewed library** |
| Already submitted | **Keep original outcome and close** |

## Operational details {#operational-details}

<details>
<summary>v1 → v2</summary>

Before v1 → v2 preparation/migration, back up local data and coordinate compatible versions on every device. In setup, prepare, check compatibility and preview; inspect selection, pending, conflict and v1-only counts rather than treating all as synchronized. Enforcing the write-epoch header is irreversible account-wide for v2 writes and can reject old devices. A barrier timeout is ambiguous; repeating a barrier advances it again. Refresh migration/epoch state and the current preview before any further action. Reading the epoch does not prove older writes completed.

Recovery depends on mode: Events/Actions Changes compares local references, so it does not send Cloud writes. For reviewed Variables/Plugins, reload stale comparisons and review current revisions, account and inventories. If plugins are missing, use the setup inventory review/repair and generate a new preview. For an uncertain retained intent, preserve its ID/evidence and inspect current history/state; technical recovery requires a fresh recovery review of frozen entries and Cloud revision. Resuming that reviewed intent does not itself send a remote write. Stop if state cannot be reconciled; do not create a replacement mutation to bypass uncertainty.

</details>
