---
title: "按日期查看统计数据"
docId: "user.points.statistics"
translationKey: "user.points.statistics"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6f1793a73e4216e7aab714879acc299f7057086fa9735d81b8fe8ddaa9e13bb2"
translationRevision: "e2d1207099792892684219bc245e6c0859084d4dd74902cc8acc4a0ec4f11b60"
order: 20
---

# 按日期查看统计数据 {#review-statistics-across-dates}

## 动手试试 {#goal-and-prerequisites}

[连接](../live/connections.md) → **数据分析** → **概览**

<DemoFrame scenario="analytics" locale="zh" title="演示：统计分析" />

## 查询已记录的时段 {#query-the-recorded-period}

<TourFrame id="analytics" locale="zh" title="交互式指南：数据分析" />

<DocSteps>

1. 桌面端 → 主播用户名 → **今天** / **7 天** / **30 天** / **90 天**
2. 比较结果前，先阅读显示的日期跨度及会话数量。
3. **概览** → **礼物**
4. **观众** → **搜索贡献者…**
5. **场次**

</DocSteps>

## 检查结果 {#expected-result-and-status}

| 范围 | 结果 |
| --- | --- |
| 桌面端 | 所选主播和日期内的已保存统计 |
| 浏览器 | 当前直播，断开后清空 |
| **积分** | [获取倍率](rules.md) |

## 排查问题 {#recovery}

数据看似缺失时，请清空贡献者搜索、扩大日期范围、确认主播并刷新。宿主错误后保留诊断代码，待连接恢复再重试。清空事件流不会擦除统计。新的数据目录没有先前历史；迁移安装时请使用[备份](../preferences/backups.md)。

## 详细信息与限制 {#operational-details}

<details>
<summary>工作原理</summary>

当前页面以主播和日期跨度调用原生 `analytics.summary` 操作，读取包含以往记录会话的持久化聚合数据，不局限于当前事件流保留的事件。统计数据库保存聚合数据，不保存聊天逐字记录。

**数据分析**会列出所选主播在指定日期范围内贡献最高的 10 位观众。搜索仅筛选收到的子集，不是全局观众查询。这些持久聚合的时间范围与单位不同于动态流会话内的钻石/点赞榜单，也不同于积分余额。导出或比较结果时，请同时保留主播、日期和指标。

</details>
