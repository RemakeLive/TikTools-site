---
title: "面板与对话框"
docId: "developer.components.panels"
translationKey: "developer.components.panels"
locale: "zh"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6d16ca19d817adfed70e68c5a354940a1d4c9ece7f63ac7c658d2acc0f9a29d8"
translationRevision: "77643a2a924e7bd35600033c1020981a4375baa9c8f95d9cc8fb4b13c2857d2b"
---

# 面板与对话框 {#panels-and-dialogs}

<span id="purpose"></span>

使用面板组织相关内容，使用对话框处理明确任务。对话框负责约束焦点，并提供原生 Escape 行为。

## 试用示例 {#example}

从面板打开对话框。按 <kbd>Tab</kbd>，确认关闭前焦点始终在对话框内。

<DemoFrame scenario="settings" locale="zh" route="/components/panels" title="面板与对话框示例" />

## 无障碍与恢复 {#accessibility}

用键盘和窄窗口再试一次。如果预览卡住，请重置演示。[所有组件](index.md)

## 运行细节 {#keyboard-contract}

参见[键盘、对话框例外与 tooltip 命名](../i18n-accessibility.md#operational-details)。在完整组合流程中核对初始/返回焦点，包括不可关闭对话框及已卸载的草稿编辑器。

## 可执行源码 {#source}

<<< @/../examples/panels.vue

## API {#api}

<!--@include: @/../.generated/components/panels.zh.md-->
