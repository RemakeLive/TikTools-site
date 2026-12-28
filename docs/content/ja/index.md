---
title: "RemakeLive Studio ドキュメント"
docId: site.home
translationKey: site.home
locale: "ja"
audience: all
featureStatus: available
contentStatus: reviewed
sourceLocale: "en"
sourceRevision: "84b776bc5d8fd7fcf73216af3b6774a4093c3db5db62c84925ac07aff14c2a5d"
translationRevision: "3f3132c921b380ed83cccba96d040c6565ba4eb098c92a0bc09a4d07f797520c"
layout: page
order: 0
---

<DocsHome>

<template #intro>

# RemakeLive Studio ドキュメント {#tiktools-documentation}

初めての配信設定から、チャットイベントの自動化、プラグインの開発まで。

</template>

<template #actions="{ demoHref }">

<a :href="demoHref" target="_self">RemakeLive Studio を試す</a>

</template>

<template #start>

## はじめに {#start-here}

1. [**動作要件を確認** <span>自分の環境に合う構成を探します。</span>](./user/requirements.md)
2. [**RemakeLive Studio をインストール** <span>公開済みバイナリを取得して開きます。</span>](./user/installation.md)
3. [**LIVE に接続** <span>ライブフィードで最初のイベントを確認します。</span>](./user/first-live.md)

</template>

<template #directory>

## ガイド一覧 {#explore-the-guides}

</template>

<template #user>

### [ユーザーガイド](./user/index.md) {#user-guides}

チャンネルを接続し、チャット参加者に特典を渡します。

- [ブラウザーで RemakeLive Studio を使う](./user/web-app.md)
- [最初の自動化を作る](./user/automations/first-rule.md)
- [OBS とオーバーレイを設定する](./user/overlays/index.md)
- [視聴者ポイントを理解する](./user/points/rules.md)

</template>

<template #developer>

### [開発者ガイド](./developer/index.md) {#developer-guides}

Rust ホストの起動、Vue パネルの編集、プラグインのテストを行います。

- [開発環境を整える](./developer/setup.md)
- [構造と契約を調べる](./developer/architecture.md)
- [最初のプラグインを作る](./developer/plugins/quickstart.md)

</template>

<template #resources>

## リソース {#resources}

- [**UI コンポーネントリファレンス** <span>17系統の操作例、表示状態、ソースコード。</span>](./developer/components/index.md)
- [**トラブルシューティング** <span>診断を見つけ、よくある問題から復旧します。</span>](./user/preferences/troubleshooting.md)
- [**リリースノート** <span>更新前に変更を確認します。</span>](./releases/index.md)

</template>

<template #footer>

登録やインストールをせず、架空のイベントをブラウザで試せます。

[GitHub のソース](https://github.com/RemakeLive/remakelive-studio)

</template>

</DocsHome>
