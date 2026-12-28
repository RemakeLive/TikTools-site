---
title: "组织自动化规则"
docId: "user.automations.index"
translationKey: "user.automations.index"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "1f8f6670792c055a2c33aa6693f40becd471405937ab612a36c300dadf4daffe"
translationRevision: "f05128d74365253222fa324571eefa3fc3680f64606f235feb970dc0414817c6"
order: 10
---

# 组织自动化规则 {#organize-automations}

## 动手试试 {#goal-and-prerequisites}

**自动化** → [第一条日志规则](first-rule.md)

<DemoFrame scenario="automation" locale="zh" panel="automation" title="试用自动化工作区" />

## 理解规则库 {#understand-the-library}

| 体验 | 打开 |
| --- | --- |
| **操作** | **写入日志** |
| **事件** | **有人评论** → `core.log` |
| **变量** | [变量](variables.md) |
| [直播连接](../live/connections.md) | **最近运行** |

本次测试只关联 `core.log` 并使用虚构数据。音频、HTTP 和插件可能会实际执行。

<TourFrame id="automationFilters" locale="zh" title="交互式指南：过滤器和条件" />

<TourFrame id="automationCooldowns" locale="zh" title="交互式指南：冷却和运行模式" />

<DocSteps>

1. 打开 **自动化**，编辑前先确认当前配置。
2. 选择当前宿主支持的触发器。使用字段选择器为该触发器添加筛选。
3. 设置冷却时间及其范围。全局冷却限制所有观众对该规则的触发；按用户冷却则分别跟踪每位观众。
4. 按顺序关联所需操作。常规模式执行选定列表，随机模式从中选择一个操作。
5. 保存，检查显示的定义变更，然后明确启用准备运行的记录。在运行历史中检查操作名称、结果及错误。

</DocSteps>

## 检查执行结果 {#expected-result-and-status}

检查当前配置中的两个开关。先启用插件再选择相应触发器。

**更改** → [本地参考比较](../cloud/changes.md)

## 排查问题 {#recovery}

没有运行记录时，依次检查当前配置、启用状态、触发器、筛选条件、冷却时间及缺失操作。发生修订冲突时，请读取当前保存的定义并重新审查，不要盲目覆盖他人的更新。大范围修改前，导出已知正常的[配置](templates.md)。

## 详细信息与限制 {#operational-details}

导入或切换配置前，请阅读[各入口的启用规则](templates.md#operational-details)。切换可能启用曾单独禁用的成员。冷却状态保存在内存中，上限 24 小时；无 uniqueId 的观众共享匿名范围。保留键达到 8,192 时表会清空，因此过载或重启可能允许额外执行。它不是持久配额，也不保证阻止重放。

<details>
<summary>过滤条件和捕获值</summary>

任何比较都可以使用值列表而不是单个值。默认组合方式为“任一”：只要有一个值匹配，条件即满足。若要求每个值都匹配，请将量词切换为“全部”——对于“不等于”，这表示“不等于其中任何一个”。条件还可以命名捕获别名：胜出的值会以 <code v-pre>{{ match.&lt;alias&gt; }}</code>（无别名时为 <code v-pre>{{ match.&lt;位置&gt; }}</code>）的形式供操作模板使用。在始终必需的条件下方，你最多可以添加四个**备选**：组内所有条件都必须满足，而任意一个组满足即可触发事件。

</details>

## 命令行操作 {#command-line-operations}

<details>
<summary>查看命令和选项</summary>

[完整命令参考](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-automation.zh.md-->

<!--@include: @/../.generated/cli-domain-workflow.zh.md-->

</details>
