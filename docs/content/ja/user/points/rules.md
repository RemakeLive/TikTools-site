---
title: "ポイントルールを設定する"
docId: "user.points.rules"
translationKey: "user.points.rules"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "ca0d6c1387483c298255d18520d0f830f6334ad72a897d17a9024af98db176bb"
translationRevision: "4a4e625eca54612d5685d893fad5896f7020c38e3f335fdd80292ea0e221639f"
order: 10
---

# ポイントルールを設定する {#configure-point-rules}

## メッセージを 1 件試す {#goal-and-prerequisites}

**ポイント** → **ポイントルール** → **チャットメッセージ** → 1

<DemoFrame scenario="points" locale="ja" panel="points" title="ポイントルールと視聴者の残高を操作する" />

## 獲得方針を設定する {#set-the-earning-policy}

<TourFrame id="points" locale="ja" title="インタラクティブガイド: ポイント" />

| 設定 | 例 |
| --- | --- |
| **通貨名** | `Stars` |
| **チャットメッセージ** | 1 |
| **いいね** | 0.1 |
| **サブスクライバーのボーナス** | 0 % |
| **レベルごとのポイント** | 100 |

**ルールを保存** → **ルールを保存しました**

## 結果を確認 {#expected-result-and-status}

[接続](../live/connections.md) で接続し、[フィード](../live/feed.md) の新規チャットを確認してから、**リーダーボードを更新** を選び、該当視聴者を検索します。

| 操作 | 結果 |
| --- | --- |
| **チャットメッセージ** | 1 × 1 = **+1** |
| **いいね** | 10 × 0.1 = **+1** |

<DocCallout title="変更後の残高を比較する" tone="info">

自動化でもポイントを付与すると二重になる場合があります。チャット1件の想定より多く増える場合は、有効な獲得元と自動化を確認してください。

</DocCallout>

## うまくいかない場合 {#recovery}

最初に獲得元のスイッチ、保存済み率、視聴者識別子を確認します。LIVE 接続が有効または処理中の間はリセットがロックされます。計画したリセットの前に切断し、確認内容を読みます。累積残高を消す前に[アプリを閉じてバックアップ](../preferences/backups.md) してください。

## ポイントをリセット {#operational-details}

<DocCallout title="リセットの範囲を確認する" tone="warning">

行メニューのリセットは1人のポイントを `0`、レベルを `1` にし、リセット記録を追加します。**すべてのポイントをリセット** は配信者に関係なく、このインストールに保存された全視聴者の残高を `0`、レベルを `1` にし、ポイント取引履歴を削除します。視聴者レコードと累積カウンターは残り、フィードと分析は消しません。LIVE を切断し、アプリを閉じてバックアップしてから範囲を確認してください。

</DocCallout>

<details>
<summary>レートと調整</summary>

ギフトといいねの率は受信した貢献量を使います。例えば `10` いいね、1件当たり `0.1` ポイントなら、特典適用前に `1` ポイントです。表示の1行が貢献1単位とは限りません。率の変更は以後の付与方針を変え、過去を再計算しません。

手動の加算にも保存済みサブスクライバーのボーナスが適用されます。50% の場合、サブスクライバーへの +100 は +150 になります。−100 の減算には加算ボーナスを適用せず、残高は 0 未満になりません。入力した差分だけで判断せず、結果の残高を確認してください。表の検索は取得済み上位 100 人だけが対象で、見つからなくても保存レコードがないとは限りません。

</details>

## コマンドライン操作 {#command-line-operations}

<details>
<summary>コマンドとオプションを表示</summary>

[完全なコマンドリファレンス](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-points.ja.md-->

</details>
