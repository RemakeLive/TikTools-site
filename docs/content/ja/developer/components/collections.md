---
title: "リストとテーブル"
docId: "developer.components.collections"
translationKey: "developer.components.collections"
locale: "ja"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fc5444b035386095310ebdee2a871812570bfbabb062e34d3ac0e70670b2c333"
translationRevision: "81ab5986ae06207801f44fe51c8427a38ea06207fb87f5db5028c49768509814"
---

# リストとテーブル {#lists-and-tables}

<span id="purpose"></span>

安定したキーを選び、キーボードかポインターでレコードを操作します。並べ替えはモデルを変更し、所有側が順序付きの行を渡します。

## サンプルを試す {#example}

行を選んで **#** 列で並べ替えます。リストと表で同じ項目が選択されたままか確認します。

<DemoFrame scenario="settings" locale="ja" route="/components/collections" title="リストとテーブルのサンプル" />

## アクセシビリティと対処 {#accessibility}

キーボードと狭い画面でも試します。プレビューが応答しない場合はデモをリセットします。[コンポーネント一覧](index.md)

## 運用の詳細 {#operational-details}

実行例は親に状態を置きます。表は sort model と computed で 3 行を並べ替え、見出し操作でも選択 ID を保持します。タブの草稿は key 付き子の外に保存し、入力・切り替え・復帰しても残ります。タブ・ダイアログ自体は草稿を永続化しません。親状態・常時 mount・KeepAlive を意図して選びます。

## 実行されるソース {#source}

<<< @/../examples/collections.vue

## API {#api}

<!--@include: @/../.generated/components/collections.ja.md-->
