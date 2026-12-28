---
title: "失敗した操作を診断する"
docId: "user.preferences.troubleshooting"
translationKey: "user.preferences.troubleshooting"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "219f29f73093c6fc891e78e2d0ba6397b9e870f54249cca12a6172492239c359"
translationRevision: "6da0720242eabeaecb8b2ec7a682396f19cd08f2c9cb2bad7d719895f2ad1779"
order: 30
---

# 失敗した操作を診断する {#diagnose-a-failed-operation}

## ここで試す {#goal-and-prerequisites}

**診断**

<TourFrame id="diagnostics" locale="ja" title="デモ: 診断" />

[バックアップ](backups.md)

## 近くの証拠を確認する {#inspect-the-nearest-evidence}

<DocSteps>

1. **ログを表示**
2. 発生元、レベル、文字列で絞ります。
3. 対象を選び、時刻、コード、要求・エンティティ識別子、短い説明を保持します。詳細があれば展開します。
4. 絞った診断をコピーするかテキスト報告を書き出します。失敗したら表示される代替テキストを使います。共有前にトークン、Cookie、招待リンク、個人的内容を除きます。
5. ページ、選択した配信者・プロファイル・プラグイン、操作、期待結果、実結果の短い再現手順を添え、更新前後のどちらかも説明します。

</DocSteps>

## よくある失敗を切り分ける {#isolate-common-failures}

| 場所 | 操作 |
| --- | --- |
| **ライブフィード** | **すべて** → **自動スクロールを再開** → [接続](../live/connections.md) |
| **自動化** | 現在のプロファイル → **イベント** → **アクション** → **最近の実行** |
| **プラグイン** | [プラグインをインストール・管理する](../plugins/index.md) |
| **アプリのアップデート** | [手動更新](../updates.md) |

## 結果を確認 {#expected-result-and-status}

Windows · WebView2 / Linux · WebKitGTK → [動作要件](../requirements.md)

## うまくいかない場合 {#recovery}

原因を修正してから再試行します。リビジョン競合では現在の保存状態を再読み込みして確認します。未確認のリモートコマンドは再送前にジャーナル・状態を確認します。成功した処理の後でタイムアウトする場合があります。起動失敗時はデータを削除せず、パッケージ・バージョンと起動ログを報告します。

## ログファイル {#operational-details}

ウィンドウが開かない場合、ネイティブの `tiktools.log`を確認します。Windows は `%LOCALAPPDATA%/TikTools/logs`、Linux は `${XDG_DATA_HOME:-~/.local/share}/TikTools/logs` が既定です。`TIKTOOLS_HOME` はルート、`TIKTOOLS_LOG_DIR` はログ先を変更します。ログ自体の初期化失敗ではファイルがない場合もあるため、得られる端末・起動エラーを残します。ネイティブログに UI と同じ秘匿処理は保証されません。共有前に確認してください。

<details>
<summary>保持とエクスポート</summary>

診断 は UI のメモリ内ログで、上限は 2,000 件または 2 MiB です。5 秒以内の重複をまとめ、初期表示は 100 件ですが、書き出しはフィルターに一致する全件を含みます。**クリア**はログ全体を消します。終了・再起動・消去・既知 Cloud アカウントの切り替えやログアウト前に証拠を書き出してください。アカウント変更でもこの履歴は消えます。

</details>

## コマンドライン操作 {#command-line-operations}

<details>
<summary>コマンドとオプションを表示</summary>

[完全なコマンドリファレンス](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-system.ja.md-->

</details>
