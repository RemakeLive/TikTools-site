---
title: "Cloud 审查模式"
docId: "developer.components.cloud-patterns"
translationKey: "developer.components.cloud-patterns"
locale: "zh"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "74f2c58571d3a2b00bda5e9af5259d618e40e5fcd1665e6afc7e14f768f17014"
translationRevision: "4a5cf6b72da653d4075f3eab2e7bd254491b0388f21f5fb7d070af972e326a0f"
---

# Cloud 审查模式 {#cloud-review-patterns}

<span id="purpose"></span>

执行明确操作前，先审查本地和远程值。真实 Cloud 适配器负责账户上下文、修订检查及拒绝过期响应。

## 试用示例 {#example}

打开审核，比较 **Rose** 的三个数值后再解决冲突。示例只在内存中保存更改。

<DemoFrame scenario="settings" locale="zh" route="/components/cloud-patterns" title="Cloud 审查模式示例" />

## 无障碍与恢复 {#accessibility}

用键盘和窄窗口再试一次。如果预览卡住，请重置演示。[所有组件](index.md)

## 可执行源码 {#source}

<<< @/../examples/cloud-patterns.vue

## API {#api}

<!--@include: @/../.generated/components/cloud-patterns.zh.md-->
