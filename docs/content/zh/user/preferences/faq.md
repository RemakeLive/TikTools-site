---
title: "常见问题"
docId: "user.preferences.faq"
translationKey: "user.preferences.faq"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "b9fa2c3ff8a6342c573d59779c0810fd8753991ec0e7703542f9efd389b832df"
translationRevision: "db77b535e38d940dd13202b7802ae49c7acb2b0205d3ffd226e1c5fec7113829"
order: 40
---

# 常见问题 {#frequently-asked-questions}

## 准备工作 {#goal-and-prerequisites}

[系统要求](../requirements.md)

## 登录 Cloud 会连接 TikTok 吗？ {#does-cloud-sign-in-connect-tiktok}

不会。请在[连接](../live/connections.md)中选择主播并点击**连接**。若 TikTok 要求提供 Cookie，请仅在桌面应用的专用隐藏字段中填写。

## 为什么连接成功后事件流仍为空？ {#why-is-a-connected-feed-empty}

**全部** → **恢复自动滚动** → **连接**

清空搜索框，再检查连接。

## 统计仅覆盖当前会话吗？ {#are-statistics-only-for-this-session}

| 范围 | 结果 |
| --- | --- |
| 桌面端 | [统计页面](../points/statistics.md) · **自定义** |
| 浏览器 | 仅当前会话 |

## 模板、变量与排行榜在哪里？ {#where-are-templates-variables-and-rankings}

- [自动化](../automations/templates.md)
- **自动化** → **变量** → [复用与审查运行时变量](../automations/variables.md)
- **积分** → [了解排行榜与竞赛](../points/rankings.md)

## 保存会同步所有内容吗？ {#does-saving-synchronize-everything}

桌面端 → [变更](../cloud/changes.md)

分享前请检查每个集合。网页配置保存在账户中。

## 测试是否无害？导入后会立即运行吗？ {#are-tests-harmless-and-do-imports-run-immediately}

本次测试只关联 `core.log` 并使用虚构数据。音频、HTTP 和插件可能会实际执行。

[core.log](../automations/first-rule.md) → [导入模板与管理配置](../automations/templates.md)

导入或切换配置前先检查将启用的项目。

## 排查问题 {#expected-result-and-recovery}

[备份](backups.md) · [诊断报告](troubleshooting.md)
