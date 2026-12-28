---
title: "菜单"
docId: "developer.components.menus"
translationKey: "developer.components.menus"
locale: "zh"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "d63613d38a102b6f2d1680a575b2ed36617931b212a5c1a9c2ae2c001b0ccab5"
translationRevision: "2011382fee7a30c649f13882e45a2e621f39160d5fd4b054dde1919a333b7c4d"
---

# 菜单 {#menus}

<span id="purpose"></span>

将次要命令归入锚定菜单。保持触发控件可访问，关闭后恢复焦点。

## 试用示例 {#example}

选择保存并查看输出的 `save`。再次打开菜单，按 <kbd>Esc</kbd>。

<DemoFrame scenario="settings" locale="zh" route="/components/menus" title="菜单示例" />

## 无障碍与恢复 {#accessibility}

用键盘和窄窗口再试一次。如果预览卡住，请重置演示。[所有组件](index.md)

## 运行细节 {#keyboard-contract}

参见[键盘、对话框例外与 tooltip 命名](../i18n-accessibility.md#operational-details)。在完整组合流程中核对初始/返回焦点，包括不可关闭对话框及已卸载的草稿编辑器。

## 可执行源码 {#source}

<<< @/../examples/menus.vue

## API {#api}

<!--@include: @/../.generated/components/menus.zh.md-->
