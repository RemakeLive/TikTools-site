---
title: "为 OBS 准备叠加层"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "zh"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "96ac400476929d25369f866107c4deb64871a54c7b9fa06424a3dacfdc768ae1"
translationRevision: "486a8aa1e383fb44f436e2b7fe799c2bf453249edfb0f4a4d9150b5dc30a8980"
order: 10
---

# 为 OBS 准备叠加层 {#prepare-overlays-for-obs}

## 在演示中测试提醒 {#demo-alerts}

在插件目录中搜索 **Stage Alerts**，检查并安装插件包。演示会验证与桌面版相同的插件包，并在隔离的框架中打开编辑器。编辑消息后，点击 **Play preview** 预览，再点击 **Save document** 保存。关闭编辑器并播放模拟事件。可从侧边栏重新打开 **Stage Alerts**。重新加载后会重置安装状态和设置。浏览器不会运行原生代码或连接 OBS。

使用**提醒向导**安装插件。为要接收的每个事件勾选 **Listen during demo playback**。勾选 **Play sound**、选择音量并在首页开启声音。点击 **Play preview** 向页面发送提醒。在独立演示中展开叠加层预览并选择**重播提醒**。

## 将提醒转到桌面应用 {#stage-transfer}

重新加载前，选择 **Move this document → Export JSON** 导出包含图片的文件，并记下文档 ID。

在桌面应用的插件目录中搜索 `RemakeLive/plugins-example-tiktools`，然后选择 `tiktools.stage-alerts`。也可以安装下载的文件。

下载适用于 TikTools 4.8.0-alpha.4 的 [Stage Alerts 0.4.0](https://github.com/RemakeLive/plugins-example-tiktools/releases/tag/stage-alerts-v0.4.0)。此可选插件未经签名。请先核实发布者和 SHA-256 校验值，再在**插件**中审核 `.plugin` 文件。启用插件并打开 **Stage Alerts**。输入相同的文档 ID，选择 **Move this document → Open JSON**，检查草稿后选择 **Save document**。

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
