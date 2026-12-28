---
title: "ブラウザーで TikTools を使う"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "19651538bc94e870c52527fa2823087f42686dc3a7baedfb1de1f1a243ad62eb"
translationRevision: "d33cf1ee4b4b9c9a535b43bf00ae8ec2c6310fc844f86eb9bcd93a3072de4ce2"
order: 5
---

# ブラウザーで TikTools を使う {#web-app}

タブを開いたまま[ルールを設定](#profile)してください。`!hello` の挨拶は TikTools のログにだけ記録されます。

## 公開 LIVE に接続する {#connect}

<GuideWalkthrough ids="webConnection feed feedInspector" />

<DocSteps>

1. <a href="../../app/?locale=ja" target="_blank" rel="noopener">TikTools ウェブ版</a> を開きます。ログインするか、**アカウントを作成** からメールアドレスと 8～128 文字のパスワードを登録します。[デモ](first-live.md#connect) では架空のイベントを使います。TikTools アカウントで自分のワークスペースを開けます。
2. **接続** → 公開 LIVE を検索するか配信者のユーザー名を入力 → **接続**
3. **ライブフィード** → 視聴者 → ポイント → **分析**。切断するとセッションの合計と統計が消えます。

</DocSteps>

## 挨拶を用意する {#profile}

<GuideWalkthrough ids="webVariables" />

<DocSteps>

1. **自動化** → **新規プロファイル…** → `Chat`
2. **変数** → **グローバル変数を追加** → `greeting` → テキスト → `こんにちは` → **グローバル変数を保存**
3. **アクション → 新規アクション…** → **メッセージをログに記録** → 名前 `歓迎` → **メッセージ** に下のテンプレートを貼り付ける → **保存**

</DocSteps>

```text
{{ globals.greeting }} {{ event.user.nickname }}
```

アクションを有効にします。グローバル変数は全プロファイルで共有されるため、秘密情報を入れないでください。

## コメントを条件にする {#rule}

<DocSteps>

1. **イベント → 新規イベント** → `挨拶` → **コメントされたとき** → `歓迎`
2. **テンプレート… → メッセージにテキストが含まれる** → `!hello` → 適用 → **保存**
3. **イベントをテスト → データを編集して実行** → 下の JSON を貼り付け → **ドライラン** → `こんにちは Ana`

</DocSteps>

```json
{
  "type": "live.chat",
  "user": { "uniqueId": "ana", "nickname": "Ana" },
  "data": { "comment": "!hello" }
}
```

実行すると音声や通知が流れます。テストではポイントは変わりません。

有効にする → **変更を確定** → **最近の実行**

| 操作 | 結果 |
| --- | --- |
| `!hello` | `こんにちは Ana` |
| `おはよう` | 挨拶なし |

## ウェブ版のアクションを一つずつ試す {#actions}

<GuideWalkthrough ids="webBonus webEvents webSpeak webModerate webPoints webAnalytics" />

ランダム選択をオフにして一つずつ紐付けます。

| 設定 | 例 |
| --- | --- |
| **読み上げ** | 挨拶テンプレート · ローカル音声 · 240 文字 · 3 件まで |
| **ボーナスポイントを付与** | +10 · 視聴者ごとに 30 秒 |
| **チャットを管理** | **コメントされたとき** → `!quiet` → 0 s |

別のルールを作り、`!hello !quiet` を試します。**メッセージを非表示** ではフィード、ポイント、アクションの対象外になります。**読み上げをミュート** は音声だけを止めます。TikTok のメッセージは残ります。

## OBS で Stage Alerts を試す {#stage}

<GuideWalkthrough ids="webPlugins webStageAlerts" />

<DocSteps>

1. **プラグイン → ウェブ版プラグイン** で **Stage Alerts** を探し、**インストール** または **開く** を押します。最初のプロジェクト `stage-alerts` を選ぶか、テスト専用のオーバーレイを作成します。
2. **ギフト** → `{name} さん、{gift} をありがとう！` → **保存**
3. **OBS 出力** → **テスト** → 接続中の全ソースに届くため、配信前にテストします。
4. **オーバーレイ URL をコピー** を押して OBS のブラウザーソースに貼り付けます。該当シーンを表示した状態でもう一度テストします。URL は非公開で管理し、漏れた場合は **トークンを更新** してソースを差し替えるか、**トークンを無効化** してアクセスを止めます。

</DocSteps>

<details>
<summary>リスナーとルールの使い分け</summary>

LIVE に接続したら対象のイベントで **新しいイベントをオーバーレイに送信** をオンにします。メッセージを編集したりイベントを変更したりすると受信がオフになります。条件付きのアラートにはこの設定をオフにして、アラート表示のアクションを `挨拶` に関連付けます。最初のプロジェクトには `main`、別のプロジェクトにはその ID を指定し、アクションでは二重の波括弧の挨拶テンプレートを使います。

</details>

## 困ったとき {#troubleshooting}

<GuideWalkthrough ids="webAccount webSettings" />

- **チャンネルが見つからない。** ユーザー名と配信中かどうかを確認し、アカウントの既存の接続を切ります。接続制限に達したら 1 分待って再試行します。TikTok のセッションが必要なルームには [デスクトップ版](installation.md) を使用します。
- **変更が反映されない。** 同じアカウントで保存済みプロファイルを開き直します。別のタブでクラウド上の内容が更新された場合は、下書きの文章を控えてから最新版を読み込みます。
- **インストールできない。** ネイティブプラグイン、グローバルショートカット、ローカルファイル、外部への HTTP リクエストはデスクトップ版の対応が必要です。**プラグイン** で検索をクリアすると、デスクトップ版の機能とダウンロードリンクが表示されます。**自動化** へのショートカットからはネイティブプラグイン不要のウェブ版アクションにアクセスできます。
