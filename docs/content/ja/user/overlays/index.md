---
title: "OBS 用のオーバーレイを準備する"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "ja"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ffaf1f8dc8fc3a6ed21fe6031a53ec9004858719e313977e3a7d375e8cb69a07"
translationRevision: "813eebda4e2bd1ab5163d54321b363907f5af524053f30863022e35ba784f3fb"
order: 10
---

# OBS 用のオーバーレイを準備する {#prepare-overlays-for-obs}

## デモでアラートを試す {#demo-alerts}

[最初の LIVE 接続](../first-live.md) → **接続** → **Stage Alerts** → **インストール**

<DocSteps>

1. 架空の名前を入力し、**接続**を押します。**アラートを試す**で **Stage Alerts** の内容を確認してインストールします。ギフト、フォロー、チャット、ランキング優勝からイベントを選び、メッセージと再生時間を設定します。**再生**を押すとプロジェクトが作成され、Stage Engine と画面に重ねて表示するプレビューに同じ 3D カードが表示されます。
2. シーンを選んで**テスト**を押すと、そのシーンを 1 回再生できます。デモのイベントに反応させるには**受信**をオンにします。各プロジェクトには `main` や `overlay-2` などの固有の ID があり、初期状態では受信はオフです。

</DocSteps>

<details>
<summary>その他のオプション</summary>

デモを表示すると、仮想カーソルが接続、ローカルパッケージのインストール、アラート再生まで進めます。操作すると一時的に止まり、数秒後に再開します。一時停止で停止できます。視差効果を減らしている場合は ▶ で開始します。

単独で開いたデモで**ローカルURLをコピー**を押し、同じブラウザープロファイルの 2 つのタブでリンクを開きます。デモを開いたまま、選択したシーンをもう一度テストすると両方のタブで再生されます。2 つ目のタブを開いても、最初のタブの再生は中断されません。デモのプレビューを 1 つのプロジェクトに絞るには、ドキュメント ID を入力します。

Vue レイヤーを試すには、**コンポーネントをコピー**を押します。**オートメーション → クイックテンプレート**に信頼できるコンポーネントを貼り付け、**一度実行**を押します。プレビューはボタンを押したときだけ実行されます。

</details>

## アラートをデスクトップに移す {#stage-transfer}

[ローカル作業のバックアップと復元](../preferences/backups.md) → **プラグイン** → **Stage Alerts**

[ウェブ版 Stage Alerts](../web-app.md#stage) で 3D カードを選び、**新規** の横にある **デスクトップ用 JSON** のダウンロードアイコンを押します。現在の下書きがデスクトッププラグイン用に書き出されます。Stage Studio は別の形式を使います。

<DocSteps>

1. [Stage Alerts 0.7.2](https://github.com/RemakeLive/remakelive-studio-plugins/releases/tag/stage-alerts-v0.7.2) から [tiktools.stage-alerts-0.7.2.plugin](https://github.com/RemakeLive/remakelive-studio-plugins/releases/download/stage-alerts-v0.7.2/tiktools.stage-alerts-0.7.2.plugin) をダウンロードします。デスクトップ版のプラグインは未署名です。配布元を確認し、ファイルの SHA-256 が [SHA256SUMS.txt](https://github.com/RemakeLive/remakelive-studio-plugins/releases/download/stage-alerts-v0.7.2/SHA256SUMS.txt) の値と一致することを確認してから、**プラグイン**でインストールします。`.tgz` はウェブ版のビルド用です。
2. **Stage Alerts** を有効にします。対応するプロジェクトを開くか、**New project** を選んで **Target document** にファイル内の ID を正確に入力します。**Move this document → Open JSON** から読み込み、**Play preview** で確認して **Save document** で保存します。
3. **オートメーション**でギフト、フォロー、チャット、ランキング優勝のいずれかのテンプレートを選びます。同じ ID を入力し、アクションでメッセージと再生時間を設定して、イベントとアクションの両方を有効にします。新しいテンプレートでは、視聴者のニックネームがあれば表示されます。アラートを受信するには、保存したプロジェクトをプラグインのタブで開いたままにしてください。

</DocSteps>

## OBS {#goal-and-prerequisites}

| 試す操作 | 開く画面 |
| --- | --- |
| ブラウザー | [ブラウザーで RemakeLive Studio を使う](../web-app.md#stage) → Stage Alerts → OBS |
| デスクトップ | Overlay SDK → OBS |

OBS にブラウザソースを追加するには、ローカルのオーバーレイ SDK を使います。Bun と Node.js 22 以降を用意し、プロジェクトのフォルダーで次のコマンドを実行します。ターミナルを開いたままにすると、4 秒ごとにテスト用ギフトが表示されます。

```sh
bun add https://github.com/RemakeLive/remakelive-studio-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

同じパソコンの OBS でブラウザソースを追加し、ローカルのオーバーレイ SDK が発行する非公開 URL を入力します。URL は共有しないでください。

## LIVE {#design-and-preview}

LIVE イベントを受け取るには、Ctrl+C でテストを停止し、デスクトップ版の RemakeLive Studio でチャンネルに接続します。CLI に PATH を通して次のコマンドを実行します。

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

何も表示されない場合はターミナルとデモを確認します。再起動のたびに非公開 URL が変わるので OBS の設定を更新します。テンプレートは別途バックアップしてください。

ローカルプロキシは読み取り専用です。SDK は履歴と重複 ID を除外します。

[Overlay SDK 0.2.0](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)

クラウドを使わずに 3D カードやテロップを表示する場合は、[Stage のローカルプレーヤーの設定手順](https://github.com/RemakeLive/remakelive-studio/blob/remake/scripts/dev/stage-local.md) に従います。remakelive-studio のリポジトリで、ダウンロードしたオーバーレイを指定して `scripts/dev/stage-local.ts` を実行します。プレーヤーは自動化ルールとは独立して、LIVE の新着イベントを直接受信します。

## Cloud {#use-the-cloud-library}

[ブラウザーで Stage Alerts を開き](../web-app.md#stage)、3D カードかテロップを選び、専用の非公開 URL を OBS のブラウザーソースに貼り付けます。ウェブアプリを開いたまま配信前にテストします。
