---
title: "配置积分规则"
docId: "user.points.rules"
translationKey: "user.points.rules"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ca0d6c1387483c298255d18520d0f830f6334ad72a897d17a9024af98db176bb"
translationRevision: "11a4646bdd368538e4095b4d4788f2bb9fe48f105f35ac0c7223c64772230f86"
order: 10
---

# 配置积分规则 {#configure-point-rules}

## 测试一条消息 {#goal-and-prerequisites}

**积分** → **积分规则** → **聊天消息** → 1

<DemoFrame scenario="points" locale="zh" panel="points" title="试用积分规则与观众余额" />

## 设置获取规则 {#set-the-earning-policy}

<TourFrame id="points" locale="zh" title="交互式指南：积分" />

| 设置 | 示例 |
| --- | --- |
| **货币名称** | `Stars` |
| **聊天消息** | 1 |
| **点赞** | 0.1 |
| **订阅者加成** | 0 % |
| **每级所需积分** | 100 |

**保存规则** → **规则已保存**

## 检查结果 {#expected-result-and-status}

通过[连接](../live/connections.md)连接，在[事件流](../live/feed.md)中观察新的聊天事件，再使用 **刷新排行榜** 并搜索该观众。

| 操作 | 结果 |
| --- | --- |
| **聊天消息** | 1 × 1 = **+1** |
| **点赞** | 10 × 0.1 = **+1** |

<DocCallout title="核对最终余额" tone="info">

如果自动化也发放积分，可能产生第二次奖励。观众所得积分超过单独聊天的一分奖励时，请检查已启用的来源和当前自动化。

</DocCallout>

## 排查问题 {#recovery}

先检查来源开关、已保存倍率及观众标识符。直播连接活动或忙碌时，重置控件会锁定。计划重置前，请断开连接并阅读确认提示。清除累计余额前，进行[关闭应用后的备份](../preferences/backups.md)。

## 重置积分 {#operational-details}

<DocCallout title="确认重置范围" tone="warning">

行菜单只将一位观众的积分归零、等级设为 1，并添加重置标记。**重置所有积分** 影响本安装中所有已保存的观众，不按主播划分：所有余额归零、等级设为 1，并删除积分交易历史。观众记录及累计计数仍保留；它不会清空事件流或数据分析。先断开直播，在应用关闭时备份，再核对范围并确认。

</DocCallout>

<details>
<summary>比例和调整</summary>

礼物和点赞倍率使用收到的贡献数量。例如，`10` 个点赞按每赞 `0.1` 分计算，在任何适用加成之前产生 `1` 分。显示的一行事件不一定等于一个贡献单位。修改倍率只设置后续奖励规则，不会重新计算过去的数据。

手动增加积分也应用已保存的订阅者加成：加成为 50% 时，给订阅者增加 100 实际得到 150。扣除 100 不应用该加成，余额最低为零。请核对最终余额，不要假定输入的增减值就是实际变化。表格搜索仅覆盖当前前 100 名快照；未找到观众不代表没有保存记录。

</details>

## 命令行操作 {#command-line-operations}

<details>
<summary>查看命令和选项</summary>

[完整命令参考](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-points.zh.md-->

</details>
