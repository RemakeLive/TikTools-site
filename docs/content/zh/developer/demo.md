---
title: "浏览器演示架构与限制"
docId: "developer.demo"
translationKey: "developer.demo"
locale: "zh"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "4a53c85f02746cd8d61600ee71b8ba9e72ae75e2cb5ee2212f2d6b59c3bf24e7"
translationRevision: "663c6304a07500585591217bd80e6a91066d1126b78b97973cee0e5fad3e7fe9"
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

在 `TikTools-app` 的 `src/web/features/guided-help/tours/` 中编辑引导，构建演示并导出目录。

```sh
bun ci
bun scripts/task.ts demo build
bun scripts/build/generate-site-artifacts.ts
```

在 `TikTools-site` 中更新 `docs/contracts/`，检查六种语言。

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
