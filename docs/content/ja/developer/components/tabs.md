---
title: "タブとツールバー"
docId: "developer.components.tabs"
translationKey: "developer.components.tabs"
locale: "ja"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "0ba4f7df9a5e1ce6eb584b7ee98c74e465c62950e4fd083ec7c5b0b975792f0f"
translationRevision: "169ca142fba75e4a0b4350c609cd8a61b559f72ba4147af5fe685df7a0f95dd1"
---

# タブとツールバー {#tabs-and-toolbars}

<span id="purpose"></span>

下書きを失わず関連画面を切り替えます。タブのグループにアクセシブルなラベルを付け、ツールバーのコマンドをキーボードで操作できるようにします。

## サンプルを試す {#example}

各タブに別の下書きを入力します。最初のタブに戻り、入力内容が残っているか確認します。

<DemoFrame scenario="settings" locale="ja" route="/components/tabs" title="タブとツールバーのサンプル" />

## アクセシビリティと対処 {#accessibility}

キーボードと狭い画面でも試します。プレビューが応答しない場合はデモをリセットします。[コンポーネント一覧](index.md)

## 運用の詳細 {#operational-details}

実行例は親に状態を置きます。表は sort model と computed で 3 行を並べ替え、見出し操作でも選択 ID を保持します。タブの草稿は key 付き子の外に保存し、入力・切り替え・復帰しても残ります。タブ・ダイアログ自体は草稿を永続化しません。親状態・常時 mount・KeepAlive を意図して選びます。

## 運用の詳細 {#keyboard-contract}

[キーボード・dialog 例外・tooltip の命名](../i18n-accessibility.md#operational-details)を確認し、閉じられない dialog・unmount 草稿を含め全体の初期・復帰 focus を試してください。

## 実行されるソース {#source}

<<< @/../examples/tabs.vue

## API {#api}

<!--@include: @/../.generated/components/tabs.ja.md-->
