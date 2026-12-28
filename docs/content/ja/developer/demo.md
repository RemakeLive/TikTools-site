---
title: "ブラウザーデモの構造と制限"
docId: "developer.demo"
translationKey: "developer.demo"
locale: "ja"
audience: "developer"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "cd6540a6bdfdaff593bbb199af28eb50b6afa0cc50d7025cada2fff03cde5886"
translationRevision: "99f016c838eb264da516a46b126f5873a4e93f1623c8232720ee881afbce5e76"
order: 140
---

# ブラウザーデモの構造と制限 {#browser-demo-architecture-and-limits}

<span id="goal-and-prerequisites"></span>

接続とイベントの操作を試せます。公開カタログのローカル例を使うため、アプリの読み込みや API 呼び出しは不要です。

<GuideWalkthrough ids="webConnection webEvents" />

## コンポーネントと Markdown {#components-and-markdown}

Markdown に貼り付けます。ガイドはページと同じ言語になります。ID は `api/v1/site-api.json` で確認します。

```vue
<GuideWalkthrough ids="webConnection webEvents" />
```

実際の Vue パネルを架空データで試すには `DemoFrame` を埋め込みます。言語とシナリオに合うパネルを選びます。画面を移動するツアーには `TourFrame` を使います。

```vue
<DemoFrame scenario="connection" locale="ja" panel="connection" title="LIVE 接続パネルを操作する" />
```

## ビルドと調査 {#build-and-inspect}

アプリの `remakelive-studio` で `src/web/features/guided-help/tours/` を編集し、デモをビルドしてカタログを書き出します。

```sh
bun ci
bun scripts/task.ts demo build
bun scripts/build/generate-site-artifacts.ts
```

次に `remakelive-studio-site` の `docs/contracts/` を更新し、6 言語を確認します。

```sh
bun ci
bun run docs:check
bun run site:build
```

## アプリの境界を維持する {#preserve-the-application-boundary}

フレームごとにインスタンスを分け、再生操作の前にオリジン、送信元ウィンドウ、インスタンスを確認します。任意の RPC は拒否します。

<span id="expected-result-and-status"></span>

## 復旧と検証 {#recovery-and-verification}

片方のフレームをリセットし、もう片方の進行が保たれるか確認します。実際のイベント送信や配信サービスへの接続が起きたら停止してください。 [テスト](testing.md)
