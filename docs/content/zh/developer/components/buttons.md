---
title: "按钮与操作"
docId: "developer.components.buttons"
translationKey: "developer.components.buttons"
locale: "zh"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "034c07a752d632c374b7c1d5a096ce0d3a0070dd25f5a60f985acf9a3e640afd"
translationRevision: "e8c52d3fe05486f565528e9a1615bdcc0ffa2ee08641eca901db083ca2312a78"
---

# 按钮与操作 {#buttons-and-actions}

<span id="purpose"></span>

为操作提供清晰的无障碍名称。当前任务使用 primary，经过审查的破坏性操作使用 danger。

## 试用示例 {#example}

点击一次按钮，再按 <kbd>Enter</kbd>。计数应为 2。禁用按钮后重试。

<DemoFrame scenario="settings" locale="zh" route="/components/buttons" title="按钮与操作示例" />

## 无障碍与恢复 {#accessibility}

用键盘和窄窗口再试一次。如果预览卡住，请重置演示。[所有组件](index.md)

## 运行细节 {#keyboard-contract}

参见[键盘、对话框例外与 tooltip 命名](../i18n-accessibility.md#operational-details)。在完整组合流程中核对初始/返回焦点，包括不可关闭对话框及已卸载的草稿编辑器。

## 可执行源码 {#source}

<<< @/../examples/buttons.vue

## API {#api}

<!--@include: @/../.generated/components/buttons.zh.md-->
