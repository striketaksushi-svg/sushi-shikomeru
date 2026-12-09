# 第三者ライブラリ

アプリ本体のライセンスはMITです。依存ライブラリは、それぞれのライセンス・著作権表記に従います。

このソース配布にはnode_modules、ビルド済みJavaScript、ネイティブバイナリを同梱しません。インストール時はpackage-lock.jsonに固定したパッケージを取得します。

## 直接使用するライブラリ

| パッケージ | バージョン | ライセンス |
| --- | --- | --- |
| drizzle-orm | 0.45.2 | Apache-2.0 |
| lucide-react | 1.31.0 | ISC |
| next | 16.5.1 | MIT |
| react | 19.3.1 | MIT |
| react-dom | 19.3.1 | MIT |
| zod | 4.6.7 | MIT |
| react-server-dom-webpack | 19.3.1 | MIT |
| jose | 6.1.3 | MIT |
| @cloudflare/vite-plugin | 1.72.1 | MIT |
| @cloudflare/workers-types | 4.20260515.1 | MIT OR Apache-2.0 |
| @tailwindcss/postcss | 4.2.1 | MIT |
| @types/node | 22.19.19 | MIT |
| @types/react | 19.2.14 | MIT |
| @types/react-dom | 19.2.3 | MIT |
| @vitejs/plugin-react | 6.3.1 | MIT |
| @vitejs/plugin-rsc | 0.5.41 | MIT |
| drizzle-kit | 0.31.11 | MIT |
| tailwindcss | 4.2.1 | MIT |
| typescript | 5.9.3 | Apache-2.0 |
| vinext | 1.4.8 | MIT |
| vite | 8.4.2 | MIT |
| wrangler | 4.172.1 | MIT OR Apache-2.0 |

## 推移的な依存関係

全475件のロックファイル上のエントリーを [dependency-licenses.json](docs/dependency-licenses.json) に収録しています。プラットフォーム別の任意依存を含みます。取得済みパッケージのLICENSE・NOTICE等は [third-party-license-texts.txt](docs/third-party-license-texts.txt) に収録しています。未取得のプラットフォーム用バイナリは同梱していません。

開発ツールや画像処理の依存にはMPL-2.0、LGPL-3.0-or-laterなどのものもあります。依存を変更したり、バイナリ・ビルド成果物を再配布する場合は、その配布物に含まれる各ライセンスの条件と必要なソース提供・表記を確認してください。この一覧は法的判断や包括的なライセンス監査を代替するものではありません。

## 素材

UIのアイコンはlucide-reactを使用しています。寿司のfaviconはこのプロジェクトのSVGです。外部の写真・動画素材やフォントファイルは同梱していません。字体は利用端末のシステムフォントを使用します。

## 依存の固定について

Cloudflare Vite pluginはWrangler構成に対応する1.x系を固定しています。fflate 0.7.5と、@esbuild-kit/core-utils経由のesbuild 0.25.12を修正版へ固定しています。更新時はauditに加えてビルド・DB migration生成・API動作を確認してください。
