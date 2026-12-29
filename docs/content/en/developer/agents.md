---
title: "Agents and the typed Rust SDK"
docId: "developer.agents"
translationKey: "developer.agents"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8e904a546ff93c0b6ce370ec6578011b30439509782b75d3822c3244201b4790"
translationRevision: "8e904a546ff93c0b6ce370ec6578011b30439509782b75d3822c3244201b4790"
order: 80
---

# Agents and the typed Rust SDK {#agents-and-the-typed-rust-sdk}

<span id="goal-and-prerequisites"></span>

Connect `crates/tiktools-client` to a private test host. Use the matching CLI to inspect permissions first.

[discovery](control-api.md)

## Start with read-only discovery {#start-with-read-only-discovery}

```sh
target/debug/tiktools --json system info
target/debug/tiktools api discover
target/debug/tiktools api schema live.status
target/debug/tiktools api call live.status '{}' --format json
```

Resolve supported capabilities and parameter schemas before generating an action. Do not infer TikTok connection, browser source support or permission to mutate from `system.info` alone. `system.doctor` distinguishes runtime probes and skipped checks from build capabilities.

A Rust async function can attach to the existing owner:

```rust
async fn inspect() -> Result<(), tiktools_client::ClientError> {
    let client = tiktools_client::TikToolsClient::connect().await?;
    let info = client.system_info().await?;
    println!("{info}");
    Ok(())
}
```

The caller supplies its Tokio runtime. Typed methods delegate to registered RPC methods, and the SDK parity integration test guards coverage. Use `call_with_meta` or `call_value_with_meta` when a workflow, automation or owner journal needs versions and command receipts; domain-only helpers intentionally keep their simpler return shape.

## Submit intentional changes {#submit-intentional-changes}

For a durable operation, retain method, canonical parameters, original command ID, host instance and the read revision required by discovery. Save the user's candidate before submission. A remote automation draft must remain explicitly disabled and author-owned; it is pending owner review, not authorized execution. Owner adoption and activation have separate local contracts.

## Expected result, status and recovery {#expected-result-status-and-recovery}

An agent receives the same validation, events and failures as other clients. Agent access is implemented; authority depends on the selected backend and current grants. Unknown acknowledgement requires original-outcome lookup, not automatic resubmission under a new ID. Closed remote summaries cannot reconstruct a full definition, so retain the submitted source privately.

Run `bun scripts/task.ts rust test -p tiktools-client --test parity --locked` after adding a method. The [SDK source](https://github.com/RemakeLive/remakelive-studio/blob/remake/crates/tiktools-client/src/lib.rs) and canonical registry own signatures; historical agent examples can lag new owner recovery coordinators.

<span id="operational-details"></span>

<details>
<summary>Operational details</summary>

Before emitting an effect, discover its schema, use `--dry-run --explain`, and inspect whether the operation is CAS, additive, durable or destructive. Follow the [isolated read → CAS → original-outcome recipe](control-api.md#operational-details) and [snapshot → apply → acknowledge recovery](remote-client.md#operational-details). A tool wrapper must preserve metadata, the original payload/command ID and caller scope; changing the ID after a timeout can repeat an effect. `--confirm` acknowledges a destructive call, not broader authority.

</details>
