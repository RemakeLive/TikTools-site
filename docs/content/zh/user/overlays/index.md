---
title: "为 OBS 准备叠加层"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "zh"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8c032f3de1871b5f2cc115dd2666057574ea3394d70ea815ab3eb0410e749540"
translationRevision: "4a9be24dfd3e557ead4f6a57d2660a33ceb2eb93cd9b7942c87cb818ecedaa11"
order: 10
---

# 为 OBS 准备叠加层 {#prepare-overlays-for-obs}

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

## Cloud {#use-the-cloud-library}

本地代理只提供读取功能。SDK 会过滤历史记录和重复 ID。未来的 Cloud 提供方可通过 `OverlaySource` 实现自己的权限检查。当前版本尚不支持 Cloud 推送。

[Overlay SDK 0.1.2](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.1.2/overlay-sdk)
