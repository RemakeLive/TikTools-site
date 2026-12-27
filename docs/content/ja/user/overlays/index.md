---
title: "OBS 用のオーバーレイを準備する"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "ja"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fb1a0227a545dd745121633446629b076aebc3900f2919fe982e45ae4898affb"
translationRevision: "a48e151c8ea55237edb3fbb4412cdb9300fc919d27ac291c049c8b7891c91431"
order: 10
---

# OBS 用のオーバーレイを準備する {#prepare-overlays-for-obs}

## デモでアラートを試す {#demo-alerts}

デモを表示すると、仮想カーソルが接続、ローカルパッケージのインストール、アラート再生まで進めます。操作すると一時的に止まり、数秒後に再開します。一時停止で停止できます。視差効果を減らしている場合は ▶ で開始します。

架空の名前を入力して接続を押し、アラートのテストで最初のアラートを作りましょう。 **Stage Alerts** を確認してインストールします。プラグインのタブでイベントを選び、メッセージと長さを調整して再生を押します。 **受信**をオンにすると架空のイベントが届きます。各プロジェクトは独立した ID を持ち、初期状態では受信しません。 エディターと画面上のアラートには同じ 3D テンプレートが使われます。

**コンポーネントをコピー**で選択した Vue レイヤーをコピーできます。再読み込み前に Ctrl/Cmd+S で保存します。単独のデモが開いている間、同じブラウザープロファイルの別タブでローカル URL を使えます。**オートメーション**の**クイックテンプレート**に信頼できる Vue コンポーネントを貼り付けて一度実行します。

## アラートをデスクトップに移す {#stage-transfer}

Stage Engine プロジェクトとデスクトップ設定は JSON 形式が異なります。同じ文書 ID でデスクトップのルールを作り直します。

デスクトップのプラグイン一覧で `RemakeLive/plugins-example-tiktools` を検索し、`tiktools.stage-alerts` を選択します。ダウンロードしたファイルからもインストールできます。

更新前にプロファイルをバックアップしてください。このアルファ版は手動でインストールします。自動更新は無効です。

TikTools [4.8.0-alpha.5](https://github.com/RemakeLive/TikTools-app/releases/tag/v4.8.0-alpha.5) 用の [Stage Alerts 0.4.0](https://github.com/RemakeLive/plugins-example-tiktools/releases/tag/stage-alerts-v0.4.0) をダウンロードします。この追加プラグインは未署名です。配布元と SHA-256 を確認し、**プラグイン**で `.plugin` ファイルを確認してください。有効化して **Stage Alerts** を開きます。 文書 ID を設定し、**Save document** を押します。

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
