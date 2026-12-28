---
title: "管理直播连接"
docId: "user.live.connections"
translationKey: "user.live.connections"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e495a824f08528bfdc4b59f62d911562afa82a7cc365f69b184d7ac4e44c3437"
translationRevision: "63461275f2a950ca5f307853ffc76dbfba63aea8d1597df13531239b709ab2fe"
order: 10
---

# 管理直播连接 {#manage-live-connections}

## 动手试试 {#goal-and-prerequisites}

**连接** → `demo_creator` → **连接**

<DemoFrame scenario="connection" locale="zh" panel="connection" title="试用 LIVE 连接面板" />

[桌面安装](../installation.md) · [系统要求](../requirements.md)

## 直播提供程序 {#providers}

**连接** → **添加平台** → 如果启用了多个提供商，请选择一个。

## 按用户名连接 {#connect-deliberately}

<TourFrame id="connection" locale="zh" title="交互式指南：连接创作者" />

<DocSteps>

1. **连接** → 主播用户名
2. 先不使用 Cookie，关闭监控后直接连接。
3. **连接** → **直播中** → [直播事件流](feed.md)

</DocSteps>

仅在直播间要求时将会话 Cookie 填入桌面端的隐藏字段。请勿分享。

## 检查结果 {#expected-result-and-status}

<TourFrame id="feed" locale="zh" title="交互式指南：实时 Feed" />

<TourFrame id="feedInspector" locale="zh" title="交互式指南：直播动态检查器" />

<details>
<summary>更多选项</summary>

直接连接成功后，可启用监控以等待主播开播。等待与检查不同于已连接。编辑锁定的账号名前，请先停止监控。选择最近的主播会立即开始连接，并非仅填入输入框。

探索器会提供发现的直播间，但结果可能过时。请先刷新，再判断直播间是否仍可用。下方面板中的插件服务器连接用于配置各自的服务；插件已连接并不代表 TikTok 或 Cloud 已通过身份验证。

直接连接、监控及插件连接控件均可使用。重新连接同一主播会保留当前事件流上下文；切换主播会开始另一个上下文。实际能否访问 TikTok 取决于上游直播间和会话，本地测试成功并不构成保证。

</details>

## 排查问题 {#recovery}

<TourFrame id="connectionRecovery" locale="zh" title="交互式指南：连接恢复" />

直播间离线时，请确认主播已经开播。会话或限流错误请遵循显示的重试条件。反复点击重新连接不会刷新身份验证。通过[故障排查](../preferences/troubleshooting.md)收集故障组件及发生时间，不要泄露凭据。

## 命令行操作 {#command-line-operations}

<details>
<summary>查看命令和选项</summary>

[完整命令参考](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-live.zh.md-->

</details>
