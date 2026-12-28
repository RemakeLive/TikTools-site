---
title: "CLI コマンドリファレンス"
docId: "developer.cli"
translationKey: "developer.cli"
locale: "ja"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "a48e31d02c11da46643840159e7ec090abf8fd6c547b55eb5c4ff4122219f1ab"
translationRevision: "78f6c82b2a7e7fd86d7dcce32210717feaec5e5be3f2a7fc276527a210b7de54"
order: 75
---

# CLI コマンドリファレンス {#cli-command-reference}

<span id="goal-and-prerequisites"></span>

手元の `tiktools` でオフラインのコマンド一覧を確認します。定義元 · `crates/tiktools-cli/src/commands/spec.rs`

## オフラインでヘルプを検査 {#inspect-help-offline}

人間向けヘルプは2段階です。引数なしの `tiktools help` はコンパクトなドメイン索引を出力し、`tiktools help <ドメイン>`（または `tiktools <ドメイン> --help`）は1つのドメインの動詞セクションを表示し、`tiktools help search <テキスト>` はドメイン横断でコマンドを検索し、`tiktools help --all` は従来の全ページを保持します。`--json` 形式は、すべてのエージェントが優先すべき機械可読レジストリを出力します。動詞ごとの使用法、要約、破壊的マーカーに加え、グローバルな CLI 規約が含まれ、トップレベルの `schema` フィールドでバージョン管理されています。

```sh
tiktools help
tiktools help plugin
tiktools help search backup
tiktools help --all
tiktools help --json
```

使用法エラーはページ全体ではなく、関連する形式とヒントのみを出力するため、タイプミスでターミナルがスクロールすることはありません。終了コード 2 は常に使用法エラーを意味します。host 解決、出力、シークレット秘匿のルールについては、`tiktools help --all` の規約を参照してください。

## 生成されたコマンドリファレンス {#generated-command-reference}

`docs/contracts/cli-help.json` にチェックインされた CLI ヘルプスナップショットから生成されます。バイナリが権威であり続けます。使用法行はパーサーの構文であり、すべてのロケールで英語のままです。要約と規約は CLI 自身の翻訳カタログから来るため、このリファレンスは `tiktools help` が同じ言語で出力する内容から逸脱しません。破壊的とマークされた動詞は状態を変更または破棄します。スクリプトは実行前に確認すべきです。

<!--@include: @/../.generated/cli.ja.md-->

<span id="operational-details"></span>

<details>
<summary>運用上の詳細</summary>

remakelive-studio で `control-reference` を使い CLI と RPC の契約を再生成します。隣の remakelive-studio-site にコピーしてハッシュを確認します。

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

コマンドパーサーまたは仕様を変更した後に再生成を実行し、バージョン管理された契約の diff と生成されたリファレンスを確認してください。ドキュメントのチェック、開発、ビルドでは Markdown フラグメントをローカルで生成します。`help --json` を消費するエージェントは、スキーマバージョン 1 を加法的に安定しているものとして扱うべきです。新しい動詞、ドメイン、フィールドが予告なく現れることがありますが、既存のキーはその意味を保持します。

</details>
