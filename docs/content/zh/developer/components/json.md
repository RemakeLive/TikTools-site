---
title: "JSON 查看与差异比较"
docId: "developer.components.json"
translationKey: "developer.components.json"
locale: "zh"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "06949811040a896616691add1488b3fe1a68f17f662697fe3b80f9effc374d65"
translationRevision: "50a82083ba114c7fe1970b3a3fee1e7b29c0e67da3781bbaf2f46efcfb3b355f"
---

# JSON 查看与差异比较 {#json-view-and-diff}

<span id="purpose"></span>

以代码或树形视图检查大小受限的 JSON，并比较变更。值会被转义；大型文档会被截断，并显示明确提示。

## 试用示例 {#example}

在树中找到 `enabled`。检查差异，确认它从 `false` 变为 `true`，而 `title` 保持不变。

<DemoFrame scenario="settings" locale="zh" route="/components/json" title="JSON 查看与差异比较示例" />

## 无障碍与恢复 {#accessibility}

用键盘和窄窗口再试一次。如果预览卡住，请重置演示。[所有组件](index.md)

## 可执行源码 {#source}

<<< @/../examples/json.vue

## API {#api}

<!--@include: @/../.generated/components/json.zh.md-->
