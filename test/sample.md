# Markdown 表示サンプル

## Mermaid

```mermaid
sequenceDiagram
  participant User
  participant Browser
  participant Renderer
  User->>Browser: Markdownを開く
  Browser->>Renderer: 必要な表現だけ読み込み
  Renderer-->>Browser: HTML + SVG
```

## 数式

Inline: $a^2 + b^2 = c^2$

$$
\sum_{n=1}^{10} n = 55
$$

## 表

| 表現 | 対応 |
| --- | --- |
| GFM table | yes |
| task list | yes |
| code highlight | yes |

## Code

```ts
type MarkdownFeature = "mermaid" | "math" | "highlight";
const features: MarkdownFeature[] = ["mermaid", "math", "highlight"];
```

- [x] 軽量表示
- [x] ドラッグ&ドロップ
- [ ] PDF書き出しの細かい最適化
