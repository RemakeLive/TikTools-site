---
title: "TikTools ドキュメント"
docId: site.home
translationKey: site.home
locale: "ja"
audience: all
featureStatus: available
contentStatus: reviewed
sourceLocale: "en"
sourceRevision: "dbb07d0e3d406382bc79d34ec6625f8a29a7b8e89a7b5bdadf22532a5a2c74b9"
translationRevision: "8efa4742c349d6d4bef36ceb2ba8043a50e6bb4164f4043911cd223f4ae5c52b"
layout: page
order: 0
---

<DocsHome>

<template #intro>

# TikTools ドキュメント {#tiktools-documentation}

初めての配信設定から、チャットイベントの自動化、プラグインの開発まで。

</template>

<template #actions="{ demoHref }">

<a :href="demoHref" target="_self">TikTools を試す</a>

</template>

<template #start>

## はじめに {#start-here}

1. [**動作要件を確認** <span>自分の環境に合う構成を探します。</span>](./user/requirements.md)
2. [**TikTools をインストール** <span>公開済みバイナリを取得して開きます。</span>](./user/installation.md)
3. [**LIVE に接続** <span>ライブフィードで最初のイベントを確認します。</span>](./user/first-live.md)

</template>

<template #directory>

## ガイド一覧 {#explore-the-guides}

</template>

<template #user>

### [ユーザーガイド](./user/index.md) {#user-guides}

LIVE に接続し、視聴者にポイントを付与して、配信中の反応を自動化。最初のクリックから結果の確認まで、操作ごとのガイドで進められます。

- [ブラウザーで TikTools を使う](./user/web-app.md)
- [最初の自動化を作る](./user/automations/first-rule.md)
- [OBS とオーバーレイを設定する](./user/overlays/index.md)
- [視聴者ポイントを理解する](./user/points/rules.md)

</template>

<template #developer>

### [開発者ガイド](./developer/index.md) {#developer-guides}

Rust ホスト、Vue フロントエンド、型付き Control API を扱います。アプリの開発や拡張はこちらから。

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

ブラウザーデモは、実際の TikTools の UI を架空のデータで動かします。試すためのインストールやアカウントは不要です。実際の配信に必要な準備は、各ガイドで確認できます。

[GitHub のソース](https://github.com/RemakeLive/TikTools-app)

</template>

</DocsHome>
