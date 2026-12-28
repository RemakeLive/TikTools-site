---
title: "CLI command reference"
docId: "developer.cli"
translationKey: "developer.cli"
locale: "en"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "a48e31d02c11da46643840159e7ec090abf8fd6c547b55eb5c4ff4122219f1ab"
translationRevision: "a48e31d02c11da46643840159e7ec090abf8fd6c547b55eb5c4ff4122219f1ab"
order: 75
---

# CLI command reference {#cli-command-reference}

<span id="goal-and-prerequisites"></span>

Inspect commands offline with your `tiktools` binary. Source registry · `crates/tiktools-cli/src/commands/spec.rs`

## Inspect help offline {#inspect-help-offline}

Human help is two levels: bare `tiktools help` prints a compact domain index, `tiktools help <domain>` (or `tiktools <domain> --help`) renders one domain's verb section, `tiktools help search <text>` finds commands across domains, and `tiktools help --all` keeps the full page. The `--json` form prints the machine-readable registry every agent should prefer: usage, summary and a destructive marker per verb, plus the global CLI conventions, versioned by the top-level `schema` field.

```sh
tiktools help
tiktools help plugin
tiktools help search backup
tiktools help --all
tiktools help --json
```

Usage errors print only the relevant form with a hint instead of the full page, so a typo never scrolls the terminal. Exit code 2 always means a usage error; see the conventions in `tiktools help --all` for host resolution, output and secret-redaction rules.

## Generated command reference {#generated-command-reference}

Generated from the checked-in CLI help snapshot in `docs/contracts/cli-help.json`; the binary remains authoritative. Usage lines are parser syntax and stay in English in every locale; summaries and conventions come from the CLI's own translation catalogs, so this reference cannot diverge from what `tiktools help` prints in the same language. Verbs marked destructive mutate or destroy state; scripts should confirm before executing them.

<!--@include: @/../.generated/cli.en.md-->

<span id="operational-details"></span>

<details>
<summary>Operational details</summary>

Regenerate the CLI and RPC contracts with `control-reference` in remakelive-studio. Copy the output to a sibling remakelive-studio-site checkout and verify the snapshot hashes.

```sh
bun scripts/build/regenerate-control.ts
bun scripts/build/generate-site-artifacts.ts
cd ../remakelive-studio-site
api=../remakelive-studio/dist/api/v1
cp "$api"/site-api.json "$api"/contracts/*.json docs/contracts/
cp "$api"/provenance.json docs/contracts/api-provenance.json
bun run docs:check
git diff -- docs/contracts
```

Run the regeneration after changing any command parser or spec, then review the committed contract diff and generated references. Documentation checks, development, and builds generate the Markdown fragments locally. Agents consuming `help --json` should treat schema version 1 as additive-stable: new verbs, domains or fields may appear without notice, existing keys keep their meaning.

</details>
