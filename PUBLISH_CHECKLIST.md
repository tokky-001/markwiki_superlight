# GitHub 公開準備チェックリスト

GitHub で **Swift Markdown** を公開する前に、このチェックリストを確認してください。

## ✅ リポジトリ設定

- [ ] GitHub に新規リポジトリを作成（[Create Repository](https://github.com/new)）
- [ ] リポジトリ名: `markwiki_superlight` or 任意の名前
- [ ] 説明: **軽量 Markdown エディタ・ビューア（ブラウザで動作）**
- [ ] URL: GitHub のリポジトリページ
- [ ] Topics に以下を追加:
  - `markdown`
  - `markdown-editor`
  - `markdown-preview`
  - `pwa`
  - `web-app`
  - `offline-first`

## ✅ ファイルの確認

プロジェクトルートに以下のファイルが存在することを確認：

- [x] `README.md` - プロジェクト説明（既に充実版を作成）
- [x] `LICENSE` - MIT License（作成済み）
- [x] `.gitignore` - 除外ファイル設定（作成済み）
- [x] `CONTRIBUTING.md` - 貢献ガイド（作成済み）
- [x] `INSTALL.md` - インストール＆使用ガイド（作成済み）
- [x] `CHANGELOG.md` - 変更履歴（作成済み）
- [x] `.github/ISSUE_TEMPLATE/` - Issue テンプレート（作成済み）
- [x] `.github/pull_request_template.md` - PR テンプレート（作成済み）

## ✅ コア機能の確認

- [ ] `index.html` がブラウザで正常に動作
- [ ] `app.js` に実装されたすべての機能が動作
- [ ] `style.css` が正しく適用される
- [ ] `sw.js` がサービスワーカーとして機能
- [ ] `manifest.webmanifest` が有効

## ✅ テスト

- [ ] ローカルサーバーで動作確認: `python -m http.server 8000`
- [ ] Chrome / Firefox / Safari で動作確認
- [ ] スマートフォン（iOS / Android）で動作確認
- [ ] オフラインモードで動作確認
- [ ] PWA インストール確認
- [ ] サンプルファイル（`sample.md`）が正常に読み込まれる

## ✅ ドキュメント

- [ ] README.md の内容が完全で誤りがない
- [ ] INSTALL.md に詳細な使用方法が記載されている
- [ ] CONTRIBUTING.md で貢献方法が明確
- [ ] コードコメントが英語で記載（実装済みなら）

## ✅ Git 設定

```bash
# リポジトリの初期化（未実施の場合）
git init

# 全ファイルをステージング
git add .

# 初回コミット
git commit -m "Initial commit: Swift Markdown v1.0.0"

# リモートリポジトリを追加
git remote add origin https://github.com/yourusername/markwiki_superlight.git

# メインブランチへプッシュ
git branch -M main
git push -u origin main
```

## ✅ GitHub リポジトリ設定

リポジトリページの **Settings** から：

### General
- [ ] Description: **軽量 Markdown エディタ・ビューア（ブラウザで動作）**
- [ ] Website: デモサイトの URL（GitHub Pages など）
- [ ] Topics: 上記参照

### Features
- [ ] Issues: ✅ 有効
- [ ] Projects: ✅ 有効（オプション）
- [ ] Wiki: ❌ 不要（このプロジェクトを Wiki として使用可能）
- [ ] Discussions: ✅ 有効（コミュニティ向け）

### About（右側パネル）
- [ ] Release: 最初のリリースを作成（[Releases](https://github.com/yourusername/markwiki_superlight/releases)）
- [ ] License: MIT License を選択
- [ ] Languages: JavaScript

## ✅ 最初のリリース作成

GitHub の **Releases** ページから：

```
Tag version: v1.0.0
Release title: v1.0.0 - Initial Release
Description:

## 🎉 Swift Markdown v1.0.0 リリース！

[README.md の特徴セクションをコピー]

### ダウンロード
- Source code (zip)
- Source code (tar.gz)
```

## ✅ 公開後のチェック

- [ ] README.md がブラウザで正しく表示される
- [ ] Issue・PR テンプレートが表示される
- [ ] GitHub Pages でデモサイトが表示される（設定した場合）
- [ ] Topics が反映されている
- [ ] License が MIT と表示されている

## ✅ オプション：GitHub Pages デモ

README に以下を追加して、デモリンクを提供：

```markdown
## 🌐 デモ

[GitHub Pages で今すぐ試す](https://yourusername.github.io/markwiki_superlight/)

または、`.github/workflows/deploy.yml` で自動デプロイを設定可能。
```

## ✅ 宣伝（オプション）

- [ ] Twitter / X で公開
- [ ] Reddit の r/typescript / r/javascript に投稿
- [ ] GitHub Trending に登録
- [ ] Product Hunt に登録
- [ ] Hacker News に投稿

---

## 📋 GitHub でのプロジェクト概要例

```
Swift Markdown

⚡ ビルド不要な軽量 Markdown プレビューア

ブラウザで index.html を開くだけで、フル機能の Markdown エディタ・ビューアが使えます。

✨ Features:
- GitHub Flavored Markdown 完全対応
- Mermaid / KaTeX / コードハイライト
- オフライン & PWA 対応
- 最小 100KB のコンパクトサイズ

🚀 クイックスタート: 
python -m http.server 8000

📖 ドキュメント:
https://github.com/yourusername/markwiki_superlight

License: MIT
```

---

## 公開後の保守

- [ ] Issue・PR への対応
- [ ] セキュリティアップデート
- [ ] ブラウザ互換性の確認
- [ ] 定期的な CHANGELOG 更新
- [ ] 年 1-2 回のメジャーリリース検討

---

**すべてが完了したら、GitHub で公開する準備ができています！🚀**

質問や問題がある場合は、このチェックリストを参照して確認してください。
