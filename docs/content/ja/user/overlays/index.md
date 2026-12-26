---
title: "OBS 用のオーバーレイを準備する"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "ja"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f331ca5fd66d3d61117dce139ba5ceb302e6cd11606fe3edf50fa92e9e579e61"
translationRevision: "e3b48eedb39f90c242f0949c8c31d8252a73d48ca9f34e65914cda65ffddfed4"
order: 10
---

# OBS 用のオーバーレイを準備する {#prepare-overlays-for-obs}

## デモでアラートを試す {#demo-alerts}

デモでは **Stage Alerts** が自動で検証され、読み込まれます。**クイックテンプレート** で Vue コンポーネントを編集し、**一度実行** を押します。隔離されたプレビューには `text` でメッセージ、`kind` で翻訳されたラベル、`event` でイベント識別子が渡されます。信頼できるスクリプトのみ実行してください。再読み込みすると下書きは消えます。

**プロジェクトを保存** を押し、**フルエディター** のプロジェクトメニューから `stage-alert.json` を開きます。再生、画像、サウンドの設定はサイドバーの **Stage Alerts** で行います。**Play preview** で確認し、**Save document** でサンプルイベントに適用します。トップページでも音声を有効にしてください。

## アラートをデスクトップに移す {#stage-transfer}

再読み込みする前に **Move this document → Export JSON** で画像を含むファイルを書き出し、ドキュメント ID を控えてください。

デスクトップのプラグイン一覧で `RemakeLive/plugins-example-tiktools` を検索し、`tiktools.stage-alerts` を選択します。ダウンロードしたファイルからもインストールできます。

TikTools 4.8.0-alpha.4 用の [Stage Alerts 0.4.0](https://github.com/RemakeLive/plugins-example-tiktools/releases/tag/stage-alerts-v0.4.0) をダウンロードします。この追加プラグインは未署名です。配布元と SHA-256 を確認し、**プラグイン**で `.plugin` ファイルを確認してください。有効化して **Stage Alerts** を開きます。同じ ID を入力して **Move this document → Open JSON** を選び、下書きを確認して **Save document** を押します。

**オートメーション**でプラグインのテンプレートからギフト、フォロー、チャット、ランキング優勝のルールを作成します。同じ ID を指定してイベントとアクションを有効にし、表示中はプラグインの画面を開いたままにしてください。

## OBS {#goal-and-prerequisites}

Bun と Node.js 22 以降を用意し、プロジェクトのフォルダーで次のコマンドを実行します。ターミナルを開いたままにすると、4 秒ごとに模擬ギフトが表示されます。

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

同じパソコンの OBS でブラウザソースを追加し、ローカルのオーバーレイ SDK が発行する非公開 URL を入力します。URL は共有しないでください。

## LIVE {#design-and-preview}

LIVE イベントを受け取るには Ctrl+C でデモを停止します。TikTools でアカウントを接続し、CLI に PATH を通して次のコマンドを実行します。

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

何も表示されない場合はターミナルとデモを確認します。再起動のたびに非公開 URL が変わるので OBS の設定を更新します。テンプレートは別途バックアップしてください。

## Cloud {#use-the-cloud-library}

ローカルプロキシは読み取り専用です。SDK は履歴と重複 ID を除外します。将来の Cloud プロバイダーは独自の権限確認を行う `OverlaySource` を実装できます。現時点では Cloud 配信は利用できません。

[Overlay SDK 0.2.0](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
