---
title: "了解排行榜与竞赛"
docId: "user.points.rankings"
translationKey: "user.points.rankings"
locale: "zh"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f9fada312e1b14d01b8a74f0a7b654ec2dade95617fee33b198353134da6c8d3"
translationRevision: "ea45839db073cdc87fa1e4e274a17be17f9791f53ab474099be055d74aa1198b"
order: 30
---

# 了解排行榜与竞赛 {#understand-rankings-and-competitions}

## 动手试试 {#goal-and-prerequisites}

[积分](rules.md) · [直播事件流](../live/feed.md)

<DemoFrame scenario="points" locale="zh" panel="points" title="试用排行榜和观众积分" />

## 使用合适的视图 {#use-the-right-view}

| 位置 | 操作 |
| --- | --- |
| **积分** | 搜索观众，按积分、等级或观众 ID 排序。 |
| **实时动态** | 对比钻石榜与点赞榜。 |
| 浏览器源 | [叠加层](../overlays/index.md) |

## 配置实验性排行榜 {#configure-an-experimental-ranking}

专门的 **排名与竞赛** 工作区仍属实验性功能。其前端路由为 `#/rankings`，但它被有意隐藏于主导航之外，也不会恢复为启动标签页。

<details>
<summary>更多选项</summary>

如果环境提供该工作区，请从一个主播、一个直播间、按用户分组及会话窗口开始。添加一个已声明的指标，例如 `live.like` / `like.count`，权重设为 `1`。设置适中的结果上限，并创建定义。表单也支持滚动和每日窗口，可明确设置时长/事件界限或时区偏移。

引入更多来源前，先阅读生成的快照。暂停与恢复影响排名收集；重置会有意清空排名状态。竞赛选项和投票相关来源有各自的分组规则。不要假定重置积分也会重置竞赛，或所有自定义分组都适用于所有指标。

</details>

## 检查结果 {#expected-result-and-status}

聊天可以加积分而不增加钻石或点赞。比较总数前请先核对房间与时段。

## 排查问题 {#recovery}

分数持续为空时，检查主播、直播间、来源启用状态、窗口及暂停状态。移除不受支持的来源/分组组合，不要编造字段名。重置前通过[备份](../preferences/backups.md)保存重要数据；报告问题时附上定义 ID 与诊断代码。

## 详细信息与限制 {#operational-details}

积分 表格请求 100 位观众，只对收到的行搜索和排序。刷新或按姓名排序不会搜索整个数据库。动态流榜单按主播/房间会话显示 10 行：总榜 统计礼物钻石，点赞 统计点赞数量，最多跟踪 5,000 位观众。这些榜单不表示已保存积分。比较总数前，请先确认单位及会话范围。

## 命令行操作 {#command-line-operations}

<details>
<summary>查看命令和选项</summary>

[完整命令参考](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-ranking.zh.md-->

<!--@include: @/../.generated/cli-domain-competition.zh.md-->

</details>
