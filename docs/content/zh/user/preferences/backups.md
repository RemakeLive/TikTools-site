---
title: "备份与恢复本地工作"
docId: "user.preferences.backups"
translationKey: "user.preferences.backups"
locale: "zh"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fdd61ff0ec05b8e7a129025689ca9d1dc95b56a8160b8fcfe2574fa28caa6603"
translationRevision: "3b9135ee55f7ce72a21d7d6aa3966b0a61923ff32d878697357dbfb3c857c228"
order: 20
---

# 备份与恢复本地工作 {#back-up-and-restore-local-work}

## 准备工作 {#goal-and-prerequisites}

在应用中导出配置。复制数据目录前请先退出 RemakeLive Studio。

[云端备份](../cloud/account.md#back-up-to-your-account)

## 导出可复用的定义 {#export-reusable-definitions}

| 导出 | 文件 |
| --- | --- |
| **自动化** · 当前配置 | `.tikprofile.json` |
| [导入模板与管理配置](../automations/templates.md) | `.tiktemplate.json` |

分享前检查导出文件。模板可能包含目标地址及配置值。配置导出不包含余额、统计、运行时变量、媒体文件或账户凭据。

## 复制本地数据 {#copy-the-local-data}

| 系统 | 数据目录 |
| --- | --- |
| Windows | `%LOCALAPPDATA%\TikTools` |
| Linux | `${XDG_DATA_HOME:-~/.local/share}/TikTools` |

<DocSteps>

1. 停止直播活动和协作服务，然后正常退出 RemakeLive Studio。等待宿主停止写入。
2. 将根目录及所有单独覆盖的数据、插件、插件数据和插件存储目录复制到带日期的备份文件夹。复制已关闭数据库的完整目录，包括现存 SQLite 附属文件，不要只挑选一个 `.db` 文件。
3. 单独保存引用的音频文件：音频操作保存路径，不导入声音字节。将应用版本和自定义目录位置与备份一同记录。
4. 保护该副本，因为本地配置可能含有私有值。Cloud 身份验证保存在操作系统凭据存储中，不会随此文件夹复制转移。

</DocSteps>

## 恢复与验证 {#restore-and-verify}

<DocSteps>

1. 将当前文件夹单独保留，以备恢复。
2. 关闭 RemakeLive Studio 后恢复副本，再启动兼容的版本。
3. 当前配置 → **积分** → **变量** → [设置声音与语音](../plugins/audio.md)

</DocSteps>

## 排查问题 {#expected-result-status-and-recovery}

关闭应用后的复制，以及这里说明的导入/导出入口，都是可用的恢复方法，但不保证任意版本之间都能恢复。Cloud 更改不是完整备份。如果恢复后的版本拒绝数据，请停止并回到保留副本；重新安装旧二进制文件不会撤销数据库迁移。请参阅[更新](../updates.md)和[故障排查](troubleshooting.md)。

## 默认路径 {#operational-details}

<details>
<summary>自定义目录</summary>

单独的路径覆盖优先于 `TIKTOOLS_HOME`：`TIKTOOLS_DATA_DIR` 存放数据库，`TIKTOOLS_PLUGINS_DIR` 存放已安装包，`TIKTOOLS_PLUGIN_DATA_DIR` 存放插件状态，`TIKTOOLS_PLUGIN_STORE_DIR` 选择包存储。`TIKTOOLS_LOG_DIR` 和 `TIKTOOLS_TEMP_DIR` 分别选择日志与临时文件目录。相对值以启动工作目录解析。备份前，通过 `tiktools api call system.info --json` 查看实际路径，并记录继承的覆盖变量；停止宿主后复制数据、包和状态目录，包括现存 WAL/SHM 文件。日志只是支持证据，不能代替数据库。

`system.info` 报告实际 home/dataDir；其他目录需按宿主真实启动环境解析，不能只查看另一终端。`system.health` 提供 数据分析 ready/待处理及 LIVE 入口计数。

</details>
