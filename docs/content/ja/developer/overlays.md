---
title: "Widget SDK・ゲートウェイ・オーバーレイの境界"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "ja"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "67c8c1532f4009f8735fad9308dae59f1af33348a7c5a95f2b795e8276424874"
translationRevision: "948d7231db340d1b6d036dd79c48a6a3afdf26fc172e33dc9266ef5a51f09768"
order: 170
---

# Widget SDK・ゲートウェイ・オーバーレイの境界 {#widget-sdk-gateway-and-overlay-boundaries}

## 目的と前提条件 {#goal-and-prerequisites}

OBS を使うには、プラグイン一覧から任意の Event Gateway をインストールして有効にします。デスクトップアプリにウィジェットエディターは含まれていません。

## テンプレートを追加する {#add-a-template}

プラグインのリポジトリにあるエディターは実験段階です。既存のソースにはマニフェスト、コンパイル済みの JavaScript と CSS が必要です。起動だけでは復元できません。

プラグインのリポジトリでウィジェットをビルドしてテストします。動作の定義ファイルは `src/widgets/runtime/behavior/factory.ts`

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

```sh
bun install --frozen-lockfile
bun run widgets
bun run test
```

## ゲートウェイのプロトコル {#gateway-protocol}

`src/widgets/shared/gateway-client.ts` が認証、購読、ハートビート、再接続、欠落報告を担当します。ウィジェットは TikTok に直接接続せず、正規のドメイン包みを受け取ります。エンドポイントは `/ws/widgets` で、完全な外部ゲートウェイクライアント API とは異なります。共有パーサーを使い、完全なゲートウェイトークンをメイン WebView に渡さず認証境界を守ります。

## 期待される結果と提供状況 {#expected-result-and-status}

既存のソースを更新し、OBS でテストイベントを確認します。認証情報は URL やスクリーンショットに含めないでください。

## 問題が起きたとき {#recovery}

空白の場合はポートを確認し、信頼できるバックアップから同じ ID のファイルを復元します。バックアップがなければ元のファイルを保持し、診断情報を収集します。

## 運用の詳細 {#operational-details}

Rust と Chromium をインストールし、プラグインリポジトリで実際のゲートウェイをテストします。OBS でもライブイベントを使って URL を確認してください。

```sh
bun x --no-install playwright test --config src/widgets/playwright.gateway.config.ts
```
