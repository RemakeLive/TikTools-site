---
title: "安装与管理插件"
docId: "user.plugins.index"
translationKey: "user.plugins.index"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "41c4fc9116e2cb89faad394c5ec1bf43e808e07ee91d10fc09327ff90100e6a7"
translationRevision: "4e655ee9a9183d934e41c97715f56c9a2c93db1213ae99d9fc06f79ee99ed338"
order: 10
---

# 安装与管理插件 {#install-and-manage-plugins}

## 动手试试 {#goal-and-prerequisites}

| 体验 | 打开 |
| --- | --- |
| 浏览器 | [语音和聊天管理插件](../web-app.md#actions) · [为 OBS 安装 Stage Alerts](../web-app.md#stage) |
| 桌面端 | **插件** → **探索** |
| **自动化** | [自动化](../automations/templates.md) |

<TourFrame id="plugin" locale="zh" title="演示：插件" />

## 启用前审查 {#review-before-enabling}

原生插件能在电脑上运行代码。安装前请核对发布者、运行环境、兼容性、签名和所需权限。

<DocSteps>

1. **插件** → **探索** → `hotkeys`
2. **安装** → 等待包作业结果。
3. 打开插件的**设置**或**连接**面板，在指定字段中填写服务地址和凭据。如果提供连接测试，请运行测试。
4. 启用插件，再检查操作类型或页面是否出现。关联功能强大的外部操作前，先创建范围有限的[日志规则](../automations/first-rule.md)。

</DocSteps>

<TourFrame id="pluginSetup" locale="zh" title="交互式指南：配置插件" />

## 选择插件如何更新 {#choose-how-plugins-update}

**插件** → **偏好设置**

| 设置 | 示例 |
| --- | --- |
| **频道** | **稳定版** / **测试版** |
| **自动更新** | **通知我** |
| **检查间隔** | `24 h` (1–168 h) |
| **允许安装本地包** | `.plugin` |
| **版本** | **保留此版本（固定）** |

<details>
<summary>更多选项</summary>

**自动更新** 为以下之一：**从不检查**、**通知我**、**自动安装修复更新** 或 **自动安装修复和功能更新**。

要为通过注册表安装的某个插件覆盖默认值，打开其详情，进入 **版本**，修改它自己的渠道和自动更新设置，或选择 **保留此版本（固定）** 让它不再升级。命令行中有同样的控制：`tiktools plugin policy`、`plugin pin` 和 `plugin unpin`。需要新权限或升级至新主版本的更新，无论如何设置，始终等待你审查。

</details>

## 服务器连接与 Cloud Webhook {#server-connections-and-cloud-webhooks}

**连接** → **服务器连接** → **服务器**

选择服务器并编辑连接设置。如有测试功能，请运行测试。

<details>
<summary>Webhook</summary>

[登录 Cloud](../cloud/account.md) → **连接** → **Webhook**

1. 输入 1 至 120 个字符的连接名称，然后选择 **创建 Webhook**。
2. 立即复制投递地址和签名密钥。密钥只显示一次：使用 **复制密钥**，把它存放在外部服务保存签名密钥的位置，然后选择 **完成**。
3. 每个连接会显示为 **有效** 或 **已撤销**。**事件** 列出它最近收到的投递，**断开连接**（随后选择 **确认断开**）会撤销它。

</details>

## 你可能遇到的插件 {#plugins-you-may-find}

<details>
<summary>Hotkeys · Minecraft · PEAK · R.E.P.O. · Sonora · Text Intelligence</summary>

| 插件 | 功能 | 设置说明 |
| --- | --- | --- |
| Hotkeys (`hotkeys`) | 发布全局快捷键和按键序列事件（`hotkey.pressed`），供自动化作为触发器，并以 `hotkey.status` 报告监听器状态。 | 仅限桌面端。它使用原生扩展，启用前请审查其信任级别。 |
| Minecraft Server (`minecraft.server`) | 通过 CommandAPI 模组控制本地 Minecraft 服务器：给予物品、生成生物、施加效果、更改天气、发送消息和运行命令。 | 设置 **服务器 URL**；除非在游戏中固定，否则每次启动 Minecraft 端口都会变化。没有连接探测，请使用操作测试。 |
| PEAK Game (`peak.game`) | 通过本地 PEAKapi 控制 PEAK：生成物品、实体和危险物，并清除 API 创建的内容。 | 先用 BepInEx 和 PEAKapi 启动一次 PEAK，然后在其连接页面使用 **自动连接** 导入令牌。 |
| R.E.P.O. Game (`repo.game`) | 通过本地 REST API 控制 R.E.P.O.：生成敌人、物品、贵重物品和升级，治疗或复活玩家，并清除 API 生成的敌人。 | 先用 REPOapi 启动一次 R.E.P.O.，然后在其连接页面使用 **自动连接**。 |
| Sonora (`sonora`) | 控制正在运行的 Sonora 音乐播放器：搜索并播放、搜索并加入队列、播放、暂停、下一首和上一首。 | 将套接字路径留空即可使用播放器默认的控制套接字。 |
| Text Intelligence (`textintel`) | 预过滤处理器：在自动化过滤器运行之前，用本地引擎分析聊天评论和观众名称。注释出现在 `event.intel` 下，原始字段不会被修改。 | 在其设置中选择分析内容。分析失败时，原始事件原样通过。 |

</details>

## 检查结果 {#expected-result-and-status}

**自动化** → **操作** → **新建操作…** → [日志规则](../automations/first-rule.md)

## 排查问题 {#recovery}

安装失败时，阅读作业错误，检查兼容性、签名、运行时或下载问题。不要为了消除错误而降低验证要求。更新导致问题时，检查保留版本，并在可用时回滚。禁用或卸载插件前，审查依赖它的自动化。移除插件数据与配置前，请做好[备份](../preferences/backups.md)。

## 命令行操作 {#command-line-operations}

<details>
<summary>查看命令和选项</summary>

[完整命令参考](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-plugin.zh.md-->

<!--@include: @/../.generated/cli-domain-registry.zh.md-->

<!--@include: @/../.generated/cli-domain-processor.zh.md-->

</details>
