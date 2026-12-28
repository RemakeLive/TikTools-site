---
title: "ComboBox 与 SearchSelect"
docId: "developer.components.selects"
translationKey: "developer.components.selects"
locale: "zh"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "8effc4d2fc192cf5eda7c3bda3ff8684472e5b1cf3bd07c2497768f55bfbab9c"
translationRevision: "af44e52d6e7eb79e65d47af07c641fc3447f9425a96c5b12de0770a4d6fba4ca"
---

# ComboBox 与 SearchSelect {#combobox-and-searchselect}

<span id="purpose"></span>

从带标签的选项中选择稳定值。SearchSelect 同时搜索标签与值；未知的已选值会原样显示。

## 试用示例 {#example}

选择第二项。搜索框与下拉列表共享同一个值。修改其中一项并检查另一项。

<DemoFrame scenario="settings" locale="zh" route="/components/selects" title="ComboBox 与 SearchSelect示例" />

## 无障碍与恢复 {#accessibility}

用键盘和窄窗口再试一次。如果预览卡住，请重置演示。[所有组件](index.md)

## 运行细节 {#operational-details}

加载时也应提供当前已选选项，才能显示标签；缺少选项时回退到原始模型值。`search` 发出查询供所有者选择性远程搜索，内部仍匹配标签与值。方向键/Home/End 在启用选项间移动，Enter 选择活动行。`allowCustom` 开启时，提交文本会去除首尾空白，Escape 取消编辑。除正常选择外，也测试未加载 ID、禁用行及自定义值。

## 运行细节 {#keyboard-contract}

参见[键盘、对话框例外与 tooltip 命名](../i18n-accessibility.md#operational-details)。在完整组合流程中核对初始/返回焦点，包括不可关闭对话框及已卸载的草稿编辑器。

## 可执行源码 {#source}

<<< @/../examples/selects.vue

## API {#api}

<!--@include: @/../.generated/components/selects.zh.md-->
