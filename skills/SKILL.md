---
name: translate-enmdtozh
description: 使用 Node.js 实现 Markdown 文档英译中的专家级指南。核心关注点包括：文档结构保护、AST（抽象语法树）操作、节点遍历逻辑以及 API 并发控制。旨在规避代码块损坏、Frontmatter 元数据错乱、样式丢失或触发 API 速率限制等常见陷阱
---

## Instructions & Best Practices (指令与最佳实践)

当被要求编写 Markdown 翻译相关的代码时，必须严格遵守以下规则：

### 1. 库的选择 (技术栈)
**严禁**使用正则表达式 (Regex) 来解析 Markdown 结构。必须始终使用 `unified` 生态系统。
- **核心解析:** `unified`, `remark-parse`, `remark-stringify`, `remark-gfm` (支持表格/删除线)。
- **节点遍历:** `unist-util-visit` (精准定位和修改节点的关键)。
- **元数据处理:** `gray-matter` (用于独立提取和回写 YAML Frontmatter)。
- **并发控制:** `p-limit` (用于控制 Promise 并发数，防止 API 429 错误)。
- **文件操作:** `fs-extra` 和 `fast-glob`。

### 2. AST (抽象语法树) 黄金法则
- **禁止** 将整个文件作为一个字符串发送给翻译 API。
- **禁止** 使用正则表达式匹配和替换文本。
- **标准流程:** 解析 Markdown -> 遍历 AST -> 修改特定节点的 `value` -> 重新序列化 (Stringify)。

### 3. 节点保护策略 (绝对不翻译的内容)
在 AST 遍历 (`unist-util-visit`) 期间，必须显式 **跳过 (SKIP)** 或 **忽略** 以下节点类型：
- `code`: 代码块 (例如 ```js ... ```)。
- `inlineCode`: 行内代码 (例如 `const a = 1`)。
- `html`: 原始 HTML 标签 (例如 `<div class="...">`)。
- `link`: **绝不要**翻译 `link` 节点的 `url` 属性，仅翻译其 `children` (链接文本)。

### 4. Frontmatter (头部元数据) 处理
- 在将内容传给 AST 解析器 *之前*，必须先使用 `gray-matter` 提取 Frontmatter。
- **白名单机制:** 只翻译 Frontmatter 中特定的字段 (如 `title`, `description`, `summary`)。
- **保护配置:** 绝不要翻译配置类的字段 (如 `layout`, `date`, `tags`, `slug`)。

### 5. 实现模式 (伪代码参考)
在生成的代码中，请遵循以下逻辑流：

```javascript
// 1. 设置并发限制 (防止 API 崩溃)
const limit = pLimit(5);

// 2. 处理文件内容
const { data: frontmatter, content } = matter(fileContent);

// 3. 翻译 Frontmatter (仅限特定字段)
if (frontmatter.title) {
    frontmatter.title = await translateAPI(frontmatter.title);
}

// 4. 解析 AST
const tree = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .parse(content);

// 5. 收集待翻译节点 (过滤掉不需要的)
const nodesToTranslate = [];
visit(tree, (node) => {
  // 守卫：跳过代码块、行内代码和 HTML
  if (['code', 'inlineCode', 'html'].includes(node.type)) return;
  
  // 仅收集文本节点
  if (node.type === 'text') {
      nodesToTranslate.push(node);
  }
});

// 6. 执行翻译 (使用 limit 控制并发)
// 注意：实际生产中建议将文本段落合并(Chunking)以保持上下文，这里仅展示并发逻辑
await Promise.all(nodesToTranslate.map(node => limit(async () => {
    node.value = await translateAPI(node.value);
})));

// 7. 序列化并保存
const newContent = unified()
    .use(remarkStringify)
    .stringify(tree);
    
// 将 Frontmatter 拼回正文
const finalFile = matter.stringify(newContent, frontmatter);