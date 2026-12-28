---
title: "実行時変数の再利用と変更の確認"
docId: "user.automations.variables"
translationKey: "user.automations.variables"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e98f6217a2fb46322aa22f433059faa3aef32c2cc4b0750ec0c92257b363d9a5"
translationRevision: "e5678c040ebf17ecf8948d2eeff3f10f8561d2a77cca516d335daf87ddfcec18"
order: 40
---

# 実行時変数の再利用と変更の確認 {#reuse-and-review-runtime-variables}

## ここで試す {#goal-and-prerequisites}

**自動化** → **変数**

<DemoFrame scenario="automation" locale="ja" panel="automation" title="自動化ワークスペースを試す" />

## ローカル値を保存する {#save-a-local-value}

<TourFrame id="automationVariables" locale="ja" title="インタラクティブガイド: オートメーション:変数" />

<DocSteps>

1. **グローバル変数を追加** → `showLabel` → `夜の配信` → **グローバル変数を保存**
2. **アクション** → **メッセージをログに記録** → **+** → **変数を挿入**

</DocSteps>

```text
{{ globals.showLabel }}: {{ event.user.uniqueId }}
```

ログだけのアクションをテストして展開後のテキストを確認します。`showLabel` を変更して保存し、もう一度テストします。テンプレートを再インポートしなくても既存アクションは更新された値を使えます。

<details>
<summary>キーと型</summary>

`showLabel` という変数を追加します。キーは英字かアンダースコアで始め、英数字、ドット、アンダースコア、ハイフンを含められます。上限は `64` 文字です。キーの重複を避けます。

型付き編集が利用できる場合、テキストを選び `夜の配信` と入力します。他に数値、真偽値、リスト、シークレットを利用できます。リストは `["赤", "青"]` などの文字列の JSON 配列です。

</details>

<details>
<summary>パラメーターとキャプチャ</summary>

テンプレートの `params` は適用時に置換され、`globals` は実行時に読まれます。存在しない実行時キーは空文字になるため、送信先や識別子で使う前に綴りを確認してください。イベントのパスは各フィールドの変数候補からトリガーに合うものを選びます。

条件は一致ごとの値を公開することもできます。フィルターがキャプチャエイリアスを宣言すると、それを満たした値はイベントのアクションのレンダリング中に <code v-pre>{{ match.&lt;alias&gt; }}</code>（エイリアスがなければ <code v-pre>{{ match.&lt;位置&gt; }}</code>）として使えます。例えば、コメントへの「で始まる」条件に `prefix` というエイリアスを付けると、ログアクションで <code v-pre>{{ match.prefix }}</code> を出力できます。キャプチャは上限付きのプレーンテキストで、実際に一致したフィルターと代替だけが生成し、クールダウンキーは変わりません。

</details>

## Cloud の変更は別途確認する {#review-cloud-changes-separately}

シークレットや送信禁止の値は比較でマスクされ、この経路では送信できません。制限を回避するためにシークレットを通常テキストに変えないでください。

## うまくいかない場合 {#expected-result-status-and-recovery}

ローカル変数と、ホスト機能に応じた確認付き共有を利用できます。ローカル保存で自動アップロードは行われません。不正なキー、型に合わない値、古いリビジョンでは保存できません。強調された欄を修正するか、再読み込みしてから再試行します。アカウントの問題は [Cloud アカウント](../cloud/account.md)、比較の動作は [変更](../cloud/changes.md) を参照してください。

## コマンドライン操作 {#command-line-operations}

<details>
<summary>コマンドとオプションを表示</summary>

[完全なコマンドリファレンス](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-globals.ja.md-->

</details>
