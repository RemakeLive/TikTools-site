---
title: "TikTools Overlay SDK"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "zh"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6fa9e11825f0f8a1c57dddbad9191da5f5859a11ef40904cadf11369d17458f8"
translationRevision: "5809fbd51ceadaddda8cb4ded5cce31488d58b09428bd3d33e0de889b50ae473"
order: 170
---

# TikTools Overlay SDK {#overlay-sdk}

## OBS {#goal-and-prerequisites}

安装 Bun 和 Node.js 22 或更高版本，在项目目录中运行以下命令。保持终端开启，每四秒会出现一个模拟礼物。

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.1.2/tiktools-overlay-sdk-0.1.2.tgz
bun x --no-install tiktools-overlay --demo
```

在同一台电脑上，将本地叠加层 SDK 生成的私密网址添加为 OBS 浏览器源。请勿分享该网址。

## LIVE {#design-and-preview}

要接收 LIVE 事件，请按 Ctrl+C 停止模拟，在 TikTools 中连接账号，确保 CLI 位于 PATH 中，然后运行以下命令。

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

## Cloud {#use-the-cloud-library}

本地代理只提供读取功能。SDK 会过滤历史记录和重复 ID。未来的 Cloud 提供方可通过 `OverlaySource` 实现自己的权限检查。当前版本尚不支持 Cloud 推送。

[Overlay SDK 0.1.2](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.1.2/overlay-sdk)
