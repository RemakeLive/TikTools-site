---
title: "设置声音与语音"
docId: "user.plugins.audio"
translationKey: "user.plugins.audio"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "3c5d90feef0e789743684eb0541cfc22b343eb138cd247dfe1b74fcb8b286e9e"
translationRevision: "d288494908495a4051031b63d1fc1e5b633085d83ef7033022825093c7f80a3b"
order: 20
---

# 设置声音与语音 {#set-up-sounds-and-speech}

## 动手试试 {#goal-and-prerequisites}

| 体验 | 打开 |
| --- | --- |
| 浏览器 · TTS | [在浏览器中使用 RemakeLive Studio](../web-app.md#actions) |
| 桌面端 | **自动化** → **操作** → **新建操作…** |

<TourFrame id="automationActionMedia" locale="zh" title="交互式指南：overlay 和声音操作" />

## 测试本地声音 {#test-a-local-sound}

| 设置 | 示例 |
| --- | --- |
| **操作** | 播放声音 · `audio.play` |
| 音量 | `0.2` (0–1) |
| 重叠 | `drop` |

<DocSteps>

1. 选择本地音频文件，先调低音量。
2. 保存操作，并在选择 **运行测试** 前阅读配置。此测试可能播放可听见的声音。
3. 通过预期设备试听。本地播放成功后，将操作关联到带有保守[筛选与冷却](../automations/recipes.md)的事件。

</DocSteps>

<details>
<summary>更多选项</summary>

选择重叠策略：`allow` 允许同时播放，`restart` 重新开始播放，`drop` 在当前声音播放时忽略新的实例。

该操作保留基于路径的媒体引用。RemakeLive Studio 不会将音频文件复制到数据库。请将文件保留在该路径，并在迁移或备份环境时单独包含它。

</details>

## 配置可选语音 {#configure-optional-speech}

<TourFrame id="automationActionTts" locale="zh" title="交互式指南：语音操作 (TTS)" />

<DocSteps>

1. [插件](index.md) → TTS
2. 核对服务地址，按需登录。从目录中选择提供商、语言和声音。
3. `你好，露娜` → **测试**

</DocSteps>

<details>
<summary>SonicBoom</summary>

对 SonicBoom 而言，合成、获准播放及可听播放完成是不同结果。已排队或已开始的响应不能证明有人听到了句子。克隆语音可能慢于聊天到达速度，因此请查看队列或饱和诊断，并限制事件准入数量。

</details>

## 排查问题 {#expected-result-status-and-recovery}

- 没有声音时请检查路径、音量和输出设备。
- TTS 请检查服务及语音目录。请勿在报告中包含私人文本和令牌。
- **最近运行** → [诊断](../preferences/troubleshooting.md)

## 命令行操作 {#command-line-operations}

<details>
<summary>查看命令和选项</summary>

[完整命令参考](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-media.zh.md-->

</details>
