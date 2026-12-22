---
title: "Widget SDK・ゲートウェイ・オーバーレイの境界"
docId: "developer.overlays"
translationKey: "developer.overlays"
locale: "ja"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "23fdfbf7a7f93a64920ca0019cfd14e3de5d3b6215cebd8e04da1f6a88eec6a8"
translationRevision: "dbc01d222947119868f591eb19e33ac29293af14305c7117172039a76d15aa57"
order: 170
---

# Widget SDK・ゲートウェイ・オーバーレイの境界 {#widget-sdk-gateway-and-overlay-boundaries}

## 目的と前提条件 {#goal-and-prerequisites}

[#490](https://github.com/RemakeLive/TikTools-app/pull/490) を含むデスクトップ版が対象です。旧版にはエディターが残っている場合があります。 OBS を使うには、プラグイン一覧から任意の Event Gateway をインストールして有効にします。デスクトップアプリにウィジェットエディターは含まれていません。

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

トークンを含む旧 URL は公開しないでください。現在の同一オリジンのゲートウェイでは ID を残し、フラグメントからトークンを削除します。 既存のソースを更新し、OBS でテストイベントを確認します。認証情報は URL やスクリーンショットに含めないでください。

## 問題が起きたとき {#recovery}

移行前にすべてのマニフェストと JavaScript、CSS を使用中のディレクトリの外に準備してください。非公開ディレクトリを作成すると全 ID が一斉に切り替わります。旧パッケージに残っていても不足ファイルは 404 になります。

空白の場合はポートを確認し、信頼できるバックアップから同じ ID のファイルを復元します。バックアップがなければ元のファイルを保持し、診断情報を収集します。

## 運用の詳細 {#operational-details}

Rust と Chromium をインストールし、プラグインリポジトリで実際のゲートウェイをテストします。OBS でもライブイベントを使って URL を確認してください。

```sh
bun x --no-install playwright test --config src/widgets/playwright.gateway.config.ts
```
