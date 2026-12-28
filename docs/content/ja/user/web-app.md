---
title: "ブラウザーで RemakeLive Studio を使う"
docId: "user.start.web-app"
translationKey: "user.start.web-app"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "fdf1403b5aab716aa31d2d368f42c1f1512854c5038e7b2e321393bdb75a64a5"
translationRevision: "9dde6c3fb2bac86f3017c7869f2a216467dff714e2b70984a35d55df8f890f1e"
order: 5
---

# ブラウザーで RemakeLive Studio を使う {#web-app}

<a href="../../app/login.html?locale=ja" target="_blank" rel="noopener">RemakeLive Studio にログイン</a> · ログインしたままトップページに戻れます。自動化を実行するにはアプリのタブを開いておきます。

[挨拶を設定](#profile)すると、`!hello` に対する挨拶が RemakeLive Studio のログにだけ記録されます。

## 公開 LIVE に接続する {#connect}

<GuideWalkthrough ids="webConnection feed feedInspector" />

<DocSteps>

1. <a href="../../app/?locale=ja" target="_blank" rel="noopener">RemakeLive Studio ウェブ版</a> を開きます。ログインするか、**アカウントを作成** からメールアドレスと 8～128 文字のパスワードを登録します。[デモ](first-live.md#connect) では架空のイベントを使います。RemakeLive Studio アカウントで自分のワークスペースを開けます。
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
2. **テンプレート… → 特定のコマンド** → `!hello` → 適用 → **保存**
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
| `!hello` · `!HELLO Ana` | `こんにちは Ana` |
| `/hello` · `!helloworld` | 挨拶なし |

[コマンドのテンプレート](automations/recipes.md#match-a-chat-command)

## ウェブ版のアクションを一つずつ試す {#actions}

<GuideWalkthrough ids="webBonus webEvents webSpeak webModerate webPoints webAnalytics" />

**プラグイン** で、読み上げには **Local TTS**、チャットのフィルターには **Neural Moderation** をインストールします。**自動化** に戻り、ランダム選択をオフにしてアクションを一つずつ関連付けます。

| 設定 | 例 |
| --- | --- |
| **読み上げ** | 挨拶テンプレート · ローカル音声 · 240 文字 · 3 件まで |
| **ボーナスポイントを付与** | +10 · 視聴者ごとに 30 秒 |
| **チャットを管理** | **コメントされたとき** → `!quiet` → 0 s |

別のルールを作り、`!hello !quiet` を試します。**メッセージを非表示** ではフィード、ポイント、アクションの対象外になります。**読み上げをミュート** は音声だけを止めます。TikTok のメッセージは残ります。

<details>
<summary>ONNX モデルを読み込むタイミング</summary>

まずは端末の音声とチャットフィルターで試せます。モデルを使う場合はタブごとにプラグインを開き、ダウンロードするかローカルファイルを選びます。容量は Local TTS が約 399 MB、Neural Moderation が約 411 MB です。

フィルターに一致する 220 文字以内のコメントを判定します。低リスクは通過し、中・高リスクには指定したアクションを実行します。長いコメントやモデルが処理中または利用できない場合は元のフィルターが適用されます。

</details>

## OBS で Stage Alerts を使う {#stage}

<GuideWalkthrough ids="webPlugins webStageAlerts" />

<DocSteps>

1. **プラグイン → ウェブ版プラグイン → Stage Alerts** → **インストール** または **開く**
2. 保存済みのプロジェクトを選びます。新しく作る場合は、3D カードなら **新規 3D カード**、テロップなら **新規テキスト** を選びます。どちらも **色** と **表示時間** を調整できます。
3. **ギフト** → `{name} さん、{gift} をありがとう！` → **保存**
4. **プレビュー** に編集内容が反映されます。**OBS 出力** は通知を待ちます。接続中の全ソースに届くため、配信前に **テスト** を押します。
5. **URL を作成してコピー** または **オーバーレイ URL をコピー** を押し、OBS のブラウザーソースに貼り付けます。URL は非公開です。漏れた場合は **トークンを更新** して OBS のリンクを変更するか、**トークンを無効化** してアクセスを止めます。

</DocSteps>

`stage-alerts` や `overlay-caption` など、既存のプロジェクトの ID と OBS リンクはそのまま使えます。新規プロジェクトには専用のリンクがあります。

[デスクトップ用 JSON で 3D カードを移す](overlays/index.md#stage-transfer)

<details>
<summary>現在の通知を Stage Studio で開く</summary>

**Stage Studio** を選びます。エディターを閉じる前、またはスタイルを適用する前に、デザイン全体を JSON または HTML で書き出します。

**スタイルを適用** で下書きに反映されるのは色と表示時間（2、5、10 秒）だけです。**保存** を押すと、サーバー経由で OBS の出力が更新されます。

</details>

<details>
<summary>リスナーとルールの使い分け</summary>

LIVE に接続して **新しいイベントをオーバーレイに送信** をオンにすると、選択した種類のイベントがすべて表示されます。メッセージやイベントを変えると受信が止まります。

挨拶だけを表示する場合は受信をオフにします。**Show alert** を `挨拶` に関連付け、保存済みのプロジェクトを選びます。アクションのテキストに二重の波括弧を使った挨拶テンプレートを貼り付けます。

</details>

## 保存済みのドキュメントを確認して移す {#documents}

<DocSteps>

1. **設定 → アカウントとクラウド → 自分のドキュメント** を開きます。名前や ID で検索し、種類で絞り込み、名前順やサイズ順に並べ替えられます。JSON の行を選ぶと保存済みのリビジョンを確認できます。
2. 個別のファイルはダウンロードアイコンから取得できます。**ZIP をダウンロード** には、絞り込みに関係なくダウンロード可能なすべての JSON が含まれます。読み込み前に ZIP を展開してください。
3. **JSON を読み込む** でファイルを一つ選び、**変更を確認** を開きます。置き換える前に現在の版をダウンロードします。
4. 保存を確定します。設定はすぐに反映されます。読み込んだオーバーレイには新しい ID が付き、専用の OBS リンクが必要です。

</DocSteps>

**JSON を読み込む** では、カスタム画像を含まないデスクトップ版 Stage Alerts v2 のファイルも使えます。ファイルごとに新しい 3D プロジェクトが作成されます。

自動化を置き換えると、すべてのプロフィール、ルール、変数、ポイントの配分が上書きされます。読み込んだイベントは無効です。アクションを確認してから有効にしてください。プラグインは別途インストールします。

## 困ったとき {#troubleshooting}

<GuideWalkthrough ids="webAccount webSettings" />

- **チャンネルが見つからない。** ユーザー名と配信中かどうかを確認し、アカウントの既存の接続を切ります。接続制限に達したら 1 分待って再試行します。TikTok のセッションが必要なルームには [デスクトップ版](installation.md) を使用します。
- **変更が反映されない。** 同じアカウントで保存済みプロファイルを開き直します。別のタブでクラウド上の内容が更新された場合は、下書きの文章を控えてから最新版を読み込みます。
- **デスクトップ版が必要な機能。** ネイティブプラグイン、グローバルショートカット、外部への HTTP リクエストはデスクトップ版で使えます。**プラグイン** で検索をクリアするとダウンロードリンクが表示されます。
