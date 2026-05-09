# Swift Markdown

> ⚡ **ビルド不要な軽量 Markdown プレビューア**  
> ブラウザで `index.html` を開くだけで、フル機能の Markdown エディタ・ビューアが使えます。

![Swift Markdown Banner](https://img.shields.io/badge/Markdown-Editor%20%26%20Viewer-blue?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green)
![Size](https://img.shields.io/badge/Size-%3C100KB-brightgreen)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-%23FFDD00.svg?&style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](buymeacoffee.com/yuruhacklab)

## 📋 特徴

### 📝 エディティング & 表示
- **ビルド不要**: ブラウザで動作、インストール不要
- **GitHub Flavored Markdown** 完全サポート
- **リアルタイムプレビュー**: 編集と表示を同時に確認
- **Mermaid diagram** - フローチャート、シーケンス図など
- **KaTeX** - 数式表示
- **コードハイライト** - 100言語以上に対応
- **テーブル / タスクリスト / ブロッククォート** 対応

### 🎨 UI & 操作性
- **Light / Dark / System** テーマ自動切替
- **ドラッグ & ドロップ** ファイル読み込み
- **ペイン自由リサイズ** - 編集/表示領域を自分好みに調整
- **コマンドパレット** - キーボード操作で効率化
- **フルスクリーン対応**

### 📚 ナレッジ管理
- **Wiki風ディレクトリ索引** - 複数の Markdown をまとめて管理
- **フォルダを直接開く** - ワークスペースモード
- **全文検索インデックス** - ページ内・全体検索
- **Backlinks** - ページ間の関連性を自動表示
- **ページリンクのグラフビュー** - 知識体系を可視化
- **最近開いたページ / ピン留め** - よく使うページに素早くアクセス

### 🛠️ 高度な機能
- **AI チャットペイン** - 選択範囲を使ったテキスト支援
- **内部リンク切れチェック** - 壊れたリンクを自動検出
- **自動保存と下書き履歴** - 安全なバックアップ
- **Markdown lint** - 執筆品質の維持
- **テンプレート作成** - 定型フォーマットの保存
- **フロントマター / `#tag` タグ抽出**
- **`[[` からのリンク補完**
- **スナップショット保存/復元**
- **翻訳支援**
- **クリップボード画像貼り付け**
- **Git 運用支援** - リポジトリとの連携
- **HTML / JSON パッケージ書き出し**
- **プラグイン API** - 拡張機能対応

## 🚀 クイックスタート

### ブラウザで開く
最もシンプルな方法：
```bash
# ファイルエクスプローラーで index.html をダブルクリック
# または
open index.html  # macOS
start index.html  # Windows
xdg-open index.html  # Linux
```

### URL パラメータで Markdown を読み込む
```
index.html?src=path/to/document.md
```

### ローカルサーバーで実行（推奨）
```bash
# Python 3
python -m http.server 8000

# Node.js
npx http-server

# その他のサーバー
# (任意のローカルウェブサーバーで動作)
```

アクセス: `http://localhost:8000`

## 📱 オフラインと PWA 対応

- **PWA 対応**: スマートフォンのホーム画面にインストール可能
- **Service Worker**: インターネット接続がなくても動作
- **IndexedDB キャッシュ**: 頻繁にアクセスするページを高速化

## 🎯 使用例

### 個人用ノート
- 日記、学習ノート、アイデア帳

### プロジェクト管理
- README の作成と管理
- タスク・チェックリスト
- ドキュメント作成

### ナレッジベース構築
- Wiki のようなドキュメント体系
- Backlinks で知識を結びつける
- グラフビューで全体像を把握

### 技術ブログ
- Markdown で記事作成
- Git で版管理
- HTML 書き出しで静的サイト化

## 🔧 必須ブラウザ要件

- **Chrome / Edge 90+**
- **Firefox 88+**
- **Safari 14+**
- **モダン JavaScript 対応ブラウザ**

## 📦 ファイル構成

```
markwiki_superlight/
├── index.html              # メインアプリケーション
├── app.js                  # アプリケーションロジック
├── style.css               # スタイルシート
├── sw.js                   # Service Worker (PWA対応)
├── manifest.webmanifest    # PWA マニフェスト
├── sample.md               # サンプルドキュメント
└── README.md               # このファイル
```

## 💻 技術スタック

- **フロントエンド**: Vanilla JavaScript (フレームワークなし)
- **Markdown パーサー**: marked.js
- **シンタックスハイライト**: highlight.js
- **数式レンダリング**: KaTeX
- **ダイアグラム**: Mermaid
- **Storage**: IndexedDB
- **キャッシング**: Service Worker

## 🤝 オフラインで動作

すべての機能がブラウザ内で動作。外部 API への依存は最小限に抑えられています。
オフラインモードでの完全な機能利用が可能です。

## 📄 ライセンス

MIT License - 自由に使用、修正、配布できます。詳細は [LICENSE](./LICENSE) をご参照ください。

## 🤲 貢献

バグ報告や機能提案は Issues でお願いします。
Pull Request も大歓迎です！

## 🔗 関連リンク

- [Markdown 公式](https://daringfireball.net/projects/markdown/)
- [GitHub Flavored Markdown](https://github.github.com/gfm/)
- [Mermaid](https://mermaid.js.org/)
- [KaTeX](https://katex.org/)

---

**Made with ❤️ for Markdown lovers**

## ☕ サポート

Swift Markdown は無料でオープンソースですが、開発とメンテナンスには多くの時間と労力がかかります。

もしこのプロジェクトが気に入っていただけたら、以下の方法でサポートいただけると嬉しいです：

### 💝 Buy Me a Coffee

継続的な開発を支援するために、[Buy Me a Coffee](https://www.buymeacoffee.com/yourusername) から寄付をお願いします。

<a href="https://www.buymeacoffee.com/yourusername" target="_blank">
  <img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" style="height: 60px !important;width: 217px !important;" >
</a>

### 🤝 他のサポート方法

- ⭐ **Star**: GitHub でこのリポジトリにスターをつける
- 🔄 **Fork**: 自分のプロジェクトのベースとして活用
- 🐛 **Issues**: バグ報告や機能提案
- 📢 **Share**: 友人や同僚に紹介する
- 💻 **Contribute**: コードで貢献する

ご支援いただいた皆様に感謝いたします！🙏

## 使い方

ローカルファイルとして開く:

```text
index.html
```

`?src=` を使う場合は、ブラウザの制限を避けるためローカルサーバーで開きます。

```powershell
python -m http.server 4173
```

その後:

```text
http://localhost:4173/?src=sample.md
```

## Wiki表示

ローカルサーバーで開くと、`Index` ボタンが配信ディレクトリ以下の `.md` / `.markdown` を探して左側に表示します。

```text
http://localhost:4173/?src=sample.md&root=./
```

Markdown 内の同一サーバー上の `.md` リンクは、ページ遷移せずにビューア内で読み込みます。

## 検索とチャット

上部の検索バーは、現在表示中の本文をハイライトし、左のページ一覧も同時に絞り込みます。
`Index` 実行後は各Markdown本文も検索対象になり、`Search` セクションに全文検索結果が出ます。

各ペインの境目はマウスでドラッグして幅を調整できます。調整したサイズはブラウザに保存され、次回表示時にも復元されます。狭い画面では上下方向のリサイズになります。

`AI` ボタンでチャットペインを開閉できます。初期状態はローカルモードで、ページの見出し、リンク、簡単な要約に答えます。外部AIへ接続する場合は、ブラウザコンソールなどで次のようにエンドポイントを設定します。

```js
localStorage.setItem("swift-markdown:ai-endpoint", "http://localhost:8787/chat");
```

そのエンドポイントには `{ messages, context }` がPOSTされ、レスポンスは `{ answer: "..." }` 形式を想定しています。

## 便利機能

- `Command` または `Ctrl+K`: ページ移動、見出しジャンプ、保存、テーマ切替などをまとめて実行
- `Settings`: root、最大ページ数、AI endpoint、フォントサイズ、初期ペイン状態を変更
- `Workspace`: File System Access API対応ブラウザでフォルダを直接開く
- `Git`: status/diff/add/commit の補助コマンドとコミット文を表示
- `Theme`: System / Light / Dark を切り替え
- `Save`: File System Access API対応ブラウザでは保存、その他では `.md` ダウンロード
- `New`: 新規Markdownページを作成して保存
- `Outline`: 現在ページの見出し目次
- `Backlinks`: 現在ページへリンクしているページ
- `Recent / Pins`: 最近開いたページとピン留め
- `Tree`: ディレクトリ階層に沿ったページ表示
- `Tags`: front matter の `tags` または本文中の `#tag`
- `Assets`: Markdownが参照する画像、PDF、添付
- `Links`: 現在ページのリンク一覧。存在しない内部Markdownリンクは `missing` と表示
- AIチャット内の `Summarize` / `Rewrite` / `Mermaid` / `Table`: 選択範囲または現在ページを使って処理

コマンドパレットには `Draft history`、`Show diff`、`Export HTML`、`Export package`、`Graph view` も入っています。
さらに `Markdown lint`、`Page meta`、`Insert link`、`Create snapshot`、`Snapshots`、`New from template`、`Translate selection` も使えます。

## オフラインとキャッシュ

Service Workerでアプリ本体をキャッシュし、IndexedDBに検索インデックスを保存します。2回目以降は前回の索引を先に復元してから再スキャンします。

## 編集支援

- `[[` 入力でページリンク補完を開けます。
- 画像をクリップボードから貼り付けると、画像ファイルをダウンロードし、Markdown画像リンクを挿入します。
- `Markdown lint` は見出しレベル、空リンク、画像alt、長すぎる行、リンク切れを簡易チェックします。
- `Create snapshot` で任意時点を保存し、`Snapshots` から復元できます。

## プラグインAPI

ブラウザコンソールや追加スクリプトから簡単な拡張を登録できます。

```js
window.SwiftMarkdown.use({
  setup(api) {
    console.log(api.source);
  },
  afterRender({ preview }) {
    preview.dataset.pluginTouched = "true";
  }
});
```
