---
title: "Windows または Linux にインストールする"
docId: "user.start.installation"
translationKey: "user.start.installation"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "bfde662fa0d1a5901c516c3b916668fcd5d712be0b327b39f11736fa350a1b30"
translationRevision: "8b3521fb2f06d51c83d91352da750592e8c18943b9b101ed7b9d9822bb0aebd0"
order: 20
---

# Windows または Linux にインストールする {#install-windows-or-linux}

## 準備 {#goal-and-prerequisites}

[GitHub リリース](https://github.com/RemakeLive/remakelive-studio/releases)

<DocRequirements title="始める前に">

- [動作要件](requirements.md) を確認し、使用する PC に対応したパッケージを選びます。
- アプリを置き換える前に、起動中の RemakeLive Studio を終了します。
- リリースノートを読み、ダウンロードの検証に使う `SHA256SUMS.txt` を用意します。
- 別のバージョンを試す前に、アプリを停止してデータディレクトリをバックアップします。

</DocRequirements>

## パッケージを選ぶ {#choose-a-package}

<DocTabs label="使用する OS を選ぶ">

<template #windows>

| パッケージ | 用途 |
| --- | --- |
| `installer.exe` | Windows x86_64 · WebView2 |
| `ZIP` | ポータブルフォルダー |

[Windows の手順に進む](#windows)

</template>

<template #linux>

| パッケージ | 用途 |
| --- | --- |
| `installer.AppImage` | Linux x86_64 · `chmod +x` |
| `installer.deb` | Debian / Ubuntu |
| `TAR.GZ` | ポータブルフォルダー |

[Linux の手順に進む](#linux)

</template>

</DocTabs>

## Windows {#windows}

<DocSteps>

1. x86_64 インストーラーを取得し、チェックサムを確認します。
2. RemakeLive Studio を使うユーザーで実行し、求められたら WebView2 をインストールします。
3. RemakeLive Studio を起動し、**設定 → 一般** で表示言語を選びます。
4. 可搬型 ZIP はディレクトリ全体を展開します。`web/` などの同梱リソースを実行ファイルの隣に保ち、コピーした EXE だけを実行しないでください。

</DocSteps>

## Linux {#linux}

<DocSteps>

1. 対応する AppImage、DEB、可搬型アーカイブを取得し、チェックサムを確認します。
2. AppImage はファイルマネージャーで実行を許可するか、取得ファイルに `chmod +x` を実行してから開きます。
3. DEB は実行時依存関係が解決されるよう、システムのパッケージマネージャーでインストールします。
4. TAR.GZ は全体を展開し、同梱リソースを保ったままデスクトップ実行ファイルを起動します。

</DocSteps>

## 結果を確認 {#expected-result}

RemakeLive Studio がオフライン状態で開きます。データはインストール先とは別で、通常 Windows では `%LOCALAPPDATA%/TikTools`、Linux では `~/.local/share/TikTools` に保存されます。

## うまくいかない場合 {#recovery}

ウィンドウが出る前に失敗したら、アカウントや移行設定を変える前に診断と不足ライブラリのエラーを確認します。別バージョンを試す前に、アプリを停止してデータディレクトリをバックアップします。古い実行ファイルの再インストールでは DB 移行は戻りません。[最初の LIVE](first-live.md) または[更新](updates.md) に進みます。

## 詳細と制限 {#operational-details}

ウィンドウが開かない場合はネイティブの `tiktools.log`を確認します。Windows は `%LOCALAPPDATA%/TikTools/logs`、Linux は `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs` ですが、`TIKTOOLS_HOME` または `TIKTOOLS_LOG_DIR` で変わります。ファイル作成前にログ初期化が失敗する場合もあります。端末のエラーを残し、共有前に[診断の保持とプライバシー](preferences/troubleshooting.md#operational-details)を確認してください。
