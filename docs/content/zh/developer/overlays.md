---
title: "RemakeLive Studio Overlay SDK"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "zh"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "a27ea6af948709035acf68d10c502b2303d4d4bbdc5bf8328e36f0e521c59c8a"
translationRevision: "b6166abcf02f366a5d9b2889c10da642ad651d67a3b2b76706fcf3bfc761f140"
order: 170
---

# RemakeLive Studio Overlay SDK {#overlay-sdk}

## OBS {#goal-and-prerequisites}

安装 Bun 和 Node.js 22 或更高版本，在项目目录中运行以下命令。保持终端开启，每四秒会出现一个模拟礼物。

```sh
bun add https://github.com/RemakeLive/remakelive-studio-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

在同一台电脑上，将本地叠加层 SDK 生成的私密网址添加为 OBS 浏览器源。请勿分享该网址。

[在 OBS 设置浏览器源](../user/overlays/index.md)

<GuideWalkthrough ids="webStageAlerts" />

## LIVE {#design-and-preview}

要接收 LIVE 事件，请按 <kbd>Ctrl</kbd> + <kbd>C</kbd> 停止模拟，在 RemakeLive Studio 中连接账号，确保 CLI 位于 PATH 中，然后运行以下命令。

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

如果来源空白，请检查终端并测试模拟模式。每次重启都会生成新的私密网址，请在 OBS 中更新。请单独备份自定义模板。

## WebView {#webview}

可信的 WebView 可以发送 `tiktools:overlay` 自定义事件，将 `live.event` 信封放入 `detail`。把展示字段传给 Stage Engine，在视图关闭时取消订阅。

```ts
import { connectOverlay, webViewSource } from '@tiktools/overlay-sdk'

const stop = connectOverlay(webViewSource(window), (signal) => {
  player.signal(signal.name, signal.data, signal.id)
})
window.addEventListener('pagehide', stop, { once: true })
```

## 类型化命令和回调 {#typed-commands}

界面与宿主共用一份契约。TypeScript 会推断参数、返回值和订阅回调。安装包包含声明文件及源代码映射。解码器返回 undefined 即可拒绝无效数据。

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

每个实例使用独立的私有通道。接受端口前验证安装包和框架，仅注册支持的命令。网页不会继承桌面权限。

## Cloud {#use-the-cloud-library}

本地代理只提供读取功能。SDK 会过滤历史记录和重复 ID。未来的 Cloud 提供方可通过 `OverlaySource` 实现自己的权限检查。当前版本尚不支持 Cloud 推送。

[Overlay SDK 0.2.0](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
