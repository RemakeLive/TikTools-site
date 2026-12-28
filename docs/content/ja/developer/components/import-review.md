---
title: "インポートと確認"
docId: "developer.components.import-review"
translationKey: "developer.components.import-review"
locale: "ja"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "5464fd2ad1042491ca882fe35f37d8337e6c8c6f5b8f6b6dddb76f61bad309d9"
translationRevision: "d4d9e0309d63ba787e5251b36103cd9fb8b5137273dab3b3db00c58041bc0539"
---

# インポートと確認 {#import-and-review}

<span id="purpose"></span>

サイズを制限したファイルや貼り付け文書を読み、解析済みレコードを準備して、明示的なインポートを求めます。シェルは取り込んだ内容を実行しません。

## サンプルを試す {#example}

ダイアログに `{"name":"Ana"}` を貼り付け、プレビューに **Demo** が出ることを確認します。次に不正な JSON で試します。

<DemoFrame scenario="settings" locale="ja" route="/components/import-review" title="インポートと確認のサンプル" />

## アクセシビリティと対処 {#accessibility}

キーボードと狭い画面でも試します。プレビューが応答しない場合はデモをリセットします。[コンポーネント一覧](index.md)

## 実行されるソース {#source}

<<< @/../examples/import-review.vue

## API {#api}

<!--@include: @/../.generated/components/import-review.ja.md-->
