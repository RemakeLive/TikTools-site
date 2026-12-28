---
title: "共同操作とチームアクセスを準備する"
docId: "user.cloud.collaboration"
translationKey: "user.cloud.collaboration"
locale: "ja"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ff02ded7f2fab2315c93879c451c38ce7f031b273497698028283fb8a2adcc18"
translationRevision: "2be859171d24a53f1736d676f0657f4e9c6edf232a311ed899958d5f0e4eecb4"
order: 30
---

# 共同操作とチームアクセスを準備する {#prepare-collaboration-and-team-access}

## 準備 {#goal-and-prerequisites}

[Cloud ログイン](account.md) → **プラグイン** → `tiktools.remote-control`

テスト用のアカウントを 2 つと対応するリレーを使い、`observer` で始めます。

## リモートアクセスを設定する {#configure-remote-access}

<DocSteps>

1. `tiktools.remote-control` をインストールして有効にし、**リモート操作** ページを開きます。
2. チームを作成し、**この PC** をホストとして登録して識別しやすいデバイス名を付けます。リレーリンクを開始し、ステータスが `ready` になるまで待ちます。
3. 招待を作成し、一度だけ表示されるトークンを信頼できる経路で渡します。招待は承認済みのアクティブセッションではありません。

</DocSteps>

## コントローラーデバイスを準備する {#prepare-a-controller-device}

<DocSteps>

1. コントローラー側のデバイスで独自のアカウントにログインし、コントローラーとして登録して招待トークンを引き換えます。所有者に保留中のリクエストが表示されます。
2. 保留中のリクエストと要求された役割を確認します。期待するオペレーターだけを承認してください。付与はホストリンクが確認するまで `pendingHost` のままです。

</DocSteps>

## 結果を確認 {#expected-result-and-status}

読み取りを試し、許可を取り消した後に同じ操作が拒否されることを確認します。

## うまくいかない場合 {#recovery}

古い付与の場合はアクセスを取り消し、ホストリンクの更新後に再確認します。未確認のコマンドは、再試行前に記録された結果を確認します。セッション終了時はリレーリンクを停止するかアクセスを取り消します。招待トークンや認証情報は公開の[診断レポート](../preferences/troubleshooting.md)に含めないでください。

## 詳細と制限 {#operational-details}

[役割と確認の契約](../../developer/collaboration.md#operational-details) · [トランスポート](../../developer/transports.md)

<details>
<summary>仕組み</summary>

委譲された定義の編集、所有者としての定義の採用、委譲された実行の承認は別々の判断です。保存されたソース、参照されるアクション、権限を対象のレビューで読みます。定義のプレビューだけでは副作用は許可されません。

すべてのリモートコマンドはホストのケーパビリティゲート（`remote.command.dispatch`、`remote.pair.list`、`remote.grant.list`、`remote.grant.revoke`、`remote.controller.ticket`）を通過し、プラグインは Control API や完全な bearer トークンを受け取りません。アクティブなトランスポートやチームへの参加だけではネイティブアクセスは付与されません。Observer は読み取り指向、moderator は一部の操作を追加し、automationEditor は一部の編集を追加し、custom には明示的にレビューされたポリシーが必要です。いずれも無制限のスクリプトや副作用を許可しません。現在の境界については[役割と確認の契約](../../developer/collaboration.md#operational-details)と[トランスポート](../../developer/transports.md)を参照してください。

</details>
