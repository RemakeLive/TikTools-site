---
title: "最初の LIVE 接続"
docId: "user.start.first-live"
translationKey: "user.start.first-live"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "65a2b36cd6d19fe68f4391e3b4fc9d6a51ab78bce04033c9ca953864df7dfae1"
translationRevision: "7f6e22ac62175056ca17bc91e23125b2691bb6ba091cbd0cc776ddc64adc079e"
order: 30
---

# 最初の LIVE 接続 {#first-live-connection}

## ここで試す {#goal-and-prerequisites}

各パネルでは別々の架空データを使います。公開中の TikTok LIVE を見るには、アカウントで[ウェブ版に接続](web-app.md#connect)してください。

## 接続する {#connect}

**接続** → `demo_creator` → **接続** → **配信中**

<DemoFrame scenario="connection" locale="ja" panel="connection" title="LIVE 接続パネルを操作する" />

## 結果を確認 {#expected-result}

**ライブフィード** → コメントを選択 → 視聴者と時刻を確認

<DemoFrame scenario="feed" locale="ja" panel="feed" title="架空の LIVE イベントを確認する" />

## 監視と再接続 {#monitoring-and-reconnecting}

| 場所 | 操作 |
| --- | --- |
| **監視して自動接続** | **LIVE待機中** → **クリエイターを確認中** |
| **再接続** | 同じ配信者 |
| **切断** | 配信者の切り替え |

## うまくいかない場合 {#recovery}

オフラインなら配信中か確認してから再試行します。認証やレート制限のエラーでは **診断** を読み、表示された再試行条件に従います。連打しても、配信元の期限切れセッションは直りません。

<DocCallout title="セッション Cookie を公開しない" tone="warning">

セッション Cookie が必要な場合はデスクトップの保護された欄にだけ入力し、共有しないでください。

</DocCallout>

[LIVE 接続を管理する](live/connections.md) · [LIVE フィードを読む・調べる](live/feed.md)
