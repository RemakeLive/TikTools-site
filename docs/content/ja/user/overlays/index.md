---
title: "OBS 用のオーバーレイを準備する"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "ja"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "f5761b4efc7a25cf09a376e18e68b273c05e0f50daf8e15c2ea4ae982682fe61"
translationRevision: "eec010659833403fcde8ed571feb0e5f9438236c38e7bf5f48039154d0df7192"
order: 10
---

# OBS 用のオーバーレイを準備する {#prepare-overlays-for-obs}

## 目的と前提条件 {#goal-and-prerequisites}

OBS を使うには、プラグイン一覧から任意の Event Gateway をインストールして有効にします。デスクトップアプリにウィジェットエディターは含まれていません。

## 設計とプレビュー {#design-and-preview}

元のドキュメント ID とブラウザソースの URL を保持し、OBS とゲートウェイを同じ PC で実行します。既定の動作確認先は `http://127.0.0.1:17452/health`

プラグインのリポジトリにあるエディターは実験段階です。既存のソースにはマニフェスト、コンパイル済みの JavaScript と CSS が必要です。起動だけでは復元できません。

## クラウドにバックアップ {#use-the-cloud-library}

再インストール前にドキュメントとファイルを非公開でバックアップしてください。現在のプラグインは Cloud の履歴管理に未対応です。別の ID で読み込むと URL が変わります。

## 期待される結果と提供状況 {#expected-result-and-status}

既存のソースを更新し、OBS でテストイベントを確認します。認証情報は URL やスクリーンショットに含めないでください。

## 問題が起きたとき {#recovery}

空白の場合はポートを確認し、信頼できるバックアップから同じ ID のファイルを復元します。バックアップがなければ元のファイルを保持し、診断情報を収集します。

## 運用の詳細 {#operational-details}

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)

`/widgets/cloud-overlay/#doc=<id>`
