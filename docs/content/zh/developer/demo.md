---
title: "浏览器演示架构与限制"
docId: "developer.demo"
translationKey: "developer.demo"
locale: "zh"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "cd6540a6bdfdaff593bbb199af28eb50b6afa0cc50d7025cada2fff03cde5886"
translationRevision: "212e3e7b65e594490abfe92f6393ba85260df7cb294f6f79c119294e5731fdf6"
order: 140
---

# 浏览器演示架构与限制 {#browser-demo-architecture-and-limits}

<span id="goal-and-prerequisites"></span>

在此练习连接和事件操作。指南使用已发布目录中的本地示例，无需加载应用或调用 API。

<GuideWalkthrough ids="webConnection webEvents" />

## 组件与 Markdown {#components-and-markdown}

将示例粘贴到 Markdown。指南沿用页面语言，ID 见 `api/v1/site-api.json`。

```vue
<GuideWalkthrough ids="webConnection webEvents" />
```

要用虚构数据测试实际 Vue 面板，请嵌入 `DemoFrame`。选择页面语言和与场景匹配的面板。跨页面引导请用 `TourFrame`。

```vue
<DemoFrame scenario="connection" locale="zh" panel="connection" title="试用直播连接面板" />
```

## 构建与检查 {#build-and-inspect}

在 `remakelive-studio` 的 `src/web/features/guided-help/tours/` 中编辑引导，构建演示并导出目录。

```sh
bun ci
bun scripts/task.ts demo build
bun scripts/build/generate-site-artifacts.ts
```

在 `remakelive-studio-site` 中更新 `docs/contracts/`，检查六种语言。

```sh
bun ci
bun run docs:check
bun run site:build
```

## 保留应用边界 {#preserve-the-application-boundary}

每个框架使用独立实例。接收播放命令前先检查来源、发送窗口和实例。拒绝任意 RPC 调用。

<span id="expected-result-and-status"></span>

## 恢复与验证 {#recovery-and-verification}

重置一个框架，另一个框架应保留进度。如果模拟发送真实事件或连接直播服务，立即停止测试。 [测试](testing.md)
