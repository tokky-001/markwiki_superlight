name: 🐛 バグ報告
description: 何か問題が発生しましたか？
labels: ["bug"]

body:
  - type: markdown
    attributes:
      value: "## バグ報告をありがとうございます！"
  
  - type: textarea
    id: description
    attributes:
      label: "📝 バグの説明"
      description: "何が起こったか簡潔に説明してください"
      placeholder: "例：ファイルを開くときにエラーが出ます"
    validations:
      required: true

  - type: textarea
    id: steps
    attributes:
      label: "🔄 再現手順"
      description: "バグを再現するための手順を記述してください"
      placeholder: |
        1. 
        2. 
        3. 
    validations:
      required: true

  - type: textarea
    id: expected
    attributes:
      label: "✅ 期待される動作"
      description: "本来あるべき動作は？"
      placeholder: "ファイルが正常に読み込まれるはずです"
    validations:
      required: true

  - type: textarea
    id: actual
    attributes:
      label: "❌ 実際の動作"
      description: "実際に何が起こりましたか？"
      placeholder: "エラーメッセージが表示されます"
    validations:
      required: true

  - type: input
    id: browser
    attributes:
      label: "🌐 ブラウザと OS"
      description: "例：Chrome 126 on Windows 11、Safari on macOS 14"
      placeholder: "Chrome 126 on Windows 11"
    validations:
      required: true

  - type: textarea
    id: screenshots
    attributes:
      label: "📸 スクリーンショット"
      description: "視覚的に説明できる場合は、スクリーンショットを添付してください"
      placeholder: "スクリーンショットをドラッグ&ドロップで貼り付け"

  - type: textarea
    id: additional
    attributes:
      label: "📌 その他の情報"
      description: "その他の関連情報があれば記入してください"
      placeholder: "コンソールのエラーメッセージなど"

  - type: checkbox
    id: agreement
    attributes:
      label: "✔️ 確認"
      options:
        - label: "同じバグが既に報告されていないか確認しました"
          required: true
