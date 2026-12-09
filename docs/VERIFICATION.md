# 公開準備時の検証結果

確認日：2026-12-09。対象：0.1.0-alpha.2の公開用ソース。

## 今回の確認済み項目

| 項目 | 結果 |
| --- | --- |
| ロックファイルからのnpm ci | 成功 |
| TypeScript型検査 | 成功 |
| 単体テスト | 26件成功（計算15件・アクセス等11件） |
| ローカルD1 migration | 成功 |
| 本番ビルド | 成功 |
| 本番の匿名アクセス | 画面・API・免責事項が200、サインインへの転送なし |
| 匿名APIの保存・再読込・競合・復元 | 成功 |
| 入力不正・異なる/欠落Origin・本文上限 | 拒否を確認 |
| 任意認証モードの設定不足 | 画面/APIの読み書きとも401、no-storeを確認 |
| 偽装トークン/ヘッダー | 任意認証モードで拒否 |
| JWTの署名・期限・issuer・audience検証 | 単体テストで確認 |
| 公開ファイルのパターン検査 | 指摘なし |
| npm audit | 0件 |
| 画面 | サインインなしの起動、公開範囲の注意書き、免責事項リンクと全文を確認 |

検証環境はmacOS / Node.js 25.4.0。Node.js 24 LTSを推奨し、CIも24に設定しています。今回の変更は25.4.0で検証しました。

package-lock.jsonのSHA-256：`10532c5a33845159bf8a693a7008bf9d4fe847d031a1175421917a99032f0cb0`

## 未実施・範囲外

- この記録は公開準備時のローカル検証です。GitHub上の実行結果は[Actions](https://github.com/striketaksushi-svg/sushi-shikomeru/actions)、公開版は[Releases](https://github.com/striketaksushi-svg/sushi-shikomeru/releases)を参照してください。
- この独立配布版のCloudflare本番配置、実際のAccessアカウントでのサインインは未実施です。
- 実店舗データや開発環境のGit履歴は配布しません。
- 包括的なセキュリティ監査・食品安全評価・法務審査ではありません。

## 再確認

READMEの起動手順と `npm run check`、`npm run build`、`npm audit` を使用してください。本番の匿名アクセスと任意認証の確認コマンドは [設置手順](DEPLOYMENT.md) にあります。API保存テストはサンプル専用のローカルDBで実行してください。
