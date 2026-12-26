---
title: "OBS 用のオーバーレイを準備する"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "ja"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8c032f3de1871b5f2cc115dd2666057574ea3394d70ea815ab3eb0410e749540"
translationRevision: "504dc6049720834602e318aa2ac392581d949e2a31c13f69135b887c505d78e1"
order: 10
---

# OBS 用のオーバーレイを準備する {#prepare-overlays-for-obs}

## OBS {#goal-and-prerequisites}

Bun と Node.js 22 以降を用意し、プロジェクトのフォルダーで次のコマンドを実行します。ターミナルを開いたままにすると、4 秒ごとに模擬ギフトが表示されます。

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.1.2/tiktools-overlay-sdk-0.1.2.tgz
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

[Overlay SDK 0.1.2](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.1.2/overlay-sdk)
