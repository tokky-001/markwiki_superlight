name: Pull Request
description: コードの変更を送信してください

body:
  - type: markdown
    attributes:
      value: "## Pull Request をありがとうございます！"

  - type: textarea
    id: description
    attributes:
      label: "📝 説明"
      description: "このPRでどのような変更を加えましたか？"
      placeholder: "このPRは......に対応しています"
    validations:
      required: true

  - type: input
    id: related_issue
    attributes:
      label: "🔗 関連 Issue"
      description: "関連する Issue 番号（例：#123）"
      placeholder: "#123"

  - type: textarea
    id: changes
    attributes:
      label: "✨ 変更内容"
      description: "主な変更点をリストアップしてください"
      placeholder: |
        - 機能 A を追加
        - バグ B を修正
        - ドキュメント C を更新
    validations:
      required: true

  - type: textarea
    id: testing
    attributes:
      label: "🧪 テスト方法"
      description: "この変更をどのようにテストしましたか？"
      placeholder: |
        1. サーバーを起動: python -m http.server 8000
        2. ブラウザで確認...
    validations:
      required: true

  - type: checkbox
    id: checklist
    attributes:
      label: "✅ チェックリスト"
      options:
        - label: "コードはローカルでテストしました"
          required: true
        - label: "既存のテストは合格しました"
          required: false
        - label: "新機能にはドキュメントを追加しました"
          required: false
        - label: "不要なコンソール出力は削除しました"
          required: false

  - type: textarea
    id: additional
    attributes:
      label: "📌 その他"
      description: "その他の情報があれば記入してください"
      placeholder: "スクリーンショット、参考リンクなど"
