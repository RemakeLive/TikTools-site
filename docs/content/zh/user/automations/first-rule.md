---
title: "创建第一条日志规则"
docId: "user.automations.first-rule"
translationKey: "user.automations.first-rule"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "203cadf46b86f16b12a4208cefe8093d11b1dc688bb8792f303a3646cf154b69"
translationRevision: "ca5f8014c472c9f59ab591fcd0d57ab706340e9e423e2808456657433a5a640e"
order: 20
---

# 创建第一条日志规则 {#create-your-first-logging-rule}

## 动手试试 {#goal-and-prerequisites}

本次测试只关联 `core.log` 并使用虚构数据。音频、HTTP 和插件可能会实际执行。

[网页版问候规则](../web-app.md#profile)

<DemoFrame scenario="automation" locale="zh" panel="automation" title="探索自动化编辑器" />

## 创建操作 {#create-the-action}

<TourFrame id="automationActions" locale="zh" title="交互式指南：自动化:操作" />

<DocSteps>

1. **自动化** → **操作** → **新建操作…** → **写入日志** → `聊天检查`
2. 将此模板粘贴到消息中，保存并启用操作。

</DocSteps>

```text
聊天检查：{{ event.user.uniqueId }} 说 {{ event.data.comment }}
```

## 创建事件 {#create-the-event}

<TourFrame id="automationEvents" locale="zh" title="交互式指南：自动化:事件" />

<DocSteps>

1. **事件** → **新建事件** → `聊天检查事件` → **有人评论** → `聊天检查`
2. 冷却时间 → 10 s · 全局
3. **保存** → **测试事件** → **试运行（不执行动作）**
4. `event.data.command` → `eq` → `hello` → **保存** → 启用
5. **检查真实聊天。** 连接到你有权测试的[直播](../live/connections.md)。在[事件流](../live/feed.md)中观察一条新的 `!hello` 聊天消息，再于冷却条件允许后检查自动化历史。

</DocSteps>

## 检查执行结果 {#expected-result-and-status}

**最近运行**

| 测试输入 | 日志 |
| --- | --- |
| `!hello` | `聊天检查：ana 说 !hello` |
| `hello` | 不匹配 |

## 排查问题 {#recovery}

确认当前配置方案、操作和事件的启用状态、消息是否匹配，以及冷却时间是否已过。仅在事件流中看到聊天，不能证明自动化已执行。

测试结束后请禁用此事件。然后可以[尝试其他规则](recipes.md)。
