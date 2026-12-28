# Implementation plan review

Reviewed [remakelive-studio at 429e30c11](https://github.com/RemakeLive/remakelive-studio/tree/429e30c11)
against its [pinned backend](https://github.com/RemakeLive/RemakeBackend/tree/8eacc62cce3ac7d479b8960025814122a6655682).
Paths below refer to the app unless marked otherwise.

## Plugin reload

The [original implementation](archive/plugin-hotreload-plan.md) is archived.
`src/web/pages/plugin-page/ui/PluginPage.vue` handles manual reload, filters
`plugin.started` and `plugin.ui-changed` by ID and coalesces automatic remounts
within a second. The running-state watcher covers a missed transition.
`scripts/dev/start-dev.ts` starts the watcher from `scripts/lib/dev-ui-watch.ts`.

Remaining verification work before claiming full regression coverage is to
edit a disposable plugin UI, observe a single remount and a fresh broker,
then confirm a different plugin's event leaves the frame intact. The native
broker fixture alone cannot establish file watching or frame replacement.

## Automation profiles

Retain the [implementation plan](automation-profile-history-plan.md).
The host tests below are in `crates/tiktools-core/src/db/sqlite/automation_library/tests.rs`
unless otherwise specified.

| Phase | Audited behavior | Disposition |
| --- | --- | --- |
| 0 | Cross-profile cascade rejection and stale review checks protect other owners. The web adapter disables destructive actions without exact scoped history. | Keep the safety tests. |
| 1 | Fresh records use the requested profile. Duplicate ownership and corrupt legacy values abort initialization or writes. | Retain the atomic catalog path. Do not infer a successful transfer from a content edit. |
| 2 | The SQLite history projection groups by command, fences generations and rolls back with its receipt when projection fails. | Keep the journal authoritative. See `behavior/library_history.rs` under the same SQLite tree. |
| 3 | `tests/unit/web/features/manage-automations/model/automation-sync-adapter.test.ts` covers scoped compatibility snapshots and read-only fallback. | Preserve the fallback for older hosts. |
| 4 | The same suite checks selected-owner review and grouped switches. Reset tests cover deletion, transfer and changes after transfer. | Keep the plan for outstanding end-to-end restoration checks. |
| 5 | `control/automation_library_sync/tests.rs` covers v1 migration, scoped v2 round trips, order and duplicate ownership. Backend `crates/cloud-api/src/sync.rs` accepts one library record. | Keep profile sections in the single atomic record. Independent writes still need an atomic batch protocol. |
| 6 | Large payloads become digests and history pages use generation fences. The size check alone cannot establish field redaction. | Verify sensitive-field treatment, retention by generation and account export/deletion before retiring the plan. |

## Separate work

Keep [sync apply](TODO-SYNC-APPLY-UI.md) active. The legacy path in
`crates/tiktools-core/src/control/cloud_sync/legacy.rs` still reports
`application_deferred` when it skips records. Profile migration does not
establish reviewed application of plugin selections. The
[monetization proposal](MONETIZATION-PLAN.md) remains a proposal.
