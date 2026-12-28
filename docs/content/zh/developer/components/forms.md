---
title: "表单"
docId: "developer.components.forms"
translationKey: "developer.components.forms"
locale: "zh"
audience: "developer"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "03012440d572ceb96a61ec06cc2830789e6836d4bb70f38c35898dddaa37856d"
translationRevision: "d272f4883b844a781f691aae7be2fb2cdc8159663f3aa84091c76765454d9ace"
---

# 表单 {#forms}

<span id="purpose"></span>

将标签、提示和错误关联到实际控件。表单行同时支持自动关联和明确传递的作用域属性。

## 试用示例 {#example}

选择错误状态，聚焦必填字段，检查 `controlAttrs` 是否将错误关联到输入框。

<DemoFrame scenario="settings" locale="zh" route="/components/forms" title="表单示例" />

## 无障碍与恢复 {#accessibility}

用键盘和窄窗口再试一次。如果预览卡住，请重置演示。[所有组件](index.md)

## 运行细节 {#operational-details}

`BaseSchemaForm` 管理 JSON 对象模型，不负责持久保存。传入 schema、`uiHints.fields`、`fieldOptions`、`fieldErrors`，可选 `suggestionsFor` 与 `openMediaPicker`。字段 hint 的 `showIf:{key,equals,notEquals}` 控制条件显示，`advanced` 归组高级字段。所有者负责加载动态选项并保留已选值；错误以字段名为键，真实媒体选择需要提供 picker。可运行示例包括条件 textarea/media 及控件组。接受的值更新模型，保存时仍需领域/宿主验证。

`BaseFormRow` 默认只推断一个 input，`group=true` 时不自动绑定单控件。默认 slot 提供 `controlAttrs:{id,aria-describedby,aria-invalid,aria-required}`，应传给实际控件。多控件时使用 `group`，分别命名子控件，不要重复同一 id；帮助/错误关联整个组。`useSplitAttrs` 将 class/style 给外层，其余属性/监听给实际控件。文件上传只接受一个文件并检查配置的大小/类型，失败会清空模型并显示错误。选择文件并非远程上传。

## 可执行源码 {#source}

<<< @/../examples/forms.vue

## API {#api}

<!--@include: @/../.generated/components/forms.zh.md-->
