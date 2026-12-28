---
title: "LIVE 接続を管理する"
docId: "user.live.connections"
translationKey: "user.live.connections"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "e495a824f08528bfdc4b59f62d911562afa82a7cc365f69b184d7ac4e44c3437"
translationRevision: "714592f66cdc528739560543edfe7a48abce4a0d3aa5b9da44635949ed372c54"
order: 10
---

# LIVE 接続を管理する {#manage-live-connections}

## ここで試す {#goal-and-prerequisites}

**接続** → `demo_creator` → **接続**

<DemoFrame scenario="connection" locale="ja" panel="connection" title="LIVE接続パネルを試す" />

[デスクトップ環境](../installation.md) · [動作要件](../requirements.md)

## LIVE プロバイダー {#providers}

**接続** → **プラットフォームを追加** → 複数のプロバイダーが有効な場合は選択します。

## ユーザー名で接続 {#connect-deliberately}

<TourFrame id="connection" locale="ja" title="インタラクティブガイド: クリエイターに接続" />

<DocSteps>

1. **接続** → 配信者のユーザー名
2. Cookie なしで監視をオフにして接続します。
3. **接続** → **配信中** → [ライブフィード](feed.md)

</DocSteps>

セッション Cookie が必要な場合はデスクトップの保護された欄にだけ入力し、共有しないでください。

## 結果を確認 {#expected-result-and-status}

<TourFrame id="feed" locale="ja" title="インタラクティブガイド: ライブフィード" />

<TourFrame id="feedInspector" locale="ja" title="インタラクティブガイド: フィードインスペクター" />

<details>
<summary>その他のオプション</summary>

直接接続に成功した後、監視を有効にして配信開始を待てます。待機・確認中は接続済みとは異なります。固定されたハンドルの編集前に監視を停止します。最近の配信者を選ぶ操作は、入力を埋めるだけでなく接続も開始します。

エクスプローラーには検出したルームが表示されますが、古くなることがあります。利用可能と判断する前に更新してください。下部パネルのプラグインサーバー接続は各サービスの設定で、プラグイン接続済みでも TikTok や Cloud の認証にはなりません。

直接接続、監視、プラグイン接続の操作を利用できます。同じ配信者への再接続はフィードの対象を保持し、配信者の変更は対象を切り替えます。実際の TikTok アクセスは配信元のルームとセッションに依存し、ローカルテストの成功では保証されません。

</details>

## うまくいかない場合 {#recovery}

<TourFrame id="connectionRecovery" locale="ja" title="インタラクティブガイド: 接続の復旧" />

オフラインのルームでは配信中か確認します。セッションやレート制限のエラーでは示された再試行条件に従います。再接続の連打では認証は更新されません。[トラブルシューティング](../preferences/troubleshooting.md) に従い、認証情報を出さずに失敗した要素と時刻を記録します。

## コマンドライン操作 {#command-line-operations}

<details>
<summary>コマンドとオプションを表示</summary>

[完全なコマンドリファレンス](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-live.ja.md-->

</details>
