---
title: "标签页与工具栏"
docId: "developer.components.tabs"
translationKey: "developer.components.tabs"
locale: "zh"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "0ba4f7df9a5e1ce6eb584b7ee98c74e465c62950e4fd083ec7c5b0b975792f0f"
translationRevision: "521ce813d2e3d900de2376d6565037ee9d05fb49798e4513228e95fd2ac06254"
---

# 标签页与工具栏 {#tabs-and-toolbars}

<span id="purpose"></span>

在相关视图之间切换，同时保留草稿。为标签页组提供无障碍标签，并确保工具栏命令可通过键盘访问。

## 试用示例 {#example}

在每个标签页中输入不同的草稿。回到第一个标签页，检查草稿是否还在。

<DemoFrame scenario="settings" locale="zh" route="/components/tabs" title="标签页与工具栏示例" />

## 无障碍与恢复 {#accessibility}

用键盘和窄窗口再试一次。如果预览卡住，请重置演示。[所有组件](index.md)

## 运行细节 {#operational-details}

可运行示例将状态保留在父组件。表格绑定 sort 模型，并用 computed 对三行排序；点击表头改变顺序，选择仍保留稳定 ID。标签编辑器将草稿保存在带 key 的子组件之外，输入、切换再返回仍保留各自草稿。标签或对话框自身不保存草稿。应明确选择父状态、保持挂载或 KeepAlive。

## 运行细节 {#keyboard-contract}

参见[键盘、对话框例外与 tooltip 命名](../i18n-accessibility.md#operational-details)。在完整组合流程中核对初始/返回焦点，包括不可关闭对话框及已卸载的草稿编辑器。

## 可执行源码 {#source}

<<< @/../examples/tabs.vue

## API {#api}

<!--@include: @/../.generated/components/tabs.zh.md-->
