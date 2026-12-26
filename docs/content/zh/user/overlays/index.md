---
title: "为 OBS 准备叠加层"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "zh"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "1898cfcec5fa9bf0235db7f003b594659b40625051b10441b0599979e330276d"
translationRevision: "68d6f68ba78796eb12def144e4c8520672a8033fd3565813e98ed2625f2cf658"
order: 10
---

# 为 OBS 准备叠加层 {#prepare-overlays-for-obs}

## 在演示中测试提醒 {#demo-alerts}

连接 `demo_creator`，在演示中检查并安装 **Stage Alerts**。插件标签页会自动打开。选择项目模板并点击**测试**。开启**监听**即可接收模拟事件。每个项目有独立 ID，默认关闭监听。

**复制组件**可复制所选 Vue 图层。刷新前按 Ctrl/Cmd+S 保存项目。独立演示打开时，可在同一浏览器配置文件的其他标签页中使用本地网址。在**自动化**的**快速模板**中粘贴可信的 Vue 组件并运行一次。

## 将提醒转到桌面应用 {#stage-transfer}

Stage Engine 项目与桌面插件设置的 JSON 格式不同。请使用相同文档 ID 在桌面端重建规则。

在桌面应用的插件目录中搜索 `RemakeLive/plugins-example-tiktools`，然后选择 `tiktools.stage-alerts`。也可以安装下载的文件。

下载适用于 TikTools 4.8.0-alpha.4 的 [Stage Alerts 0.4.0](https://github.com/RemakeLive/plugins-example-tiktools/releases/tag/stage-alerts-v0.4.0)。此可选插件未经签名。请先核实发布者和 SHA-256 校验值，再在**插件**中审核 `.plugin` 文件。启用插件并打开 **Stage Alerts**。 输入文档 ID 并点击 **Save document**。

在**自动化**中使用插件模板创建礼物、关注、聊天或排行榜获胜提醒规则。使用相同的文档 ID，启用事件和操作，并保持插件窗口打开以显示提醒。

## OBS {#goal-and-prerequisites}

安装 Bun 和 Node.js 22 或更高版本，在项目目录中运行以下命令。保持终端开启，每四秒会出现一个模拟礼物。

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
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

[Overlay SDK 0.2.0](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
