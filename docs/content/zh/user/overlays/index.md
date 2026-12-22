---
title: "为 OBS 准备叠加层"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "zh"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "c0365c559df967699e4220ca7afe9235e9c5db7ba082f7d3f5e2b52a6f97cd57"
translationRevision: "7272fb90a76ba548df9ba4c9809d414b95555bc1458c2fcb183118494ed1dc47"
order: 10
---

# 为 OBS 准备叠加层 {#prepare-overlays-for-obs}

## 目标与前置条件 {#goal-and-prerequisites}

适用于包含 [#490](https://github.com/RemakeLive/TikTools-app/pull/490) 的桌面版本。旧版可能仍提供编辑器。 如需使用 OBS，请从插件列表中安装并启用可选插件 Event Gateway。桌面应用不含内置组件编辑器。

## 设计与预览 {#design-and-preview}

首次使用时，请从兼容发布工具获取已发布的文档 ID。随包提供的网关不能创建文档。在 OBS 中添加浏览器源，使用以下网址并替换 `<id>` 和端口。尚未发布文档时，请查看[插件要求](https://github.com/RemakeLive/plugins-example-tiktools/tree/main/plugins/event-gateway#document-compatibility)。

`http://127.0.0.1:17452/widgets/cloud-overlay/#doc=<id>`

保留原文档 ID 和浏览器源网址，在同一台电脑上运行网关和 OBS。默认健康检查地址为 `http://127.0.0.1:17452/health`

插件仓库中的编辑器仍处于实验阶段。现有源需要清单、已编译的 JavaScript 和 CSS。仅启动网关无法恢复丢失的文档。

## 备份到云端 {#use-the-cloud-library}

重新安装前，请私下备份文档和文件。当前插件不支持管理 Cloud 历史版本。以新 ID 导入副本会改变网址。

## 预期结果与状态 {#expected-result-and-status}

请勿公开含令牌的旧网址。对于当前同源网关，请保留文档 ID 并从网址片段中删除令牌。 刷新现有浏览器源，在 OBS 中验证测试事件。网址和截图中请勿包含凭据。

## 恢复方法 {#recovery}

迁移前请在当前目录之外备齐全部清单、JavaScript 和 CSS 文件。创建私有文档目录会一次性切换全部 ID。即使旧包中仍有对应文件，缺失的文件也会返回 404。

如显示空白，请检查端口并从可信备份中恢复相同 ID 的文件。如无备份，请保留原文件并收集诊断信息。

## 运行细节 {#operational-details}

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)
