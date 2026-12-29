---
title: "准备叠加层"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "zh"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f6a9fdb0abf13cbb44fa70eeff55a80f7de5f4961caf94e36478b0018edbdd97"
translationRevision: "f32d958db65032b967e6e0095256b8dd2974627f7bf6d85623aaabf6f606c6ff"
order: 10
---

# 准备叠加层 {#prepare-overlays-for-obs}

## 在演示中测试提醒 {#demo-alerts}

[首次连接直播](../first-live.md) → **连接** → **Stage Alerts** → **安装**

<DocSteps>

1. 输入虚构的名称，点击**连接**。在**试用提醒**中查看并安装 **Stage Alerts**。选择礼物、关注、聊天消息或排行榜获胜事件，调整消息和持续时间，然后点击**播放**创建项目。Stage Engine 和浮动预览会显示相同的 3D 卡片。
2. 选中场景后，点击**测试**即可播放一次。开启**监听**后，项目会响应模拟事件。每个项目都有独立的 ID，例如 `main` 或 `overlay-2`，默认关闭监听。

</DocSteps>

<details>
<summary>更多选项</summary>

演示可见时，虚拟光标会自动连接、安装本地插件并播放提醒。手动操作时导览会暂停，闲置几秒后继续。点击暂停可停止导览。如果开启了减少动态效果，请点击 ▶ 开始。

在独立演示中点击**复制本地网址**，用同一浏览器配置文件的两个标签页打开链接。保持演示页面开启。下次测试所选场景时，两个标签页都会播放该场景。打开第二个标签页不会中断第一个标签页的播放。要在演示预览中只查看某个项目，请输入该项目的文档 ID。

要试用一个 Vue 图层，请点击**复制组件**。在**自动化 → 快速模板**中粘贴可信的组件，点击**运行一次**。只有点击按钮才会执行预览。

</details>

## 将提醒转到桌面应用 {#stage-transfer}

[备份与恢复本地工作](../preferences/backups.md) → **插件** → **Stage Alerts**

在[网页版 Stage Alerts](../web-app.md#stage) 中选中 3D 卡片，点击 **新建** 旁的 **桌面版 JSON** 下载图标，即可将当前草稿导出供桌面插件使用。Stage Studio 使用另一种格式。

<DocSteps>

1. 从 [Stage Alerts 0.7.2](https://github.com/RemakeLive/remakelive-studio-plugins/releases/tag/stage-alerts-v0.7.2) 下载 [tiktools.stage-alerts-0.7.2.plugin](https://github.com/RemakeLive/remakelive-studio-plugins/releases/download/stage-alerts-v0.7.2/tiktools.stage-alerts-0.7.2.plugin)。桌面插件未经签名。请先核实发布者，并确认文件的 SHA-256 与 [SHA256SUMS.txt](https://github.com/RemakeLive/remakelive-studio-plugins/releases/download/stage-alerts-v0.7.2/SHA256SUMS.txt) 中的值一致，再到**插件**中安装。`.tgz` 用于构建网页版。
2. 启用 **Stage Alerts**。打开相应项目，或选择 **New project** 并在 **Target document** 中准确填写文件内的 ID。点击 **Move this document → Open JSON** 导入，使用 **Play preview** 检查效果，然后点击 **Save document** 保存。
3. 在**自动化**中选择礼物、关注、聊天或排行榜获胜模板。填写相同的 ID，在操作中设置消息和持续时间，然后启用事件和操作。新模板会在有观众昵称时显示昵称。请在插件标签页中保持已保存的项目打开，以便接收对应的提醒。

</DocSteps>

## 浏览器源 {#goal-and-prerequisites}

在 TikTok LIVE Studio 中添加**链接**源。其他直播软件可能称为**浏览器**或**网页**源。粘贴完整的私密网址，包括 `#` 后面的部分。请在开播前测试。两次提醒之间背景透明。

嵌入 iframe 或 WebView 时，请选择支持 JavaScript 模块、fetch、EventSource 和透明背景的可信环境，并保留播放器的原始来源。本地网址需要在同一台电脑上访问。公共 HTTPS 页面可能会阻止本地资源。

| 体验 | 打开 |
| --- | --- |
| 浏览器 | [在浏览器中使用 RemakeLive Studio](../web-app.md#stage) → Stage Alerts → 浏览器源 |
| 桌面端 | Overlay SDK → 浏览器源 |

要在直播软件中添加浏览器源，请使用本地叠加层 SDK。安装 Bun 和 Node.js 22 或更高版本后，在项目目录中运行以下命令，并保持终端开启。每四秒会出现一份模拟礼物。

```sh
bun add https://github.com/RemakeLive/remakelive-studio-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

在同一台电脑上，将本地叠加层 SDK 生成的私密网址添加为浏览器源。请勿分享该网址。

## LIVE {#design-and-preview}

要接收 LIVE 事件，请按 Ctrl+C 停止模拟，并在 RemakeLive Studio 桌面应用中连接频道。确保 CLI 位于 PATH 中，然后运行以下命令。

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

如果来源空白，请检查终端并测试模拟模式。每次重启都会生成新的私密网址，请在各个来源中更新。请单独备份自定义模板。

本地代理只提供读取功能。SDK 会过滤历史记录和重复 ID。

[Overlay SDK 0.2.0](https://github.com/RemakeLive/remakelive-studio-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)

要在本机显示 3D 卡片或字幕而无需使用云服务，请参阅 [Stage 本地播放器设置指南](https://github.com/RemakeLive/remakelive-studio/blob/remake/scripts/dev/stage-local.md)。在 remakelive-studio 仓库中运行 `scripts/dev/stage-local.ts`，指定下载的叠加层文件。播放器直接接收新的直播事件，独立于自动化规则运行。

## Cloud {#use-the-cloud-library}

[在浏览器中打开 Stage Alerts](../web-app.md#stage)，选择 3D 卡片或字幕，将其私密网址粘贴到浏览器源中。保持网页应用打开，在开播前测试。
