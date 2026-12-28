---
title: "プラグインをインストール・管理する"
docId: "user.plugins.index"
translationKey: "user.plugins.index"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "41c4fc9116e2cb89faad394c5ec1bf43e808e07ee91d10fc09327ff90100e6a7"
translationRevision: "ed0a456a6d6ba32279957e27fbd5e5ac8249680a93cd25d5071ff883d1de1046"
order: 10
---

# プラグインをインストール・管理する {#install-and-manage-plugins}

## ここで試す {#goal-and-prerequisites}

| 試す操作 | 開く画面 |
| --- | --- |
| ブラウザー | [音声とチャット管理のプラグイン](../web-app.md#actions) · [OBS 用の Stage Alerts をインストール](../web-app.md#stage) |
| デスクトップ | **プラグイン** → **探す** |
| **自動化** | [自動化](../automations/templates.md) |

<TourFrame id="plugin" locale="ja" title="デモ: プラグイン" />

## 有効化前に確認する {#review-before-enabling}

ネイティブプラグインは端末でコードを実行します。インストール前に発行元、実行環境、互換性、署名、権限を確認します。

<DocSteps>

1. **プラグイン** → **探す** → `hotkeys`
2. **インストール** → ジョブ結果を待ちます。
3. プラグインの**設定**または**接続**を開き、専用欄にサービスのアドレスと認証情報を入力します。接続テストがあれば実行します。
4. 有効化後、アクション種別やページの表示を確認します。強力な外部アクションを結び付ける前に、範囲を絞った[ログ記録ルール](../automations/first-rule.md) を作ります。

</DocSteps>

<TourFrame id="pluginSetup" locale="ja" title="インタラクティブガイド: プラグインを設定" />

## プラグインの更新方法を選ぶ {#choose-how-plugins-update}

**プラグイン** → **環境設定**

| 設定 | 例 |
| --- | --- |
| **チャンネル** | **安定版** / **ベータ版** |
| **自動更新** | **通知する** |
| **確認間隔** | `24 h` (1–168 h) |
| **ローカルパッケージのインストールを許可** | `.plugin` |
| **バージョン** | **このバージョンに固定** |

<details>
<summary>その他のオプション</summary>

**自動更新** は **確認しない**、**通知する**、**修正を自動インストール**、**修正と新機能を自動インストール** のいずれかです。

レジストリからインストールした個別のプラグインの既定値を上書きするには、その詳細を開いて **バージョン** に進み、そのプラグイン専用のチャンネルと自動更新を変更するか、**このバージョンに固定** を選んで更新を止めます。同じ操作は `tiktools plugin policy`、`plugin pin`、`plugin unpin` でも行えます。新しい権限やメジャーバージョンが必要な更新は、設定にかかわらず必ず確認を待ちます。

</details>

## サーバー接続と Cloud Webhook {#server-connections-and-cloud-webhooks}

**接続** → **サーバー接続** → **サーバー**

サーバーを選び、接続設定を編集します。テストがある場合は実行します。

<details>
<summary>Webhook</summary>

[Cloud サインイン](../cloud/account.md) → **接続** → **Webhook**

1. 1〜120 文字の接続名を入力し、**Webhookを作成** を選びます。
2. 配信先アドレスと署名シークレットを今すぐコピーします。シークレットは一度しか表示されないため、**シークレットをコピー** を使い、外部サービスが署名シークレットを保管する場所に保存してから **完了** を選びます。
3. 各接続には **有効** か **失効** が表示されます。**イベント** は最近受信した配信を一覧し、**切断**（続けて **切断を確定**）で失効させます。

</details>

## 見つかるかもしれないプラグイン {#plugins-you-may-find}

<details>
<summary>Hotkeys · Minecraft · PEAK · R.E.P.O. · Sonora · Text Intelligence</summary>

| プラグイン | できること | 設定のメモ |
| --- | --- | --- |
| Hotkeys (`hotkeys`) | グローバルショートカットとキー列のイベント（`hotkey.pressed`）を発行し、オートメーションのトリガーにできます。リスナーの状態は `hotkey.status` として報告されます。 | デスクトップ専用です。ネイティブアドオンを使うため、有効化前に信頼レベルを確認してください。 |
| Minecraft Server (`minecraft.server`) | CommandAPI モッド経由でローカルの Minecraft サーバーを操作します。アイテムの付与、モブのスポーン、エフェクトの適用、天候の変更、メッセージ送信、コマンド実行が可能です。 | **サーバー URL** を設定します。ゲーム内で固定しない限り、ポートは Minecraft の起動ごとに変わります。接続プローブはないので、アクションのテストを使います。 |
| PEAK Game (`peak.game`) | ローカルの PEAKapi 経由で PEAK を操作します。アイテム、エンティティ、ハザードをスポーンし、API が作成したものを消去します。 | PEAK を BepInEx と PEAKapi で一度起動し、接続ページの **自動で接続** でトークンをインポートします。 |
| R.E.P.O. Game (`repo.game`) | ローカルの REST API 経由で R.E.P.O. を操作します。敵、アイテム、貴重品、アップグレードをスポーンし、プレイヤーを回復・蘇生し、API がスポーンした敵を消去します。 | R.E.P.O. を REPOapi で一度起動し、接続ページの **自動で接続** を使います。 |
| Sonora (`sonora`) | 実行中の Sonora ミュージックプレーヤーを操作します。検索して再生、検索してキューに追加、再生、一時停止、次へ、前へができます。 | ソケットパスを空のままにすると、プレーヤーの既定の制御ソケットを使います。 |
| Text Intelligence (`textintel`) | オートメーションのフィルターが動く前に、ローカルエンジンでチャットのコメントと視聴者名を解析する前置フィルタープロセッサーです。注釈は `event.intel` に入り、元のフィールドは変更されません。 | 解析対象は設定で選びます。解析に失敗した場合は、元のイベントがそのまま通過します。 |

</details>

## 結果を確認 {#expected-result-and-status}

**自動化** → **アクション** → **新規アクション…** → [ログ記録ルール](../automations/first-rule.md)

## うまくいかない場合 {#recovery}

失敗時はジョブのエラーから互換性、署名、ランタイム、取得の問題を読みます。エラーを消すために検証を弱めないでください。更新後の問題では保持版を確認し、可能ならロールバックします。無効化・削除前に依存する自動化を確認し、プラグインのデータと設定を[バックアップ](../preferences/backups.md) します。

## コマンドライン操作 {#command-line-operations}

<details>
<summary>コマンドとオプションを表示</summary>

[完全なコマンドリファレンス](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-plugin.ja.md-->

<!--@include: @/../.generated/cli-domain-registry.ja.md-->

<!--@include: @/../.generated/cli-domain-processor.ja.md-->

</details>
