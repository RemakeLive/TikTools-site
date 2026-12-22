---
title: "OBS 用のオーバーレイを準備する"
docId: "user.overlays.index"
translationKey: "user.overlays.index"
locale: "ja"
audience: "user"
featureStatus: "experimental"
contentStatus: "reviewed"
sourceLocale: "en"
sourceRevision: "c0365c559df967699e4220ca7afe9235e9c5db7ba082f7d3f5e2b52a6f97cd57"
translationRevision: "76d9063a1db9505502510ac7be92e395f00a6ca2fba8ccd9b45bb805a8a9d4ef"
order: 10
---

# OBS 用のオーバーレイを準備する {#prepare-overlays-for-obs}

## 目的と前提条件 {#goal-and-prerequisites}

[#490](https://github.com/RemakeLive/TikTools-app/pull/490) を含むデスクトップ版が対象です。旧版にはエディターが残っている場合があります。 OBS を使うには、プラグイン一覧から任意の Event Gateway をインストールして有効にします。デスクトップアプリにウィジェットエディターは含まれていません。

## 設計とプレビュー {#design-and-preview}

新規作成時は互換ツールで公開したドキュメントの ID を取得します。配布版ゲートウェイでは作成できません。OBS にブラウザソースを追加し、下記 URL の `<id>` とポートを置き換えます。未公開の場合は[プラグインの要件](https://github.com/RemakeLive/plugins-example-tiktools/tree/main/plugins/event-gateway#document-compatibility)を確認してください。

`http://127.0.0.1:17452/widgets/cloud-overlay/#doc=<id>`

元のドキュメント ID とブラウザソースの URL を保持し、OBS とゲートウェイを同じ PC で実行します。既定の動作確認先は `http://127.0.0.1:17452/health`

プラグインのリポジトリにあるエディターは実験段階です。既存のソースにはマニフェスト、コンパイル済みの JavaScript と CSS が必要です。起動だけでは復元できません。

## クラウドにバックアップ {#use-the-cloud-library}

再インストール前にドキュメントとファイルを非公開でバックアップしてください。現在のプラグインは Cloud の履歴管理に未対応です。別の ID で読み込むと URL が変わります。

## 期待される結果と提供状況 {#expected-result-and-status}

トークンを含む旧 URL は公開しないでください。現在の同一オリジンのゲートウェイでは ID を残し、フラグメントからトークンを削除します。 既存のソースを更新し、OBS でテストイベントを確認します。認証情報は URL やスクリーンショットに含めないでください。

## 問題が起きたとき {#recovery}

移行前にすべてのマニフェストと JavaScript、CSS を使用中のディレクトリの外に準備してください。非公開ディレクトリを作成すると全 ID が一斉に切り替わります。旧パッケージに残っていても不足ファイルは 404 になります。

空白の場合はポートを確認し、信頼できるバックアップから同じ ID のファイルを復元します。バックアップがなければ元のファイルを保持し、診断情報を収集します。

## 運用の詳細 {#operational-details}

[RemakeLive/plugins-example-tiktools](https://github.com/RemakeLive/plugins-example-tiktools)
