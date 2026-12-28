---
title: "パネルとダイアログ"
docId: "developer.components.panels"
translationKey: "developer.components.panels"
locale: "ja"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6d16ca19d817adfed70e68c5a354940a1d4c9ece7f63ac7c658d2acc0f9a29d8"
translationRevision: "5faba7ed842d9696261a17d071253e0380499888d3a2904a41479079b7eff244"
---

# パネルとダイアログ {#panels-and-dialogs}

<span id="purpose"></span>

関連内容にはパネル、明確な作業にはダイアログを使います。ダイアログがフォーカスの閉じ込めとネイティブの Escape 動作を担当します。

## サンプルを試す {#example}

パネルからダイアログを開き、<kbd>Tab</kbd> を押して、閉じるまでフォーカスが内部にとどまるか確認します。

<DemoFrame scenario="settings" locale="ja" route="/components/panels" title="パネルとダイアログのサンプル" />

## アクセシビリティと対処 {#accessibility}

キーボードと狭い画面でも試します。プレビューが応答しない場合はデモをリセットします。[コンポーネント一覧](index.md)

## 運用の詳細 {#keyboard-contract}

[キーボード・dialog 例外・tooltip の命名](../i18n-accessibility.md#operational-details)を確認し、閉じられない dialog・unmount 草稿を含め全体の初期・復帰 focus を試してください。

## 実行されるソース {#source}

<<< @/../examples/panels.vue

## API {#api}

<!--@include: @/../.generated/components/panels.ja.md-->
