---
title: "为 OBS 准备叠加层"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "zh"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6fbaa29ecb2add39690a72c0fc746138579c2a25700f02b41f96b1804c7b8cf2"
translationRevision: "24a86d1781c19d9c7e9d277996f62ae4a0a2c6302a008384c26fefe6f08470d9"
order: 10
---

# 为 OBS 准备叠加层 {#prepare-overlays-for-obs}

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

桌面插件设置与编辑器项目使用的文件格式不同。请使用相同 ID 重建提醒。

<DocSteps>

1. 从 [Stage Alerts 0.7.2](https://github.com/RemakeLive/plugins-example-tiktools/releases/tag/stage-alerts-v0.7.2) 下载 [tiktools.stage-alerts-0.7.2.plugin](https://github.com/RemakeLive/plugins-example-tiktools/releases/download/stage-alerts-v0.7.2/tiktools.stage-alerts-0.7.2.plugin)。桌面插件未经签名。请先核实发布者，并确认文件的 SHA-256 与 [SHA256SUMS.txt](https://github.com/RemakeLive/plugins-example-tiktools/releases/download/stage-alerts-v0.7.2/SHA256SUMS.txt) 中的值一致，再到**插件**中安装。`.tgz` 用于构建网页版。
2. 启用 **Stage Alerts**，打开插件标签页并点击 **新建项目**。在 **目标文档** 中输入 `main` 或自定义 ID，点击 **播放预览** 预览，然后点击 **保存文档** 保存。使用其他 ID 保存会创建副本。
3. 在**自动化**中选择礼物、关注、聊天或排行榜获胜模板。填写相同的 ID，在操作中设置消息和持续时间，然后启用事件和操作。新模板会在有观众昵称时显示昵称。请在插件标签页中保持已保存的项目打开，以便接收对应的提醒。

</DocSteps>

## OBS {#goal-and-prerequisites}

| 体验 | 打开 |
| --- | --- |
| 浏览器 | [在浏览器中使用 TikTools](../web-app.md#stage) → Stage Alerts → OBS |
| 桌面端 | Overlay SDK → OBS |

要在 OBS 中添加浏览器源，请使用本地叠加层 SDK。安装 Bun 和 Node.js 22 或更高版本后，在项目目录中运行以下命令，并保持终端开启。每四秒会出现一份模拟礼物。

```sh
bun add https://github.com/RemakeLive/tiktools-plugin-sdk/releases/download/overlay-sdk-v0.2.0/tiktools-overlay-sdk-0.2.0.tgz
bun x --no-install tiktools-overlay --demo
```

在同一台电脑上，将本地叠加层 SDK 生成的私密网址添加为 OBS 浏览器源。请勿分享该网址。

## LIVE {#design-and-preview}

要接收 LIVE 事件，请按 Ctrl+C 停止模拟，并在 TikTools 桌面应用中连接频道。确保 CLI 位于 PATH 中，然后运行以下命令。

```sh
tiktools api events --topics live.event | bun x --no-install tiktools-overlay --stdin
```

如果来源空白，请检查终端并测试模拟模式。每次重启都会生成新的私密网址，请在 OBS 中更新。请单独备份自定义模板。

## Cloud {#use-the-cloud-library}

[在浏览器中使用 TikTools](../web-app.md#stage) → Stage Alerts → OBS

本地代理只提供读取功能。SDK 会过滤历史记录和重复 ID。

[Overlay SDK 0.2.0](https://github.com/RemakeLive/tiktools-plugin-sdk/tree/overlay-sdk-v0.2.0/overlay-sdk)
