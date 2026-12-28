---
title: "JSON 表示と差分"
docId: "developer.components.json"
translationKey: "developer.components.json"
locale: "ja"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "06949811040a896616691add1488b3fe1a68f17f662697fe3b80f9effc374d65"
translationRevision: "05f9258dac9c8f20334e7b3660c480c310640167465d3b1e4a138664f9e06b50"
---

# JSON 表示と差分 {#json-view-and-diff}

<span id="purpose"></span>

サイズを制限した JSON をコードかツリーで調べ、変更を比較します。値はエスケープされ、大きな文書は通知付きで省略されます。

## サンプルを試す {#example}

ツリーで `enabled` を探します。差分で `false` が `true` に変わり、`title` は同じか確認します。

<DemoFrame scenario="settings" locale="ja" route="/components/json" title="JSON 表示と差分のサンプル" />

## アクセシビリティと対処 {#accessibility}

キーボードと狭い画面でも試します。プレビューが応答しない場合はデモをリセットします。[コンポーネント一覧](index.md)

## 実行されるソース {#source}

<<< @/../examples/json.vue

## API {#api}

<!--@include: @/../.generated/components/json.ja.md-->
