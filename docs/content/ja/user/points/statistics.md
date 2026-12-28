---
title: "日付を指定して統計を確認する"
docId: "user.points.statistics"
translationKey: "user.points.statistics"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "6f1793a73e4216e7aab714879acc299f7057086fa9735d81b8fe8ddaa9e13bb2"
translationRevision: "7fb6c75887d75c267cff05e7ebe959cb6f66d9e37d3635c05d0a63a6de99ac66"
order: 20
---

# 日付を指定して統計を確認する {#review-statistics-across-dates}

## ここで試す {#goal-and-prerequisites}

[接続](../live/connections.md) → **分析** → **概要**

<DemoFrame scenario="analytics" locale="ja" title="デモ: 統計" />

## 記録済み期間を照会する {#query-the-recorded-period}

<TourFrame id="analytics" locale="ja" title="インタラクティブガイド: 分析" />

<DocSteps>

1. デスクトップ → 配信者のユーザー名 → **今日** / **7日間** / **30日間** / **90日間**
2. 比較前に表示期間とセッション数を読みます。
3. **概要** → **ギフト**
4. **視聴者** → **貢献者を検索…**
5. **セッション**

</DocSteps>

## 結果を確認 {#expected-result-and-status}

| 対象 | 結果 |
| --- | --- |
| デスクトップ | 配信者と期間ごとの記録 |
| ブラウザー | 切断までの現在の配信 |
| **ポイント** | [付与率](rules.md) |

## うまくいかない場合 {#recovery}

データがなければ貢献者検索を消し、期間を広げ、配信者を確認して更新します。ホストエラーでは診断コードを保持し、接続復旧後に再試行します。フィード消去で統計は消えません。新規データディレクトリに過去履歴はないため、環境移行では[バックアップ](../preferences/backups.md) を使います。

## 詳細と制限 {#operational-details}

<details>
<summary>仕組み</summary>

現在のページは配信者と日付範囲でネイティブの `analytics.summary` を呼びます。過去のセッションを含む永続化済み集計を読み、現在のフィード内に残るイベントには限定されません。統計 DB は集計を保存し、チャット全文は保存しません。

**分析**には、選択した配信者と期間の上位貢献者 10 人が表示されます。検索対象は受信した部分集合で、全視聴者検索ではありません。永続集計の期間・単位は、フィードのセッション内ダイヤ・いいねランキングやポイント残高とは異なります。書き出しや比較では配信者・日付・指標も残してください。

</details>
