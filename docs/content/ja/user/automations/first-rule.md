---
title: "最初のログ記録ルールを作る"
docId: "user.automations.first-rule"
translationKey: "user.automations.first-rule"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "203cadf46b86f16b12a4208cefe8093d11b1dc688bb8792f303a3646cf154b69"
translationRevision: "015911a6e785376b2508d6d42e32a188036b5abaf1c5104fad9ffb55a0ec5d76"
order: 20
---

# 最初のログ記録ルールを作る {#create-your-first-logging-rule}

## ここで試す {#goal-and-prerequisites}

架空のデータを使い、テストには `core.log` だけを紐付けます。音声、HTTP、プラグインでは実際に処理が行われます。

[ウェブ版の挨拶ルール](../web-app.md#profile)

<DemoFrame scenario="automation" locale="ja" panel="automation" title="自動化エディターを操作する" />

## アクションを作る {#create-the-action}

<TourFrame id="automationActions" locale="ja" title="インタラクティブガイド: オートメーション:アクション" />

<DocSteps>

1. **自動化** → **アクション** → **新規アクション…** → **メッセージをログに記録** → `チャット確認`
2. 本文に次のテンプレートを貼り付け、保存してアクションを有効にします。

</DocSteps>

```text
チャット確認: {{ event.user.uniqueId }} の発言: {{ event.data.comment }}
```

## イベントを作る {#create-the-event}

<TourFrame id="automationEvents" locale="ja" title="インタラクティブガイド: オートメーション:イベント" />

<DocSteps>

1. **イベント** → **新規イベント** → `チャット確認イベント` → **コメントされたとき** → `チャット確認`
2. クールダウン → 10 s · 全体
3. **保存** → **イベントをテスト** → **ドライラン**
4. `event.data.command` → `eq` → `hello` → **保存** → 有効にする
5. **実際のチャットを確認します。** テストを許可された [LIVE](../live/connections.md) に接続します。[フィード](../live/feed.md) で新しい `!こんにちは` のチャットを確認し、クールダウン経過後に自動化の履歴を調べます。

</DocSteps>

## 実行を確認 {#expected-result-and-status}

**最近の実行**

| テスト入力 | ログ |
| --- | --- |
| `!hello` | `チャット確認: ana の発言: !hello` |
| `hello` | 一致なし |

## うまくいかない場合 {#recovery}

アクティブなプロファイル、アクションとイベントの有効状態、メッセージの一致、クールダウンの経過を確認してください。フィードにチャットが表示されただけでは、自動化が実行されたとは限りません。

終了後はイベントを無効にします。次に[ほかのルールを試してみましょう](recipes.md)。
