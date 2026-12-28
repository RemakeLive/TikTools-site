---
title: "自動化を整理する"
docId: "user.automations.index"
translationKey: "user.automations.index"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "1f8f6670792c055a2c33aa6693f40becd471405937ab612a36c300dadf4daffe"
translationRevision: "dd9e9a3f956414a0bd1f62c0217cefce9e2a440f9f757bece79f0e2ea725f7f3"
order: 10
---

# 自動化を整理する {#organize-automations}

## ここで試す {#goal-and-prerequisites}

**自動化** → [最初のログ記録ルール](first-rule.md)

<DemoFrame scenario="automation" locale="ja" panel="automation" title="自動化ワークスペースを試す" />

## ライブラリの仕組み {#understand-the-library}

| 試す操作 | 開く画面 |
| --- | --- |
| **アクション** | **メッセージをログに記録** |
| **イベント** | **コメントされたとき** → `core.log` |
| **変数** | [変数](variables.md) |
| [LIVE 接続](../live/connections.md) | **最近の実行** |

架空のデータを使い、テストには `core.log` だけを紐付けます。音声、HTTP、プラグインでは実際に処理が行われます。

<TourFrame id="automationFilters" locale="ja" title="インタラクティブガイド: フィルタと条件" />

<TourFrame id="automationCooldowns" locale="ja" title="インタラクティブガイド: クールダウンとモード" />

<DocSteps>

1. **自動化** を開き、編集前にアクティブなプロファイルを確認します。
2. 現在のホストが対応するトリガーを選び、フィールド選択から対応するフィルターを追加します。複数条件は一致範囲を絞りますが、受信ペイロードは変更しません。
3. クールダウンと適用範囲を設定します。全体のクールダウンは全視聴者を通じてルールを制限し、ユーザー別では視聴者ごとに管理します。
4. 目的のアクションを順に関連付けます。通常モードは選んだ一覧を実行し、ランダムモードはその中から1つ選びます。
5. 保存して表示された定義の変更を確認し、実行するレコードを明示的に有効にします。履歴でアクション名、結果、エラーを確認します。

</DocSteps>

## 実行を確認 {#expected-result-and-status}

使用中のプロファイルで両方のスイッチを確認し、プラグインを有効にしてからトリガーを選択します。

**変更** → [ローカルの基準との比較](../cloud/changes.md)

## うまくいかない場合 {#recovery}

実行されない場合は、アクティブなプロファイル、有効状態、トリガー、フィルター、クールダウン、欠けたアクションの順に確認します。リビジョンが競合したら、現在の保存済み定義を読み直して再確認します。他の人の更新を無条件に上書きしないでください。大きな変更の前に、正常な[プロファイル](templates.md) をエクスポートします。

## 詳細と制限 {#operational-details}

取り込み・切り替え前に[経路ごとの有効化規則](templates.md#operational-details)を読みます。個別に無効化した項目も再び有効になる場合があります。cooldown はメモリ内で最大 24 時間、uniqueId 不在の視聴者は匿名範囲を共有します。保持キー 8,192 件で表を空にするため、過負荷や再起動で追加実行が起こり得ます。永続 quota・replay 保証ではありません。

<details>
<summary>フィルターとキャプチャ</summary>

すべての比較で単一の値の代わりに値のリストを指定できます。既定の結合は「いずれか」で、少なくとも1つの値が一致すれば条件を満たします。すべての値の一致が必要な場合は量指定子を「すべて」に変更します。「ではない」の場合は「どれでもない」と読みます。条件にはキャプチャエイリアスも付けられ、勝った値はアクションテンプレートで <code v-pre>{{ match.&lt;alias&gt; }}</code>（エイリアスがなければ <code v-pre>{{ match.&lt;位置&gt; }}</code>）として使えます。常に必須の条件の下に、最大4つの**代替**を追加できます。各グループ内の条件はすべて満たす必要があり、いずれか1つのグループが満たされればイベントは発火します。

</details>

## コマンドライン操作 {#command-line-operations}

<details>
<summary>コマンドとオプションを表示</summary>

[完全なコマンドリファレンス](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-automation.ja.md-->

<!--@include: @/../.generated/cli-domain-workflow.ja.md-->

</details>
