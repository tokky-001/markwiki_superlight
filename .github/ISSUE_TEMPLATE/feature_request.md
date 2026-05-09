name: "✨ 機能提案"
description: "新しい機能のアイデアを提案してください"
labels: ["enhancement"]

body:
  - type: markdown
    attributes:
      value: "## 機能提案をありがとうございます！"

  - type: textarea
    id: description
    attributes:
      label: "📋 機能の説明"
      description: "新機能のアイデアを説明してください"
      placeholder: |
        ダークモードをサポートすれば、夜間の使用に便利になります...
    validations:
      required: true

  - type: textarea
    id: motivation
    attributes:
      label: "💡 動機"
      description: "なぜこの機能が必要ですか？どのような利点がありますか？"
      placeholder: "これにより、ユーザーは....."
    validations:
      required: true

  - type: textarea
    id: use_case
    attributes:
      label: "🎯 使用例"
      description: "実際の使用シナリオを説明してください"
      placeholder: |
        例：
        - ユーザーが夜間に作業するときに目を保護したい
        - チーム開発での...
    validations:
      required: true

  - type: textarea
    id: alternatives
    attributes:
      label: "🔄 代案"
      description: "他の解決策や代案がありますか？"
      placeholder: "現在のところ、代案としては..."

  - type: textarea
    id: additional
    attributes:
      label: "📌 その他の情報"
      description: "参考になるリンク、スクリーンショット、リサーチなど"
      placeholder: "参考：https://..."

  - type: checkbox
    id: agreement
    attributes:
      label: "✔️ 確認"
      options:
        - label: "同じ機能提案が既に報告されていないか確認しました"
          required: true
