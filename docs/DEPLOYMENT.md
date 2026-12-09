# 起動と設置

## ローカルで試す

Node.js 24 LTSとnpmを用意し、`npm ci` → `npm run db:migrate` → `npm run dev` を実行します。表示されたループバックURLを開いてください。サインインもCloudflareアカウントも不要です。

初回アクセス時に架空のサンプルを生成します。データは `.wrangler/state/` に保存されます。開発サーバーはループバック限定です。本番公開には以下の手順を使用してください。

ポートを変える場合、macOS/Linuxは `PORT=5175 npm run dev`、PowerShellは `$env:PORT='5175'; npm run dev` です。

## 標準構成：サインインなしで公開

1つの配置につきWorkerとD1を1組用意します。**URLを知っている人は誰でも、同じ共有データを閲覧・変更・削除できます。** 閲覧専用や利用者ごとのデータ分離はありません。URLを秘密にすることは認証の代わりにはなりません。[免責事項](../DISCLAIMER.md)も確認してください。

必要なものはCloudflareアカウント、利用できる独自ドメイン、Workers・D1の設定権限です。利用条件や費用は設置者が確認してください。Cloudflare Accessは必須ではありません。

1. `npx wrangler login` で自分のCloudflareアカウントへログインします（設置作業用です。アプリ利用者のサインインではありません）。
2. `npx wrangler d1 create sushi-shikomeru-production` で新しいDBを作成します。
3. `wrangler.production.jsonc.example` を、Git対象外の `wrangler.production.jsonc` にコピーします。
4. `routes` のドメインとDB名・IDを自分のものに変更します。`AUTH_MODE` は `none` にします。未設定の場合も認証なしです。
5. このドメインに既存のAccessや別の認証ゲートがある場合、アプリ側の設定だけではサインインはなくなりません。公開する専用ドメインのアクセス範囲を確認してください。
6. 以下の配置コマンドを実行します。ローカルDBの実データはアップロードせず、新しいDBはサンプルから始まります。

```sh
npm ci
npm run check
npx wrangler d1 migrations apply DB --remote --config wrangler.production.jsonc
KITCHEN_WRANGLER_CONFIG=wrangler.production.jsonc npm run build
npx wrangler deploy --config dist/server/wrangler.json
```

PowerShellのビルドは `$env:KITCHEN_WRANGLER_CONFIG='wrangler.production.jsonc'; npm run build` です。ローカル構成へ戻す際はこの変数を解除します。

`dist/server/wrangler.json` で配置先・DB・`AUTH_MODE`を確認してください。標準 `wrangler.jsonc` のダミーDB IDは本番に使えません。`workers_dev` と `preview_urls` はfalseとし、設定したドメインだけを公開します。

公開後はCookieのないブラウザーで画面・免責事項・APIの読み込みと保存を確認してください。個人情報・顧客情報・機密情報は入力しないでください。利用量制限、レート制限、バックアップなどは設置者が用途に応じて整えます。

## 任意：サインインを追加する

認証方式は設置者が選択できます。アプリはChatGPTのログインに依存しません。Cloudflare Accessを使う場合の動作例を同梱しています。

1. `wrangler.access.jsonc.example` を `wrangler.production.jsonc` にコピーします。既存環境を変更する場合、使用中のDB ID・ドメインは引き継いでください。
2. 対象ドメインにCloudflare AccessのSelf-hosted applicationを作成し、許可する人をAllowポリシーで指定します。
3. `AUTH_MODE` を `cloudflare-access` にし、`CF_ACCESS_TEAM_DOMAIN`、`CF_ACCESS_AUD`、`APP_ORIGIN` を設定します。チームドメインに `https://` は付けず、`APP_ORIGIN` はHTTPSのオリジンだけ（末尾 `/` なし）を指定します。
4. 上記のビルド・配置を行います。保護を有効にした状態で設定不足・不正なトークンがあると401で拒否します。不明な `AUTH_MODE` も拒否します。開発用の認証回避はありません。
5. 未認証・不許可ユーザーが `/` と `/api/state` を読み書きできず、許可したユーザーが利用できることを確認します。

トークンの署名・issuer・audience・有効期限・subjectとオリジンを検証します。[Cloudflare公式のJWT検証手順](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/)

別の認証方式を実装する場合は `lib/access.ts` のサーバー側判定を交換し、`worker/index.ts` と `app/api/state/route.ts` のGET/PUT両方を保護してください。画面のボタンを隠すだけではAPIは保護できません。署名・期限・発行先・セッションと、読み書きの権限をサーバーで確認してください。APIの `accessMode`、サイドバーのアクセス範囲表示、免責事項の内容も実際の制限に合わせます。役割分担や複数店舗の分離は別途実装が必要です。

認証を後から付けても、公開中に取得されたデータを回収できるわけではありません。免責事項と利用者への説明は各設置先の運用に合わせて更新してください。

## ローカルで本番の動作を確認

```sh
npm run db:migrate
npm run build
PORT=8789 npm start
```

別ターミナルで `npm run test:production`、`TEST_ORIGIN=http://127.0.0.1:8789 npm run test:api` を実行します。サンプル専用DBで実行してください。

任意の保護モードで未設定時に拒否することは、`PORT=8790 npm start -- --var AUTH_MODE:cloudflare-access` を起動し、`TEST_ORIGIN=http://127.0.0.1:8790 EXPECTED_ACCESS=restricted npm run test:production` で確認できます。実際の認証プロバイダーによるサインイン確認は別途必要です。

## バックアップと更新

```sh
mkdir -p backups
npx wrangler d1 export DB --remote --config wrangler.production.jsonc --output backups/kitchen-backup.sql
```

DBのエクスポートは非公開で保管してください。更新前のバックアップと、空のテスト用DBでの復元確認を行います。稼働中DBへのSQL実行は既存データと衝突する可能性があります。アプリ内に操作履歴からの復元機能はありません。
