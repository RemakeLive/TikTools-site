---
title: "LIVE フィードを読む・調べる"
docId: "user.live.feed"
translationKey: "user.live.feed"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e6baa6972a22c3d56e9b7e7da61c40d192208e571ca9e7f5d95a329eb854abea"
translationRevision: "7458820522d4773a942667a6fb1f389fedb04cc68fe7c4e000b3d227592cc55a"
order: 20
---

# LIVE フィードを読む・調べる {#read-and-inspect-the-live-feed}

## ここで試す {#goal-and-prerequisites}

[LIVE 接続](connections.md) → **ライブフィード** → **チャット** → `Luna`

<DemoFrame scenario="feed" locale="ja" title="デモ: フィード" />

## 動きを確認する {#inspect-activity}

<DocSteps>

1. **自動スクロールを一時停止** → スクロールだけが止まり、イベントとルールは続きます。
2. イベントを選びインスペクターを開きます。
3. 視聴者名かアバターで追跡プロフィールを開きます。
4. **すべて** → **自動スクロールを再開**

</DocSteps>

## 結果を確認 {#expected-result-and-status}

イベントと視聴者を確認します。バッジがない場合、役割は不明かもしれません。

[分析](../points/statistics.md)

## うまくいかない場合 {#recovery}

空ならフィルターを外し、スクロールを再開して接続状態を確認します。静かなルームでも正常な場合があります。同じ配信者への再接続は対象を保持し、切り替えると対象が変わります。**フィードを消去** は作業用フィードだけを消し、ポイントや統計はリセットしません。欠落表示は[診断](../preferences/troubleshooting.md) で調べ、表示にない行がすべて配信元でも失われたとは判断しないでください。

## 詳細と制限 {#operational-details}

<details>
<summary>ロールと履歴</summary>

TikTok が投稿者を現在のクリエイターのモデレーターまたはサブスクライバーとして報告した場合、チャット、エモートチャット、ギフトの行に **モデ** または **サブ** バッジが表示されます。バッジのない行は、プラットフォームが不明な値を省略することがあるため、逆の状態を証明しません。自動化フィルターでは `event.user.isModerator` と `event.user.isSubscriber` を確認できます。値が `null` または存在しない場合は false ではなく不明です。

この版の表示保持は最大 300 件、表示待ちの一時保存は最大 900 件です。最も古いギフト以外の行から除き、他の種類がなくなってからギフトを除きます。そのため古いギフトが新しいチャットより長く残る場合があります。スクロール停止中も受信は続き、保持は保証されません。フィルターでは消えた行を戻せません。欠落表示を理由にポイントやアクションを再実行しないでください。

</details>
