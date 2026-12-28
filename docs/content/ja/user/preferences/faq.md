---
title: "よくある質問"
docId: "user.preferences.faq"
translationKey: "user.preferences.faq"
locale: "ja"
audience: "user"
featureStatus: "available"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "b9fa2c3ff8a6342c573d59779c0810fd8753991ec0e7703542f9efd389b832df"
translationRevision: "ddef8b7640cf622e798f1d33b36185a05f6aa032d4847674053bea2510c869cf"
order: 40
---

# よくある質問 {#frequently-asked-questions}

## 準備 {#goal-and-prerequisites}

[動作要件](../requirements.md)

## Cloud サインインで TikTok に接続できますか？ {#does-cloud-sign-in-connect-tiktok}

いいえ。[接続](../live/connections.md) で配信者を選んで接続します。TikTok の Cookie が必要な場合はデスクトップ版の専用の保護された欄にだけ入力してください。

## 接続済みなのにフィードが空なのはなぜですか？ {#why-is-a-connected-feed-empty}

**すべて** → **自動スクロールを再開** → **接続**

検索欄を空にして接続を確認します。

## 統計は現在のセッションだけですか？ {#are-statistics-only-for-this-session}

| 対象 | 結果 |
| --- | --- |
| デスクトップ | [分析](../points/statistics.md) · **カスタム** |
| ブラウザー | 現在のセッションのみ |

## テンプレート・変数・ランキングはどこにありますか？ {#where-are-templates-variables-and-rankings}

- [自動化](../automations/templates.md)
- **自動化** → **変数** → [実行時変数の再利用と変更の確認](../automations/variables.md)
- **ポイント** → [ランキングと競技を理解する](../points/rankings.md)

## 保存するとすべて同期されますか？ {#does-saving-synchronize-everything}

デスクトップ → [変更](../cloud/changes.md)

共有前に各コレクションを確認してください。ウェブ版のプロファイルはアカウントに保存されます。

## テストは無害ですか？取り込むとすぐ実行されますか？ {#are-tests-harmless-and-do-imports-run-immediately}

架空のデータを使い、テストには `core.log` だけを紐付けます。音声、HTTP、プラグインでは実際に処理が行われます。

[core.log](../automations/first-rule.md) → [テンプレートのインポートとプロファイルの管理](../automations/templates.md)

インポートや切り替え前に、有効になる項目を確認します。

## うまくいかない場合 {#expected-result-and-recovery}

[バックアップ](backups.md) · [診断レポート](troubleshooting.md)
