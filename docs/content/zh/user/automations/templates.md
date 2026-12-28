---
title: "导入模板与管理配置"
docId: "user.automations.templates"
translationKey: "user.automations.templates"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "21980d7265394aee9c2a9f676bd6f94e4b8ece3679bd2d4510bcb32eff04a414"
translationRevision: "43d122119673feae39aea8b5e57bd613111d1cb50e85a6bdca11e42036b826e2"
order: 50
---

# 导入模板与管理配置 {#import-templates-and-manage-profiles}

## 动手试试 {#goal-and-prerequisites}

**自动化**

<DemoFrame scenario="automation" locale="zh" panel="automation" title="试用自动化工作区" />

## 选择正确的入口 {#choose-the-right-surface}

| 文件 | 内容 |
| --- | --- |
| `.tiktemplate.json` | **事件** → **操作** |
| `.tikprofile.json` | 模板组 |

## 审查与导入 {#review-and-import}

<TourFrame id="automationTemplates" locale="zh" title="交互式指南：规则模板" />

<DocSteps>

1. 打开对应的导入对话框，选择文件或粘贴支持的 JSON。继续前先核对暂存的名称与来源。
2. 模板需检查触发器、操作类型和参数；配置还需检查条目数量及共有参数。
3. 将示例目标、媒体路径及观众标识符替换为适合自己环境的值。不要将凭据粘贴到打算分享的文件中。
4. 应用前检查每个开关。省略 `enabled` 时可能会启用。
5. 明确执行应用或导入，并等待结果。
6. 先进行仅写日志的测试，或先检查定义。HTTP、音频、积分或插件测试可能产生实际效果。
7. 确认切换前，审核目标成员将启用、其余记录将禁用，包括独立记录及原先禁用的目标成员。

</DocSteps>

## 检查结果 {#expected-result-and-status}

<code v-pre>{{ params.giftName }}</code> 等参数会在应用模板时解析。<code v-pre>{{ event.user.uniqueId }}</code> 等运行时引用保留到每个事件发生时处理，而[全局变量](variables.md)在执行时提供共用的已保存值。

## 排查问题 {#recovery}

JSON 无效时，请依据报告的解析错误及预期文档类型修正；重命名任意 JSON 文件并不能转换其格式。修订冲突时，请先刷新已保存的规则库再应用。保留导出的正常配置；配置导出不包含哪些数据，请参阅[备份](../preferences/backups.md)。

## 详细信息与限制 {#operational-details}

<details>
<summary>导入与启用</summary>

手动模板导入先保存目录文档；应用模板才创建关联动作/事件。解析器在缺少 `enabled` 时默认 true，应用流程保留这些值。手动配置导入也将条目交给所有者审核。Cloud 目录模板导入保存模板；Cloud 配置导入携带来源信息准备配置变更。不能因来源或预览成功就断言全部禁用。检查最终比较及已保存状态。CLI 导入应明确使用 `tiktools template import file.tiktemplate.json --disabled` 或 `tiktools template profile-import file.tikprofile.json --disabled`。

切换配置会改变启用状态：确认后启用目标成员，禁用所有非成员动作/事件，包括独立记录。目标中原先禁用的成员可能重新启用。确认前检查两类清单。实际副作用仍要求匹配触发器、条件及可用运行时；切换本身不发送 Cloud 同步。

</details>

<details>
<summary>插件模板</summary>

已安装的插件也可以向此目录提供只读规则模板。只要插件处于已安装、已启用且可用的状态，这些模板就会合并进来，与宿主模板一起显示，但不会成为用户拥有的副本；禁用或卸载插件后它们会消失。请通过插件管理它们，而不是删除自定义模板。窗口宽度小于 600 px 时，模板卡片会折叠为仅显示图标；需要比较描述时，请使用搜索或加宽窗口。

</details>

## 命令行操作 {#command-line-operations}

<details>
<summary>查看命令和选项</summary>

[完整命令参考](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-template.zh.md-->

</details>
