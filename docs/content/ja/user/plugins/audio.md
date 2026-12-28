---
title: "効果音と読み上げを設定する"
docId: "user.plugins.audio"
translationKey: "user.plugins.audio"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "3c5d90feef0e789743684eb0541cfc22b343eb138cd247dfe1b74fcb8b286e9e"
translationRevision: "78e21c98ed870820ac03b6ee0f75e575c19a87ea3d11ea7459f3f54cf2359ae1"
order: 20
---

# 効果音と読み上げを設定する {#set-up-sounds-and-speech}

## ここで試す {#goal-and-prerequisites}

| 試す操作 | 開く画面 |
| --- | --- |
| ブラウザー · TTS | [ブラウザーで RemakeLive Studio を使う](../web-app.md#actions) |
| デスクトップ | **自動化** → **アクション** → **新規アクション…** |

<TourFrame id="automationActionMedia" locale="ja" title="インタラクティブガイド: オーバーレイと音声アクション" />

## ローカル音声を試す {#test-a-local-sound}

| 設定 | 例 |
| --- | --- |
| **アクション** | サウンドを再生 · `audio.play` |
| 音量 | `0.2` (0–1) |
| 重複 | `drop` |

<DocSteps>

1. ローカルの音声ファイルを選び、小さい音量から始めます。
2. 保存して設定を読み、**テストを実行** を選びます。このテストでは実際に音が鳴ることがあります。
3. 目的の機器で聞きます。ローカル再生が成功してから、控えめな[フィルターとクールダウン](../automations/recipes.md) を持つイベントに関連付けます。

</DocSteps>

<details>
<summary>その他のオプション</summary>

重複時の方針を選びます。`allow` は同時再生、`restart` は最初から再生、`drop` は再生中の新しい要求を無視します。

アクションはパスに基づくメディア参照を保持し、音声ファイルを DB にコピーしません。ファイルをそのパスに保ち、移行やバックアップでは別途含めてください。

</details>

## 任意の読み上げ機能を設定する {#configure-optional-speech}

<TourFrame id="automationActionTts" locale="ja" title="インタラクティブガイド: 音声アクション (TTS)" />

<DocSteps>

1. [プラグイン](index.md) → TTS
2. サービス URL を確認し、必要に応じてログインします。一覧からプロバイダー、言語、音声を選択します。
3. `こんにちは、ルナ` → **テスト**

</DocSteps>

<details>
<summary>SonicBoom</summary>

SonicBoom では合成、再生受付、聞こえるまでの完了は別の結果です。待機列への追加や開始応答だけでは、人が聞けたことは確認できません。クローン音声はチャットの到着より遅い場合があるため、待機列・飽和の診断を確認し、イベント受付数を制限します。

</details>

## うまくいかない場合 {#expected-result-status-and-recovery}

- 無音の場合はパス、音量、出力機器を確認します。
- TTS のサービスと音声一覧を確認します。報告には個人情報やトークンを含めません。
- **最近の実行** → [診断](../preferences/troubleshooting.md)

## コマンドライン操作 {#command-line-operations}

<details>
<summary>コマンドとオプションを表示</summary>

[完全なコマンドリファレンス](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-media.ja.md-->

</details>
