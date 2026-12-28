---
title: "実用的な自動化レシピを応用する"
docId: "user.automations.recipes"
translationKey: "user.automations.recipes"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f3247a3a5a82cf8cbbde795d8e9c91bf16487b3698b10c065a75c58a45229ab7"
translationRevision: "00bf7841fe8a586009ac0ab439c429e500d51d0fb0edea6a8c8661648dcad09a"
order: 30
---

# 実用的な自動化レシピを応用する {#adapt-practical-automation-recipes}

## ここで試す {#goal-and-prerequisites}

[ログ記録ルール](first-rule.md) → `core.log`

<DemoFrame scenario="automation" locale="ja" panel="automation" title="自動化ワークスペースを試す" />

## チャットコマンドをマッチさせる {#match-a-chat-command}

<TourFrame id="automationEventChat" locale="ja" title="インタラクティブガイド: チャットイベントとコマンド" />

**コメントされたとき** → **テンプレート…**

| テンプレート | 値 | 一致 | 不一致 |
| --- | --- | --- | --- |
| **特定のコマンド** | `!hello` | `!HELLO Ana` | `/hello` |
| **すべてのコマンド** | — | `/play` · `!help` | `! help` |
| **コマンドの接頭辞** | `/` | `/play` | `!play` |
| **コマンドの引数** | `Blue` | `/play Blue Moon` | `/blue` |
| **メッセージの前方一致** | `!hel` | `!helper` | `/help` |

対応するすべての接頭辞で `hello` を受け付ける条件 → `live.chat` → `event.data.command` → `eq` → `hello`

```text
こんにちは {{ event.user.uniqueId }}
```

| 項目 | `!HELLO Ana` |
| --- | --- |
| `event.data.prefix` | `!` |
| `event.data.command` | `hello` |
| `event.data.args` | `Ana` |

クールダウン → 視聴者ごとに 30 秒

<details>
<summary>引数とロール</summary>

引数付きコマンドには、第2条件として `event.data.args` が空値に等しくない（`neq`）を追加し、引数なしの裸のコマンドが発火しないようにします。引数はアクションテンプレートで <code v-pre>{{ event.data.args }}</code> として読めます — 楽曲リクエストのルールは、そのまま検索アクションへ渡せ、プレフィックス除去の設定が一切要りません。`event.data.comment` を starts-with でフィルタする古いルールは、これまで通り動き続けます。

モデレーター限定またはサブスクライバー限定のリアクションでも同じフィールドルールを使い、`event.user.isModerator` または `event.user.isSubscriber` に `is-true` を指定します。プラットフォームがそのロールを報告しない場合はどちらのフィールドも `null` または存在しないことがあるため、確認したイベントに明示的な `false` があるのでない限り、`is-false` を「モデレーターではない」「サブスクライバーではない」ための確実な条件として使わないでください。

</details>

## 比較演算子を選ぶ {#choose-a-comparison-operator}

| 演算子 | 比較 | 文字 |
| --- | --- | --- |
| `eq` | 完全一致; 両辺が数値なら数値比較 | 大文字小文字を区別 |
| `neq` | 否定の一致; リストでは「どれでもない」 | 大文字小文字を区別 |
| `in` | 前後の空白を無視して値全体がリストの1つに一致 | 区別しない |
| `contains` | 値のどこかに含まれる部分文字列 | 区別しない |
| `starts-with` | 値のプレフィックス | 区別しない |
| `not-starts-with` | プレフィックスがない; リストでは全プレフィックスが不在 | 区別しない |
| `gt` `gte` `lt` `lte` | 数値比較; プレーンテキストには決してマッチしない | — |
| `is-true` `is-false` | 真偽状態; 比較値を取らない | — |

## 条件を満たすギフトを記録する {#record-a-qualifying-gift}

<TourFrame id="automationEventGift" locale="ja" title="インタラクティブガイド: ギフトイベント" />

`live.gift` → `event.data.diamondCount` → `gte` → `10`

```text
{{ event.user.uniqueId }} からのギフト: {{ event.data.giftName }}
```

最初に実際のギフト詳細を確認します。ダイヤモンドの価値、連続回数、完了フラグは別々のフィールドです。完了時だけ反応させるなら、受信ペイロードに `event.data.repeatEnd` があることを確認し、真偽値 true の条件を使います。名前のフィルターだけで、コンボ完了ごとに1回実行されるとは判断できません。

## 共有する反応の頻度を制限する {#bound-a-shared-reaction}

<TourFrame id="automationEventSocial" locale="ja" title="インタラクティブガイド: ソーシャルイベント" />

`live.follow` イベントに全体のクールダウン `10` 秒を設定し、短いログアクションを関連付けます。その間に2人がフォローすると、後の反応が抑制されることがあります。視聴者ごとに機会が必要ならユーザー別の範囲を使います。

## 実行を確認 {#expected-result-and-status}

**最近の実行**

| テスト入力 | ログ |
| --- | --- |
| `!hello` · `/HELLO` · `-Hello` | `hello` |
| `diamondCount = 9` | 一致なし |
| `diamondCount = 10` | `live.gift` |

## うまくいかない場合 {#recovery}

失敗したらログ1つに戻し、ペイロードを確認して一時的に条件を簡単にします。調査中も混雑した配信の制限を解除しないでください。音声、ポイント、HTTP、プラグインのテストでは実際の処理が動きます。追加前に[音声設定](../plugins/audio.md)、[変数](variables.md)、[実行時の診断](../preferences/troubleshooting.md) を確認します。

<details>
<summary>その他のオプション</summary>

複数のアクションでは一覧を順に並べ、全手順が必要なら全アクション実行モードを維持します。ランダムモードは1つを選ぶ方式で、全手順をランダム順に実行する方式ではありません。後続手順を待たせる場合だけ `core.delay` を追加します。

</details>

<TourFrame id="automationEventRoom" locale="ja" title="インタラクティブガイド: ルームイベント" />

<TourFrame id="automationActionHttp" locale="ja" title="インタラクティブガイド: Webhookアクション (HTTP)" />

<TourFrame id="automationActionVars" locale="ja" title="インタラクティブガイド: アクション内の変数" />
