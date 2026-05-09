name: "❓ 質問"
description: "使い方や機能について質問がありますか？"
labels: ["question"]

body:
  - type: markdown
    attributes:
      value: "## 質問をありがとうございます！"

  - type: textarea
    id: question
    attributes:
      label: "❓ 質問"
      description: "何について知りたいですか？"
      placeholder: "例：AI チャット機能の使い方を教えてください"
    validations:
      required: true

  - type: textarea
    id: context
    attributes:
      label: "📝 背景・コンテキスト"
      description: "質問の背景を説明してください"
      placeholder: "私は......の用途で Swift Markdown を使っています"

  - type: input
    id: browser
    attributes:
      label: "🌐 ブラウザと OS"
      placeholder: "Chrome 126 on Windows 11"
