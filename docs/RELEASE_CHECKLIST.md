# オープンソース公開の手順

対象バージョン：`0.1.0-alpha.2`。ライセンス：MIT。著作権者：寿司仕込めるくん contributors。

公開リポジトリ：[striketaksushi-svg/sushi-shikomeru](https://github.com/striketaksushi-svg/sushi-shikomeru)。以下は今後のリリースや派生版の公開にも利用する手順です。チェック欄は公開済みバージョンの実施記録ではありません。

## 準備済みの構成

このフォルダーをリポジトリのルートとして使用します。元の開発用フォルダー、撮影用サーバー、実データ、依存ライブラリ本体、ビルド出力は含めません。公開ZIPもソースだけを収録します。

## 公開直前に確認すること

- [ ] 標準が認証なしで全員編集可能であることと、免責事項・任意認証の手順を確認する。
- [ ] リポジトリの所有者と名前を決める。名前の候補は `sushi-shikomeru`。
- [ ] 新規のリポジトリを作り、このフォルダーのみを初回コミットする。開発時の履歴を流用しない。
- [ ] `npm ci`、`npm run check`、`npm run build`、`npm audit` を実行する。
- [ ] `git status` と `git diff --cached` で、秘密情報・店舗データ・不要ファイルが入っていないことを確認する。
- [ ] 個別に追加した画像・文章・コードについて公開権利を確認する。既存の依存ライブラリの表記を残す。
- [ ] GitHub Actionsを有効にし、PRのチェックを必須にする。最初の公開前にも同じコマンドを手元で確認する。
- [ ] Dependabot alerts / security updatesとPrivate vulnerability reportingを有効にする。
- [ ] リポジトリ説明、連絡先を確認し、ソースをPublicにする。
- [ ] `v0.1.0-alpha.2` タグとリリースを作成し、初期公開版の範囲と既知の制約を記載する。

Private vulnerability reportingは公開リポジトリの管理者が有効にできます。[GitHub公式の説明](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/report-privately)

## 初回コミットの例

この公開用フォルダー内で実行します。URLは作成した自分のリポジトリへ置き換えます。READMEとLICENSEはすでにあるため、GitHub側で重ねて生成する必要はありません。

```sh
git init -b main
git add .
git status --short
git diff --cached --stat
git diff --cached
git commit -m "Prepare initial open-source release"
git remote add origin https://github.com/YOUR_ACCOUNT/sushi-shikomeru.git
git push -u origin main
```

初回は非公開リポジトリで差分とCIを確認してからPublicへ変更しても構いません。誤って秘密情報を送信した場合は、コミットを削除するだけでなく、該当する鍵を失効・再発行してください。

## リリース説明の案

> 寿司店の献立・在庫・発注記録・仕込み担当・1日のスケジュールをつなぐWebアプリです。日本語UIで、料理ごとのレシピ登録、在庫不足の予測、仕込み計画、LINE共有用画像の生成を行えます。MITライセンスで公開します。
>
> 標準ではサインイン不要で、アクセスした人全員が共有データを閲覧・変更・削除できます。認証は設置者が任意に追加できます。個人情報・機密情報を入力しないでください。初期公開版です。食品の安全性の判定、在庫の自動消費、仕入先への発注送信には対応していません。1店舗ごとに設置し、業務利用前に店舗の運用で検証してください。

## 動画

操作動画は別ファイルです。公開する場合は、サンプルデータだけであることと現行画面との差を確認し、Release添付またはREADMEへのリンクにします。動画・DB・実店舗の画像をソースへ自動追加しないでください。
