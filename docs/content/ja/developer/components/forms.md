---
title: "フォーム"
docId: "developer.components.forms"
translationKey: "developer.components.forms"
locale: "ja"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "03012440d572ceb96a61ec06cc2830789e6836d4bb70f38c35898dddaa37856d"
translationRevision: "a74886c44fdb01c553504058d1463333f88a9ebd887acb65bb3e81d43bd57f33"
---

# フォーム {#forms}

<span id="purpose"></span>

ラベル、ヒント、エラーを実際の操作欄に関連付けます。フォーム行は自動の関連付けと、スコープ付き属性の明示指定に対応します。

## サンプルを試す {#example}

エラー状態で必須欄にフォーカスし、`controlAttrs` でエラーが入力欄に関連付けられているか確認します。

<DemoFrame scenario="settings" locale="ja" route="/components/forms" title="フォームのサンプル" />

## アクセシビリティと対処 {#accessibility}

キーボードと狭い画面でも試します。プレビューが応答しない場合はデモをリセットします。[コンポーネント一覧](index.md)

## 運用の詳細 {#operational-details}

`BaseSchemaForm` は JSON オブジェクトモデルを扱い、永続化はしません。schema・`uiHints.fields`・`fieldOptions`・`fieldErrors` と任意の `suggestionsFor`・`openMediaPicker` を渡します。`showIf:{key,equals,notEquals}` は条件表示、`advanced` は追加項目のグループです。動的候補の取得・選択保持は所有者が行い、エラーはフィールド名で渡します。実媒体には picker が必要です。例には条件 textarea/media とグループを含みます。値がモデルへ入っても保存時の domain・host 検証は必要です。

`BaseFormRow` は `group=true` 以外では input を 1 個推定します。default slot の `controlAttrs:{id,aria-describedby,aria-invalid,aria-required}` を実コントロールへ渡します。複数の場合は `group` と個別名を使い、同じ id を配布しません。共通説明・エラーはグループへ付きます。`useSplitAttrs` は class/style を外枠、他の属性・listener をコントロールへ渡します。File upload は 1 ファイルの設定サイズ・型を検証し、失敗時はモデルを空にしてエラーを出します。選択自体は遠隔送信ではありません。

## 実行されるソース {#source}

<<< @/../examples/forms.vue

## API {#api}

<!--@include: @/../.generated/components/forms.ja.md-->
