---
title: "ボタンとアクション"
docId: "developer.components.buttons"
translationKey: "developer.components.buttons"
locale: "ja"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "034c07a752d632c374b7c1d5a096ce0d3a0070dd25f5a60f985acf9a3e640afd"
translationRevision: "c134dddd54827cff8acfd7b91fd6840c8cdd45c02a7d340e75e5fd2450ee6601"
---

# ボタンとアクション {#buttons-and-actions}

<span id="purpose"></span>

アクセシブルな名前を明確にしてアクションを公開します。現在の作業には primary、確認済みの破壊的操作には danger を使います。

## サンプルを試す {#example}

ボタンをクリックしてから <kbd>Enter</kbd> を押します。カウンターが 2 になったら、ボタンを無効にしてもう一度試します。

<DemoFrame scenario="settings" locale="ja" route="/components/buttons" title="ボタンとアクションのサンプル" />

## アクセシビリティと対処 {#accessibility}

キーボードと狭い画面でも試します。プレビューが応答しない場合はデモをリセットします。[コンポーネント一覧](index.md)

## 運用の詳細 {#keyboard-contract}

[キーボード・dialog 例外・tooltip の命名](../i18n-accessibility.md#operational-details)を確認し、閉じられない dialog・unmount 草稿を含め全体の初期・復帰 focus を試してください。

## 実行されるソース {#source}

<<< @/../examples/buttons.vue

## API {#api}

<!--@include: @/../.generated/components/buttons.ja.md-->
