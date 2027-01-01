---
title: "RemakeLive Studio 文档"
docId: site.home
translationKey: site.home
locale: "zh"
audience: all
featureStatus: available
contentStatus: reviewed
sourceLocale: en
sourceRevision: "5a352cffa744a7933e3928040ed3951d996ffed1758846a9752643398b423c1e"
translationRevision: "90277164657f2d97c4b7c31885bc5374094390a43b1a21f20b95bef172409474"
layout: page
order: 0
---

<DocsHome>

<template #intro>

# 使用文档 {#tiktools-documentation}

设置首次直播、自动处理聊天事件或开发插件。

</template>

<template #actions="{ demoHref }">

<a :href="demoHref" target="_self">体验交互式演示</a>

</template>

<template #start>

## 快速入门 {#start-here}

1. [**查看系统要求** <span>找到适合你的系统环境。</span>](./user/requirements.md)
2. [**安装 RemakeLive Studio** <span>下载并打开已发布的程序。</span>](./user/installation.md)
3. [**连接直播** <span>在事件流中查看第一批事件。</span>](./user/first-live.md)

</template>

<template #directory>

## 浏览指南 {#explore-the-guides}

</template>

<template #user>

### [用户指南](./user/index.md) {#user-guides}

连接频道，奖励参与聊天的观众。

- [在浏览器中使用 RemakeLive Studio](./user/web-app.md)
- [创建第一条自动化](./user/automations/first-rule.md)
- [设置浏览器源](./user/overlays/index.md)
- [了解观众积分](./user/points/rules.md)

</template>

<template #developer>

### [开发者指南](./developer/index.md) {#developer-guides}

运行 Rust 主机，编辑 Vue 面板或测试插件。

- [设置开发环境](./developer/setup.md)
- [探索架构与契约](./developer/architecture.md)
- [构建第一个插件](./developer/plugins/quickstart.md)

</template>

<template #resources>

## 资源 {#resources}

- [**UI 组件参考** <span>17 个组件族，附交互示例、状态与源码。</span>](./developer/components/index.md)
- [**故障排查** <span>查找诊断信息，恢复常见故障。</span>](./user/preferences/troubleshooting.md)
- [**发行说明** <span>更新前先了解变化。</span>](./releases/index.md)

</template>

<template #footer>

无需注册或安装，即可在浏览器中体验模拟事件。

[GitHub 源码](https://github.com/RemakeLive/remakelive-studio)

</template>

</DocsHome>
