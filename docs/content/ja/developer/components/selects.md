---
title: "ComboBox と SearchSelect"
docId: "developer.components.selects"
translationKey: "developer.components.selects"
locale: "ja"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8effc4d2fc192cf5eda7c3bda3ff8684472e5b1cf3bd07c2497768f55bfbab9c"
translationRevision: "7ba09680ddcf48528203d73e6a099045e55e5488cceef2f9a7a6ecb9d00552de"
---

# ComboBox と SearchSelect {#combobox-and-searchselect}

<span id="purpose"></span>

ラベル付きの選択肢から安定した値を選びます。SearchSelect はラベルと値を検索し、未知の選択値はそのまま表示します。

## サンプルを試す {#example}

2 番目の選択肢を選びます。検索欄とドロップダウンのどちらを変更しても、もう一方に反映されるか確認します。

<DemoFrame scenario="settings" locale="ja" route="/components/selects" title="ComboBox と SearchSelectのサンプル" />

## アクセシビリティと対処 {#accessibility}

キーボードと狭い画面でも試します。プレビューが応答しない場合はデモをリセットします。[コンポーネント一覧](index.md)

## 運用の詳細 {#operational-details}

読み込み中も選択項目を渡すとラベルを表示でき、不在なら生のモデル値を表示します。`search` は所有者の任意の遠隔検索へ query を通知し、内部はラベル・値の両方を照合します。矢印/Home/End は有効項目を移動し Enter が選択します。`allowCustom` の確定は前後空白を除き、Escape は編集を取り消します。未取得 ID・無効行・独自値も試してください。

## 運用の詳細 {#keyboard-contract}

[キーボード・dialog 例外・tooltip の命名](../i18n-accessibility.md#operational-details)を確認し、閉じられない dialog・unmount 草稿を含め全体の初期・復帰 focus を試してください。

## 実行されるソース {#source}

<<< @/../examples/selects.vue

## API {#api}

<!--@include: @/../.generated/components/selects.ja.md-->
