---
title: "ランキングと競技を理解する"
docId: "user.points.rankings"
translationKey: "user.points.rankings"
locale: "ja"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f9fada312e1b14d01b8a74f0a7b654ec2dade95617fee33b198353134da6c8d3"
translationRevision: "053a668b348ffad10960a504be0b04776f32f42a30de3c66c321dca7261c4edc"
order: 30
---

# ランキングと競技を理解する {#understand-rankings-and-competitions}

## ここで試す {#goal-and-prerequisites}

[ポイント](rules.md) · [ライブフィード](../live/feed.md)

<DemoFrame scenario="points" locale="ja" panel="points" title="ランキングと視聴者ポイントを試す" />

## 適切な表示を使う {#use-the-right-view}

| 場所 | 操作 |
| --- | --- |
| **ポイント** | 視聴者を検索し、ポイント、レベル、視聴者 ID で並べ替えます。 |
| **ライブフィード** | ダイヤと「いいね」のランキングを比較します。 |
| ブラウザソース | [オーバーレイ](../overlays/index.md) |

## 実験的ランキングを設定する {#configure-an-experimental-ranking}

専用の **ランキングとコンテスト** 画面は実験段階です。ルートは `#/rankings` ですが、メインナビゲーションには意図的に表示せず、起動タブとしても復元しません。

<details>
<summary>その他のオプション</summary>

画面が利用できる環境では、配信者1人、ルーム1つ、ユーザー単位のグループ化、セッション期間で始めます。`live.like` / `like.count` など提供されている指標を1つ、重み `1` で追加します。結果件数を控えめにして定義を作成します。フォームは移動期間と日次期間にも対応し、期間・イベント数の上限やタイムゾーン差を明示できます。

ソースを増やす前にスナップショットを読みます。一時停止・再開はランキングの収集に作用し、リセットは意図的にランキング状態を消します。競技の設定と投票関連ソースには独自のグループ化規則があります。ポイントのリセットで競技もリセットされる、またはすべての独自グループが全指標で使えるとは考えないでください。

</details>

## 結果を確認 {#expected-result-and-status}

コメントでポイントが増えてもダイヤやいいねは増えません。ルームと期間を確認して比較します。

## うまくいかない場合 {#recovery}

空のスコアでは配信者、ルーム、ソースの有効状態、期間、一時停止を確認します。非対応のソース・グループの組み合わせは架空のフィールド名で補わず削除します。リセット前に重要データを[バックアップ](../preferences/backups.md) し、報告には定義 ID と診断コードを含めます。

## 詳細と制限 {#operational-details}

ポイント 表は 100 人を取得し、その行だけを検索・並べ替えます。更新や名前順への変更でデータベース全体を検索するわけではありません。フィードのランキングは配信者・ルームのセッションごとに 10 行を表示し、総合 はギフトのダイヤ、いいね はいいね数を集計します。追跡上限は 5,000 人です。保存ポイントとは単位と期間を分けて比較してください。

## コマンドライン操作 {#command-line-operations}

<details>
<summary>コマンドとオプションを表示</summary>

[完全なコマンドリファレンス](../../developer/cli.md)

<!--@include: @/../.generated/cli-domain-ranking.ja.md-->

<!--@include: @/../.generated/cli-domain-competition.ja.md-->

</details>
