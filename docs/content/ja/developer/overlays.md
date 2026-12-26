---
title: "TikTools Overlay SDK"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "ja"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6fa9e11825f0f8a1c57dddbad9191da5f5859a11ef40904cadf11369d17458f8"
translationRevision: "13974ecb6ad472618735823cf9b7f217f957ba1602bdb22e189f3d4ba29ac286"
order: 170
---

# TikTools Overlay SDK {#overlay-sdk}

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

## WebView {#webview}

信頼できる WebView は `detail` に `live.event` を入れた CustomEvent `tiktools:overlay` を送信できます。表示用の項目を Stage Engine に渡し、画面を閉じるときに購読を解除します。

```ts
import { connectOverlay, webViewSource } from '@tiktools/overlay-sdk'

const stop = connectOverlay(webViewSource(window), (signal) => {
  player.signal(signal.name, signal.data, signal.id)
})
window.addEventListener('pagehide', stop, { once: true })
```

## Cloud {#use-the-cloud-library}

ローカルプロキシは読み取り専用です。SDK は履歴と重複 ID を除外します。将来の Cloud プロバイダーは独自の権限確認を行う `OverlaySource` を実装できます。現時点では Cloud 配信は利用できません。

[Overlay SDK 0.1.2](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.1.2/overlay-sdk)
