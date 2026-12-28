---
title: "テンプレートのインポートとプロファイルの管理"
docId: "user.automations.templates"
translationKey: "user.automations.templates"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "21980d7265394aee9c2a9f676bd6f94e4b8ece3679bd2d4510bcb32eff04a414"
translationRevision: "443c0236eabddf6086417a1a60a975f1a7e8380ed351b7c035bf853cb8dfb21e"
order: 50
---

# テンプレートのインポートとプロファイルの管理 {#import-templates-and-manage-profiles}

## ここで試す {#goal-and-prerequisites}

**自動化**

<DemoFrame scenario="automation" locale="ja" panel="automation" title="自動化ワークスペースを試す" />

## 適切な操作画面を選ぶ {#choose-the-right-surface}

| ファイル | 内容 |
| --- | --- |
| `.tiktemplate.json` | **イベント** → **アクション** |
| `.tikprofile.json` | テンプレートの組み合わせ |

## 確認してインポートする {#review-and-import}

<TourFrame id="automationTemplates" locale="ja" title="インタラクティブガイド: ルールテンプレート" />

<DocSteps>

1. 対象のインポートダイアログを開き、ファイルを選ぶか、対応する JSON を貼り付けます。続行前に準備された名前と出所を確認します。
2. テンプレートではトリガー、アクション種別、パラメーターを確認します。プロファイルでは項目数と共通パラメーターも確認します。
3. 例の送信先、メディアパス、視聴者識別子を自分の構成に合う値に置き換えます。共有用ファイルに認証情報を貼り付けないでください。
4. 適用前に各スイッチを確認します。`enabled` を省略すると有効になる場合があります。
5. 適用・インポートを明示的に実行して結果を待ちます。
6. まずログだけのテストをするか、定義を確認します。HTTP、音声、ポイント、プラグインのテストでは実際の処理が動きます。
7. 確定前に移動先メンバーの有効化とその他の無効化を確認します。

</DocSteps>

## 結果を確認 {#expected-result-and-status}

<code v-pre>{{ params.giftName }}</code> などのパラメーターはテンプレート適用時に解決されます。<code v-pre>{{ event.user.uniqueId }}</code> などの実行時参照は各イベントのために残り、[グローバル変数](variables.md) は実行時に保存済みの共有値を提供します。

## うまくいかない場合 {#recovery}

無効な JSON はパーサーのエラーと期待される文書形式を確認します。任意の JSON の名前を変えても形式は変換されません。リビジョン競合では保存済みライブラリを更新してから再適用します。正常なプロファイルの書き出しを保持し、含まれないデータについては[バックアップ](../preferences/backups.md) を参照してください。

## 詳細と制限 {#operational-details}

<details>
<summary>インポートと有効化</summary>

手動テンプレート import はまずカタログ文書を保存し、適用で関連アクション・イベントを作ります。`enabled` 省略時の parser 既定は true で、適用も値を保持します。手動プロファイル import も項目を所有者レビューへ渡します。Cloud カタログはテンプレートを保存し、Cloud プロファイルは来歴付き変更を準備します。出所・プレビュー成功だけで一律無効とは保証できません。最終比較と保存状態を確認します。CLI では明示的に `tiktools template import file.tiktemplate.json --disabled` または `tiktools template profile-import file.tikprofile.json --disabled` を使います。

プロファイル切り替えは有効状態を変えます。確定すると移動先の全メンバーを有効化し、その他すべてのアクション・イベント（単独項目を含む）を無効化します。以前無効にした移動先メンバーも有効になる場合があります。両方のリストを確認します。副作用にはトリガー・条件・利用可能 runtime が必要で、切り替え自体は Cloud 同期を送りません。

</details>

<details>
<summary>プラグインテンプレート</summary>

インストール済みプラグインも、このカタログに読み取り専用のルールテンプレートを提供できます。プラグインがインストールされ、有効で、利用可能な間だけマージされ、ユーザー所有のコピーにはならずにホストのテンプレートと並んで表示され、無効化またはアンインストールされると消えます。カスタムテンプレートを削除するのではなく、プラグイン側で管理してください。幅 600 px 未満のウィンドウではテンプレートカードがアイコンだけに折りたたまれるため、説明を比較したい場合は検索を使うかウィンドウを広げてください。

</details>

## コマンドライン操作 {#command-line-operations}

<details>
<summary>コマンドとオプションを表示</summary>

[完全なコマンドリファレンス](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-template.ja.md-->

</details>
