# インストール＆使用ガイド

## 🚀 3 つのステップで始める

### 1. ファイルをダウンロード

```bash
git clone https://github.com/yourusername/markwiki_superlight.git
cd markwiki_superlight
```

または、[Release ページ](https://github.com/yourusername/markwiki_superlight/releases) から ZIP をダウンロード。

### 2. ブラウザで開く

**方法 A: ファイルを直接開く（最簡単）**
```bash
# Windows
start index.html

# macOS
open index.html

# Linux
xdg-open index.html
```

**方法 B: ローカルサーバーで実行（推奨）**

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js
npx http-server

# Ruby
ruby -run -ehttpd . -p8000
```

その後、ブラウザで `http://localhost:8000` にアクセス。

### 3. Markdown を開く

画面上部の **Open** ボタンからファイルを選択するか、Markdown ファイルを直接ドラッグ&ドロップします。

---

## 💡 よくある使い方

### 📝 個人用ノート

```bash
# 日記用フォルダを作成
mkdir my-diary
cd my-diary
python -m http.server 8000

# ブラウザで http://localhost:8000 を開いて、New ボタンから新規作成
```

### 📚 プロジェクトドキュメント

```bash
# プロジェクトルートで
python -m http.server 8000

# README.md や docs/ フォルダの Markdown をプレビュー
# Open ボタンから目的のファイルを選択
```

### 🗂️ ナレッジベース（Wiki）

1. `kb/` フォルダに複数の Markdown ファイルを配置
2. `index.html?src=kb/` でアクセス（オプション）
3. **Backlinks** でページ間の関連性を探索
4. **Graph View** で全体像を可視化

### 📱 スマートフォン

1. Safari / Chrome でアクセス
2. 画面下部の **Share** → **ホーム画面に追加**
3. インストール後、オフラインでも利用可能

---

## ⚙️ 設定

### URL パラメータ

**特定のファイルを自動読み込み**
```
http://localhost:8000/?src=docs/guide.md
```

**フォルダ指定**
```
http://localhost:8000/?src=docs/
```

### テーマ変更

画面右上の **Theme** ボタンから：
- **Light**: ライトテーマ
- **Dark**: ダークテーマ
- **System**: OS 設定に連動

### AI チャット

テキストを選択 → **AI** ボタン → 選択範囲を使ったアクション
- テキスト改善
- 翻訳
- コード生成
- その他のカスタムアクション

---

## 🔍 検索機能

| 機能 | 説明 |
|------|------|
| 現在ページ検索 | `Ctrl+F` / `Cmd+F` |
| 全ページ検索 | 上部の Search ボックス |
| ページ一覧フィルタ | 左ペインで Markdown ファイルをフィルタ |

---

## 📤 ファイル出力

### Markdown 保存

編集後、**Save** ボタンでローカル保存。

### HTML 出力

- **Settings** → **Export as HTML**
- ブラウザ表示そのままの HTML ファイルを出力

### JSON パッケージ

全ページメタ情報を JSON 形式で出力
- バックアップ用
- 外部ツール連携用

---

## 🐛 トラブルシューティング

### ファイルが読み込めない

- **CORS エラー**: `file://` ではなく、HTTP サーバーで実行してください
- **ファイルが見つからない**: 相対パスを確認

### オフラインで動作しない

- Service Worker がキャッシュしていない可能性
- ブラウザの設定で **キャッシュをクリア** → 再アクセス
- Device を Offline にして再度アクセス

### 編集内容が消えた

- **Settings** → **Restore from history** で下書き履歴から復元可能
- ブラウザのストレージをクリアしない限り、データは保持されます

---

## 🤖 AI チャット機能を使う

まず、Settings で OpenAI API キーを設定：

1. **Settings** ボタンをクリック
2. **AI Settings** タブ
3. OpenAI API キーを入力
4. 保存

その後、テキストを選択して **AI** ボタンから使用可能。

---

## 📱 PWA としてインストール

### Android（Chrome）

1. ブラウザで右上メニュー
2. **アプリをインストール** をタップ
3. ホーム画面に追加

### iPhone（Safari）

1. Safari で共有ボタン
2. **ホーム画面に追加**

インストール後、オンライン/オフライン両方で利用可能。

---

## 🔗 外部リソース

- [Markdown チートシート](https://github.github.com/gfm/)
- [Mermaid チートシート](https://mermaid.js.org/intro/)
- [KaTeX チートシート](https://katex.org/docs/supported.html)

---

さらに質問がある場合は、[Issues](https://github.com/yourusername/markwiki_superlight/issues) でお気軽にお問い合わせください！
