---
title: "系统要求"
docId: "user.start.requirements"
translationKey: "user.start.requirements"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "792b14c9cabe3349c330b498e48bcdcdfd778c8652a6dfa4c541729d5ba93ab1"
translationRevision: "061b4cfa52ead876ab4901061c4ac52bd81f4637e4353b5c4b83943094904523"
order: 10
---

# 系统要求 {#requirements}

## 准备工作 {#goal}

请使用 Windows 或 Linux 图形会话。桌面安装包适用于 x86_64。

## 所需条件 {#what-you-need}

| 平台 | 运行环境 |
| --- | --- |
| Windows | Microsoft WebView2 |
| Linux | GTK · WebKitGTK |
| TikTok LIVE | 网络连接 · 正在直播的房间 |

- 在安装目录以外提供空间，保存 SQLite 数据、插件和日志。应用会确定每个用户的数据目录；移动可执行文件不会同时移动这些数据。

<details>
<summary>更多选项</summary>

基于账户的目录或协作操作需要 Cloud 账户，但并非每个本地编辑器都需要账户。要在直播中显示网页叠加层，请选择支持浏览器源或链接源的直播软件。音频/TTS 集成可能需要单独安装插件，并配置其提供商或服务。

</details>

## 检查环境 {#check-the-environment}

<DocSteps>

1. Windows 安装器提示缺少 WebView2 时，请安装它。Linux 缺少运行库时，请通过发行版的包管理器解决。
2. 继续阅读[安装指南](installation.md)，然后完成[首次直播连接](first-live.md)。

</DocSteps>

## 检查结果 {#expected-result}

应用能够启动，离线时也能使用主导航。

## 排查问题 {#recovery}

如果窗口空白或程序提前退出，请收集启动诊断信息和确切的安装包版本。AppImage 与 DEB 是不同的安装格式，都不是 Android 可执行文件。该环境请参阅 [Termux 与无界面运行的适用范围](termux.md)。从源码构建的额外要求见开发者指南。

## 详细信息与限制 {#operational-details}

窗口始终无法打开时，查找原生日志 `tiktools.log`：Windows 为 `%LOCALAPPDATA%/TikTools/logs`，Linux 为 `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs`，但 `TIKTOOLS_HOME` 或 `TIKTOOLS_LOG_DIR` 可改变位置。日志初始化可能在文件创建前失败。保留可获得的终端错误，并在分享前阅读[诊断保留与隐私](preferences/troubleshooting.md#operational-details)。
