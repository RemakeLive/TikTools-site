---
title: "复用与审查运行时变量"
docId: "user.automations.variables"
translationKey: "user.automations.variables"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e98f6217a2fb46322aa22f433059faa3aef32c2cc4b0750ec0c92257b363d9a5"
translationRevision: "a8d0f64ddd100f8e4287b3dbac04ba2220fd0b79dd5e19e2c48824cd5fa249a3"
order: 40
---

# 复用与审查运行时变量 {#reuse-and-review-runtime-variables}

## 动手试试 {#goal-and-prerequisites}

**自动化** → **变量**

<DemoFrame scenario="automation" locale="zh" panel="automation" title="试用自动化工作区" />

## 保存本地值 {#save-a-local-value}

<TourFrame id="automationVariables" locale="zh" title="交互式指南：自动化:变量" />

<DocSteps>

1. **添加全局变量** → `showLabel` → `晚间直播` → **保存全局变量**
2. **操作** → **写入日志** → **+** → **插入变量**

</DocSteps>

```text
{{ globals.showLabel }}：{{ event.user.uniqueId }}
```

测试一个仅写日志的操作，查看渲染文本。修改 `showLabel`、再次保存，再运行新测试。现有操作定义可复用更新值，无需重新导入模板。

<details>
<summary>键和类型</summary>

添加名为 `showLabel` 的变量。键以字母或下划线开头，可包含字母、数字、点、下划线和连字符，最多 `64` 个字符。避免重复键。

支持类型化编辑时，选择文本并输入 `晚间直播`。其他支持的类型包括数字、布尔值、列表和秘密值。列表使用字符串 JSON 数组，例如 `["红色", "蓝色"]`。

</details>

<details>
<summary>参数和捕获值</summary>

模板的 `params` 在应用模板时替换；`globals` 则在执行时读取。缺失的运行时键会渲染为空文本，因此用作目标或标识符前，请验证拼写。使用字段的变量建议，选择适合其触发器的事件路径。

条件还可以按匹配发布值。当过滤器声明捕获别名时，满足它的值会在该事件的操作渲染期间以 <code v-pre>{{ match.&lt;alias&gt; }}</code>（无别名时为 <code v-pre>{{ match.&lt;位置&gt; }}</code>）的形式可用。例如，对评论使用别名为 `prefix` 的“开头为”条件，可以让日志操作输出 <code v-pre>{{ match.prefix }}</code>。捕获是有上限的纯文本，仅由实际匹配的过滤器和备选生成，且不会改变冷却键。

</details>

## 单独审查 Cloud 变更 {#review-cloud-changes-separately}

秘密值或被阻止的值在比较中会被遮蔽，且不能通过此审查路径发送。不要为了绕过限制而将秘密值改成普通文本。

## 排查问题 {#expected-result-status-and-recovery}

本地变量及按能力启用的审查式共享均可使用；本地保存从不自动上传。无效键、无效类型值和过期修订会阻止保存。重试前，请修正高亮字段或重新加载。账户故障见 [Cloud 账户](../cloud/account.md)，比较行为见[变更](../cloud/changes.md)。

## 命令行操作 {#command-line-operations}

<details>
<summary>查看命令和选项</summary>

[完整命令参考](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-globals.zh.md-->

</details>
