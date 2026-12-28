---
title: "准备协作与团队访问"
docId: "user.cloud.collaboration"
translationKey: "user.cloud.collaboration"
locale: "zh"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ff02ded7f2fab2315c93879c451c38ce7f031b273497698028283fb8a2adcc18"
translationRevision: "14fa36bb8e995b05591eca8ad34578d89398d53f89bf4cecb6ae6ca072c2600f"
order: 30
---

# 准备协作与团队访问 {#prepare-collaboration-and-team-access}

## 准备工作 {#goal-and-prerequisites}

[Cloud 登录](account.md) → **插件** → `tiktools.remote-control`

使用两个测试账户和兼容中继，从 `observer` 角色开始。

## 配置远程访问 {#configure-remote-access}

<DocSteps>

1. 安装并启用 `tiktools.remote-control`，然后打开其 **远程控制** 页面。
2. 创建团队，将**此电脑**注册为主机并使用易于识别的设备名称；启动中继链路，等待状态达到 `ready`。
3. 创建邀请，并通过可信渠道交付一次性令牌。邀请不等于已批准的活动会话。

</DocSteps>

## 准备控制端设备 {#prepare-a-controller-device}

<DocSteps>

1. 在控制端设备上使用其自己的账户登录，将其注册为控制端并兑换邀请令牌。所有者随后会看到待处理请求。
2. 检查待处理请求和所请求的角色。只批准预期的操作员；在主机链路确认之前，授权保持 `pendingHost`。

</DocSteps>

## 检查结果 {#expected-result-and-status}

先试一次只读查询，撤销权限后确认同样的查询被拒绝。

## 排查问题 {#recovery}

对于过期的授权，请撤销访问并在主机链路刷新后重新检查。对于未确认的命令，请在重试前检查记录的结果。结束会话时停止中继链路或撤销访问。请勿将邀请令牌和凭据写入公开的[诊断报告](../preferences/troubleshooting.md)。

## 详细信息与限制 {#operational-details}

[角色与确认契约](../../developer/collaboration.md#operational-details) · [传输](../../developer/transports.md)

<details>
<summary>工作原理</summary>

委派编辑定义、以所有者身份采用定义以及批准委派执行是不同的决定。请在具体评审中阅读保存的源、引用的操作和权限。仅有定义预览并不授权任何效果。

每条远程命令都要经过主机的能力网关（`remote.command.dispatch`、`remote.pair.list`、`remote.grant.list`、`remote.grant.revoke`、`remote.controller.ticket`）；插件不会收到 Control API 或完整的 bearer 令牌。活动传输或团队身份本身并不授予原生访问权限。Observer 偏向读取；moderator 增加部分操作控制，automationEditor 增加部分编辑能力，custom 需要明确且经过审查的策略。它们都不授予无限制的脚本或效果。当前边界请参阅[角色与确认契约](../../developer/collaboration.md#operational-details)和[传输](../../developer/transports.md)。

</details>
