---
title: "メニュー"
docId: "developer.components.menus"
translationKey: "developer.components.menus"
locale: "ja"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "d63613d38a102b6f2d1680a575b2ed36617931b212a5c1a9c2ae2c001b0ccab5"
translationRevision: "4e4aa50edea91c96cb3a4d5a776a06b8af66c8d0019a54848f67e8f985648dac"
---

# メニュー {#menus}

<span id="purpose"></span>

補助的なコマンドを起点に固定したメニューへまとめます。トリガーを利用可能に保ち、閉じた後にフォーカスを戻します。

## サンプルを試す {#example}

保存を選び、`save` が表示されるか確認します。もう一度メニューを開いて <kbd>Esc</kbd> を押します。

<DemoFrame scenario="settings" locale="ja" route="/components/menus" title="メニューのサンプル" />

## アクセシビリティと対処 {#accessibility}

キーボードと狭い画面でも試します。プレビューが応答しない場合はデモをリセットします。[コンポーネント一覧](index.md)

## 運用の詳細 {#keyboard-contract}

[キーボード・dialog 例外・tooltip の命名](../i18n-accessibility.md#operational-details)を確認し、閉じられない dialog・unmount 草稿を含め全体の初期・復帰 focus を試してください。

## 実行されるソース {#source}

<<< @/../examples/menus.vue

## API {#api}

<!--@include: @/../.generated/components/menus.ja.md-->
