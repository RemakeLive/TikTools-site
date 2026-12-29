---
title: "RemakeLive Studio Overlay SDK"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "ja"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "5bccf080ae076461cda29dff5eaede0dc69a74489c41c25ae3d32526bb08e7d0"
translationRevision: "7e0cfaf12b2a11fbdaf2e961b31737415bebb1ef7150cbb24177f3e0631bcdc4"
order: 170
---

# RemakeLive Studio Overlay SDK {#overlay-sdk}

## ブラウザソース {#goal-and-prerequisites}

Bun と Node.js 22 以降を用意し、プロジェクトのフォルダーで次のコマンドを実行します。ターミナルを開いたままにすると、4 秒ごとに模擬ギフトが表示されます。

```sh
bun add https://github.com/RemakeLive/remakelive-studio-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

同じパソコンの配信ソフトでブラウザソースを追加し、ローカルのオーバーレイ SDK が発行する非公開 URL を入力します。URL は共有しないでください。

[配信ソフトでブラウザソースを設定する](../user/overlays/index.md)

<GuideWalkthrough ids="webStageAlerts" />

## LIVE {#design-and-preview}

LIVE イベントを受け取るには <kbd>Ctrl</kbd> + <kbd>C</kbd> でデモを停止します。RemakeLive Studio でアカウントを接続し、CLI に PATH を通して次のコマンドを実行します。

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

何も表示されない場合はターミナルとデモを確認します。再起動のたびに非公開 URL が変わるので各ソースの設定を更新します。テンプレートは別途バックアップしてください。

## WebView {#webview}

信頼できる WebView は `detail` に `live.event` を入れた CustomEvent `tiktools:overlay` を送信できます。表示用の項目を Stage Engine に渡し、画面を閉じるときに購読を解除します。

```ts
import { connectOverlay, webViewSource } from '@tiktools/overlay-sdk'

const stop = connectOverlay(webViewSource(window), (signal) => {
  player.signal(signal.name, signal.data, signal.id)
})
window.addEventListener('pagehide', stop, { once: true })
```

## 型付きコマンドとコールバック {#typed-commands}

UI とホストで契約を共有します。TypeScript は引数、戻り値、購読コールバックを推論します。パッケージには型宣言とソースへのマップが含まれます。無効な値にはデコーダーが undefined を返します。

```sh
bun add https://github.com/RemakeLive/remakelive-studio-plugin-sdk/releases/download/plugin-sdk-v4.1.0/tiktools-plugin-sdk-4.1.0.tgz
```

```ts
import { command, definePluginApi } from '@tiktools/plugin-sdk/web'

const text = (x: unknown) => typeof x === 'string' && x.length < 80 ? x : undefined
const api = definePluginApi({
  commands: { greet: command(text, text) },
  events: { changed: text },
})
const { port1, port2 } = new MessageChannel()
const host = api.serve(port1, { greet: name => 'Hello ' + name })
const client = api.connect(port2)
const off = client.on('changed', value => console.log(value))
host.emit('changed', 'Luna')
await client.call('greet', 'Luna')
off()
client.dispose()
host.dispose()
```

インスタンスごとに専用チャネルを使います。ポートを受け入れる前にパッケージとフレームを確認し、対応するコマンドだけを登録します。Web はデスクトップの権限を継承しません。

## Cloud {#use-the-cloud-library}

ローカルプロキシは読み取り専用です。SDK は履歴と重複 ID を除外します。将来の Cloud プロバイダーは独自の権限確認を行う `OverlaySource` を実装できます。現時点では Cloud 配信は利用できません。

[Overlay SDK 0.2.0](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
