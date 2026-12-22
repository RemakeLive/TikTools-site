---
title: "使用 TikTools"
docId: "user.overview"
translationKey: "user.overview"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "68f9e740afa3d153e7e54bb74e8eb92611eb1e253b52cc0a73ee91802626cf21"
translationRevision: "73d4fcb966de1e04070c978b4839ddb91b6044e511212879b82030bb156e1121"
order: 0
---

# 使用 TikTools {#use-tiktools}

TikTools 可将 Windows 或 Linux 桌面连接到 TikTok LIVE，显示直播事件、记录观众积分，并在你的电脑上执行规则。桌面界面与可选的无界面宿主共用同一个 Rust 核心。Cloud 账户与 TikTok 连接相互独立。

## 选择你的第一项任务 {#choose-your-first-task}

1. 查看[系统要求](requirements.md)，然后[安装已发布的程序包](installation.md)。使用桌面发行版无需安装 Rust、Cargo 或 Bun。
2. [连接直播](first-live.md)。如果直播间允许访客访问，先尝试不提供 TikTok Cookie。
3. 使用 **实时动态** 查看事件。**积分** 记录观众总积分，**数据分析** 显示统计数据，**自动化** 将触发条件与已配置的操作关联起来。
4. 在 **插件** 中安装可选集成。外部插件包与应用程序分别分发。
5. 适用于包含 [#490](https://github.com/RemakeLive/TikTools-app/pull/490) 的桌面版本。旧版可能仍提供编辑器。 如需使用 OBS，请从插件列表中安装并启用可选插件 Event Gateway。桌面应用不含内置组件编辑器。

## 可用功能与实验性功能 {#available-and-experimental-features}

主导航包含实时动态、积分、数据分析、连接、自动化、插件、网关和设置。排行榜与竞赛已有原生引擎和可直接访问的路由，但其管理页面仍未出现在常规导航中。旧设计文档中描述的原型不一定都已发布。

Cloud 插件变更和经审查的变量使用各自明确的分区控制项。自动化目前与本地参考副本比较；该按钮不会将配置发布到 Cloud。协作传输与部分安装器交接流程仍属实验性功能。控件被禁用通常表示宿主缺少相应能力，或尚未满足前置条件。

## 遇到故障时 {#when-something-fails}

打开 **诊断**，保留错误来源和请求标识符，并记录已安装的应用版本。不要包含 Cookie、邀请令牌或私有变量值。先按各篇指南中的恢复步骤处理，再查阅支持指南。交互式演示使用虚构数据，无法验证你的 TikTok 账户、OBS 或网络是否正常。

如需开发源代码，请参阅独立的[开发者文档](../developer/index.md)。
