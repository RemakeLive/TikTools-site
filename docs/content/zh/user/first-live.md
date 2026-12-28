---
title: "首次连接直播"
docId: "user.start.first-live"
translationKey: "user.start.first-live"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "65a2b36cd6d19fe68f4391e3b4fc9d6a51ab78bce04033c9ca953864df7dfae1"
translationRevision: "93eb101228dcc2ede5e2c840c731d031c2bac896e662ea0df660896f2ea0c5e8"
order: 30
---

# 首次连接直播 {#first-live-connection}

## 动手试试 {#goal-and-prerequisites}

两个面板各自使用独立的模拟数据。要查看公开的 TikTok 直播，请使用你的账户[从网页版连接](web-app.md#connect)。

## 连接步骤 {#connect}

**连接** → `demo_creator` → **连接** → **直播中**

<DemoFrame scenario="connection" locale="zh" panel="connection" title="试用直播连接面板" />

## 检查结果 {#expected-result}

**实时动态** → 选择评论 → 查看观众和时间

<DemoFrame scenario="feed" locale="zh" panel="feed" title="查看虚构直播事件" />

## 监控与重新连接 {#monitoring-and-reconnecting}

| 位置 | 操作 |
| --- | --- |
| **监控并自动连接** | **等待开播** → **正在检查主播** |
| **重新连接** | 相同主播 |
| **断开连接** | 更换主播 |

## 排查问题 {#recovery}

如果主播未开播，请先确认直播间正在直播再重试。若出现身份验证或限流错误，请查看 **诊断** 并遵循其中的重试条件；反复点击不能修复过期的上游会话。

<DocCallout title="会话 Cookie 应保密" tone="warning">

仅在直播间要求时将会话 Cookie 填入桌面端的隐藏字段。请勿分享。

</DocCallout>

[管理直播连接](live/connections.md) · [阅读与检查直播事件流](live/feed.md)
