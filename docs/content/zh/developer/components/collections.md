---
title: "列表与表格"
docId: "developer.components.collections"
translationKey: "developer.components.collections"
locale: "zh"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fc5444b035386095310ebdee2a871812570bfbabb062e34d3ac0e70670b2c333"
translationRevision: "79f73c1db3abc25d7b51323fe54c34765a5ee5cf40258e6679a49768e83c20ff"
---

# 列表与表格 {#lists-and-tables}

<span id="purpose"></span>

选择稳定的键，通过键盘或指针激活记录。排序会改变模型；所属模块提供已排序的行。

## 试用示例 {#example}

选中一行，按 **#** 列排序。列表和表格应保持相同的选中项。

<DemoFrame scenario="settings" locale="zh" route="/components/collections" title="列表与表格示例" />

## 无障碍与恢复 {#accessibility}

用键盘和窄窗口再试一次。如果预览卡住，请重置演示。[所有组件](index.md)

## 运行细节 {#operational-details}

可运行示例将状态保留在父组件。表格绑定 sort 模型，并用 computed 对三行排序；点击表头改变顺序，选择仍保留稳定 ID。标签编辑器将草稿保存在带 key 的子组件之外，输入、切换再返回仍保留各自草稿。标签或对话框自身不保存草稿。应明确选择父状态、保持挂载或 KeepAlive。

## 可执行源码 {#source}

<<< @/../examples/collections.vue

## API {#api}

<!--@include: @/../.generated/components/collections.zh.md-->
