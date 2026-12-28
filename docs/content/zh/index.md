---
title: "TikTools 文档"
docId: site.home
translationKey: site.home
locale: "zh"
audience: all
featureStatus: available
contentStatus: reviewed
sourceLocale: en
sourceRevision: "dbb07d0e3d406382bc79d34ec6625f8a29a7b8e89a7b5bdadf22532a5a2c74b9"
translationRevision: "c8b553cd50883528c43d466393ae3938078f2f3bb9ff7603fef6478d1424e98f"
layout: page
order: 0
---

<DocsHome>

<template #intro>

# TikTools 文档 {#tiktools-documentation}

设置首次直播、自动处理聊天事件或开发插件。

</template>

<template #actions="{ demoHref }">

<a :href="demoHref" target="_self">试用 TikTools</a>

</template>

<template #start>

## 快速入门 {#start-here}

1. [**查看系统要求** <span>找到适合你的系统环境。</span>](./user/requirements.md)
2. [**安装 TikTools** <span>下载并打开已发布的程序。</span>](./user/installation.md)
3. [**连接直播** <span>在事件流中查看第一批事件。</span>](./user/first-live.md)

</template>

<template #directory>

## 浏览指南 {#explore-the-guides}

</template>

<template #user>

### [用户指南](./user/index.md) {#user-guides}

连接直播、奖励观众，将重要时刻转为自动化操作。跟随指南，从第一次点击走到可检查的结果。

- [在浏览器中使用 TikTools](./user/web-app.md)
- [创建第一条自动化](./user/automations/first-rule.md)
- [设置 OBS 与叠加层](./user/overlays/index.md)
- [了解观众积分](./user/points/rules.md)

</template>

<template #developer>

### [开发者指南](./developer/index.md) {#developer-guides}

开发 Rust 宿主、Vue 前端及类型化控制 API。构建或扩展应用的开发者请从这里开始。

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

浏览器演示运行真实的 TikTools 界面，使用虚构数据。无需安装或注册账户即可试用。指南会说明真实配置所需的条件。

[GitHub 源码](https://github.com/RemakeLive/TikTools-app)

</template>

</DocsHome>
