---
title: "诊断失败的操作"
docId: "user.preferences.troubleshooting"
translationKey: "user.preferences.troubleshooting"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "219f29f73093c6fc891e78e2d0ba6397b9e870f54249cca12a6172492239c359"
translationRevision: "646ab0c0142f84917a43418a29d75f83206e67d677f3aff9806605c89dcf2b67"
order: 30
---

# 诊断失败的操作 {#diagnose-a-failed-operation}

## 动手试试 {#goal-and-prerequisites}

**诊断**

<TourFrame id="diagnostics" locale="zh" title="演示：诊断" />

[备份](backups.md)

## 查看最直接的证据 {#inspect-the-nearest-evidence}

<DocSteps>

1. **查看日志**
2. 按来源、级别或文本筛选。
3. 选择相关条目，保留时间、代码、请求/实体标识符及简短说明。有详情时展开查看。
4. 复制筛选后的诊断信息或导出文本报告。剪贴板/导出失败时，使用显示的备用文本。分享前检查并移除私有令牌、Cookie、邀请链接及个人内容。
5. 提供简短复现步骤：页面、所选主播/配置/插件、执行操作、预期结果和实际结果。说明发生在更新前还是更新后。

</DocSteps>

## 隔离常见故障 {#isolate-common-failures}

| 位置 | 操作 |
| --- | --- |
| **实时动态** | **全部** → **恢复自动滚动** → [连接](../live/connections.md) |
| **自动化** | 当前配置 → **事件** → **操作** → **最近运行** |
| **插件** | [安装与管理插件](../plugins/index.md) |
| **应用更新** | [手动更新指南](../updates.md) |

## 检查结果 {#expected-result-and-status}

Windows · WebView2 / Linux · WebKitGTK → [系统要求](../requirements.md)

## 排查问题 {#recovery}

修正具体原因后再重试。修订冲突时，重新加载并审查当前保存状态。远程命令未确认时，先检查日志/状态再发送另一个命令：超时也可能发生在效果已成功之后。启动失败时，报告安装包、版本及启动日志，不要直接删除数据目录。

## 日志文件 {#operational-details}

窗口无法打开时，查看原生日志 `tiktools.log`：Windows 默认在 `%LOCALAPPDATA%/TikTools/logs`，Linux 在 `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs`。`TIKTOOLS_HOME` 改变根目录，`TIKTOOLS_LOG_DIR` 覆盖日志目录。日志初始化自身失败时文件可能不存在，请保留可获得的终端/启动错误。原生日志不保证具备界面脱敏，分享前务必人工检查。

<details>
<summary>保留与导出</summary>

诊断 是内存中的界面日志，上限为 2,000 条或 2 MiB；五秒内的重复项会合并。界面初始显示 100 条，导出包含所有匹配筛选的条目，而**清空**会删除整个日志。关闭、重启、清空或切换/退出已知 Cloud 账户前，请先复制或导出证据；这些账户切换会清空该界面历史。

</details>

## 命令行操作 {#command-line-operations}

<details>
<summary>查看命令和选项</summary>

[完整命令参考](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-system.zh.md-->

</details>
