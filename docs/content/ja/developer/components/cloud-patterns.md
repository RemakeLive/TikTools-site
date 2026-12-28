---
title: "Cloud の変更確認パターン"
docId: "developer.components.cloud-patterns"
translationKey: "developer.components.cloud-patterns"
locale: "ja"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "74f2c58571d3a2b00bda5e9af5259d618e40e5fcd1665e6afc7e14f768f17014"
translationRevision: "8e879b1868b96c1e1bc474a615705cd6785c5908586a8c5c78d753ebcdf7a81d"
---

# Cloud の変更確認パターン {#cloud-review-patterns}

<span id="purpose"></span>

明示的な操作の前にローカルとリモートの値を確認します。実際の Cloud アダプターがアカウントの文脈、リビジョン検査、古い応答の拒否を担当します。

## サンプルを試す {#example}

変更を開き、**Rose** の 3 つの値を比較して競合を解消します。変更はメモリ内だけに残ります。

<DemoFrame scenario="settings" locale="ja" route="/components/cloud-patterns" title="Cloud の変更確認パターンのサンプル" />

## アクセシビリティと対処 {#accessibility}

キーボードと狭い画面でも試します。プレビューが応答しない場合はデモをリセットします。[コンポーネント一覧](index.md)

## 実行されるソース {#source}

<<< @/../examples/cloud-patterns.vue

## API {#api}

<!--@include: @/../.generated/components/cloud-patterns.ja.md-->
