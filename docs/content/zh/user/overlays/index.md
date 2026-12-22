---
title: "为 OBS 准备叠加层"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "zh"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f5761b4efc7a25cf09a376e18e68b273c05e0f50daf8e15c2ea4ae982682fe61"
translationRevision: "9661a2a10a8f99e3cb17570690a812acfbe2a25b4e65092bbaed5d28f203b4e8"
order: 10
---

# 为 OBS 准备叠加层 {#prepare-overlays-for-obs}

## 目标与前置条件 {#goal-and-prerequisites}

如需使用 OBS，请从插件列表中安装并启用可选插件 Event Gateway。桌面应用不含内置组件编辑器。

## 设计与预览 {#design-and-preview}

保留原文档 ID 和浏览器源网址，在同一台电脑上运行网关和 OBS。默认健康检查地址为 `http://127.0.0.1:17452/health`

插件仓库中的编辑器仍处于实验阶段。现有源需要清单、已编译的 JavaScript 和 CSS。仅启动网关无法恢复丢失的文档。

## 备份到云端 {#use-the-cloud-library}

重新安装前，请私下备份文档和文件。当前插件不支持管理 Cloud 历史版本。以新 ID 导入副本会改变网址。

## 预期结果与状态 {#expected-result-and-status}

刷新现有浏览器源，在 OBS 中验证测试事件。网址和截图中请勿包含凭据。

## 恢复方法 {#recovery}

如显示空白，请检查端口并从可信备份中恢复相同 ID 的文件。如无备份，请保留原文件并收集诊断信息。

## 运行细节 {#operational-details}

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

`/widgets/cloud-overlay/#doc=<id>`
