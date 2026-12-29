---
title: "動作要件"
docId: "user.start.requirements"
translationKey: "user.start.requirements"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "792b14c9cabe3349c330b498e48bcdcdfd778c8652a6dfa4c541729d5ba93ab1"
translationRevision: "6fc3872e6a81f35108e85ad499880abe2b444ab4ca92f2bb6e2344a56871b71b"
order: 10
---

# 動作要件 {#requirements}

## 準備 {#goal}

Windows または Linux のグラフィカルセッションが必要です。デスクトップ版は x86_64 向けです。

## 必要なもの {#what-you-need}

| 環境 | ランタイム |
| --- | --- |
| Windows | Microsoft WebView2 |
| Linux | GTK · WebKitGTK |
| TikTok LIVE | インターネット · 配信中のルーム |

- SQLite データ、プラグイン、ログを保存する、インストール先とは別の領域。アプリはユーザーごとのデータディレクトリを使い、実行ファイルを移動してもデータは移動しません。

<details>
<summary>その他のオプション</summary>

Cloud アカウントはアカウント方式のカタログや共同操作に必要で、すべてのローカル編集に必要なわけではありません。ウェブオーバーレイの表示には、ブラウザまたはリンクソースを使える配信ソフトが必要です。音声・TTS 連携には、別途インストールするプラグインと専用のプロバイダー・サービスが必要な場合があります。

</details>

## 環境を確認する {#check-the-environment}

<DocSteps>

1. Windows のインストーラーが不足を報告したら WebView2 をインストールします。Linux の不足ライブラリはディストリビューションのパッケージマネージャーで解決します。
2. [インストール](installation.md)、[最初の LIVE](first-live.md) の順に進みます。

</DocSteps>

## 結果を確認 {#expected-result}

オフラインでもアプリが開き、メインナビゲーションを使えます。

## うまくいかない場合 {#recovery}

空白ウィンドウや起動直後の終了では、起動診断と正確なパッケージバージョンを記録します。AppImage と DEB は異なるインストール形式で、どちらも Android 実行ファイルではありません。その環境については [Termux とヘッドレスの対応範囲](termux.md) を参照します。ソースビルドには開発者ガイドに記載された追加要件があります。

## 詳細と制限 {#operational-details}

ウィンドウが開かない場合はネイティブの `tiktools.log`を確認します。Windows は `%LOCALAPPDATA%/TikTools/logs`、Linux は `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs` ですが、`TIKTOOLS_HOME` または `TIKTOOLS_LOG_DIR` で変わります。ファイル作成前にログ初期化が失敗する場合もあります。端末のエラーを残し、共有前に[診断の保持とプライバシー](preferences/troubleshooting.md#operational-details)を確認してください。
