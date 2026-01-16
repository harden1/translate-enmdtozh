import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkStringify from 'remark-stringify'
import { visit } from 'unist-util-visit'
import matter from 'gray-matter'
import pLimit from 'p-limit'
import he from 'he'
import { translate } from './translator.js'

// 并发限制，防止 API 429
const limit = pLimit(5)

// 需要翻译的 Frontmatter 字段白名单
const FRONTMATTER_FIELDS = ['title', 'description', 'summary']

// 不需要翻译的节点类型 (虽然 text 节点通常是叶子节点，但在某些情况下可能有包含关系，或者作为父节点的守卫)
const IGNORED_NODES = ['code', 'inlineCode', 'html']

/**
 * 处理 Markdown 内容
 * @param {string} rawContent 原始文件内容
 * @returns {Promise<string>} 翻译后的内容
 */
export async function processMarkdown(rawContent) {
    // 1. 提取 Frontmatter
    const { data: frontmatter, content } = matter(rawContent)

    // 2. 翻译 Frontmatter (仅限白名单字段)
    const frontmatterTasks = Object.keys(frontmatter).map(key => {
        if (FRONTMATTER_FIELDS.includes(key) && typeof frontmatter[key] === 'string') {
            return limit(async () => {
                frontmatter[key] = await translate(frontmatter[key])
            })
        }
        return Promise.resolve()
    })
    await Promise.all(frontmatterTasks)

    // 3. 解析 AST
    const processor = unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkStringify, {
            bullet: '-', // 保持列表符号一致
            emphasis: '_', // 保持强调符号一致
            fences: true, // 使用 ``` 代码块
            listItemIndent: 'one', // 列表缩进
        })

    const tree = processor.parse(content)

    // 4. 收集待翻译节点
    const nodesToTranslate = []

    visit(tree, (node) => {
        // 守卫：如果节点类型在忽略列表中，虽然 visit 默认会继续遍历子节点(除非返回 SKIP)，
        // 但对于 code/inlineCode/html 来说，它们通常没有需要翻译的子节点(内容在 value 中)。
        // 这里我们主要关心的是 text 节点。

        // 如果是 text 节点，检查是否在忽略节点的上下文中？
        // unist-util-visit 并没有直接提供上下文堆栈，除非我们自己维护。
        // 但 mdast 中，text 节点不会是 code 节点的子节点。
        // code 节点的 value 就是代码内容。

        if (node.type === 'text') {
            // 过滤掉纯空白文本，减少 API 调用
            if (node.value && node.value.trim().length > 0) {
                // 过滤掉纯标点符号/数字/特殊字符，避免 API 幻觉
                // 如果文本只包含标点、符号或空白，则不翻译
                const isOnlySymbols = /^[\s\p{P}\p{S}\d]+$/u.test(node.value)
                if (!isOnlySymbols) {
                    nodesToTranslate.push(node)
                }
            }
        }
    })

    // 5. 执行翻译
    // 使用 map + p-limit 进行并发控制
    await Promise.all(nodesToTranslate.map(node => limit(async () => {
        try {
            const rawValue = node.value
            // 提取前导和尾随空白，确保排版（如空格）不丢失
            const leadingWhitespace = rawValue.match(/^\s*/)[0]
            const trailingWhitespace = rawValue.match(/\s*$/)[0]
            const textToTranslate = rawValue.trim()

            if (!textToTranslate) {
                return // 如果全是空白，已经在前面过滤了，这里是双重保险
            }

            // 简单的上下文保护：这里可以扩展，比如检测是否包含 URL 等
            const translatedText = await translate(textToTranslate)

            // 解码 HTML 实体，防止 API 返回被转义的文本
            const decodedText = he.decode(translatedText)

            // 恢复空白
            // 注意：如果翻译后的文本首尾已经包含了空白（API有时会自作聪明），则需要小心处理，避免双重空格。
            // 简单策略：既然我们 trim 了输入发给 API，API 返回的通常也是 trim 过的（除非它加了）。
            // 我们可以再次 trim API 的返回结果，然后加上我们保留的空白。
            node.value = leadingWhitespace + decodedText.trim() + trailingWhitespace

        } catch (err) {
            console.error('Translation error for node:', err)
            // 保持原值
        }
    })))

    // 5.5. 后处理：去除行内代码的反引号
    // 用户要求：去除英文术语外面的反引号 (如 `project.config.json` -> project.config.json)
    // 策略：将 inlineCode 节点转换为 text 节点
    visit(tree, 'inlineCode', (node) => {
        node.type = 'text'
        // node.value 保持不变
    })

    // 6. 序列化 AST
    let newContent = processor.stringify(tree)

    // 修复 remark-stringify 在 GFM 模式下仍强制转义单词内部下划线的问题
    // 例如：mcp\_\_context7 替换为 mcp__context7
    // 正则解释：
    // (?<=\w)  : 前面是单词字符
    // \\_      : 匹配被转义的下划线 (\_)
    // (?=[\w\\]): 后面是单词字符，或者是反斜杠 (应对连续转义如 \_\_)
    newContent = newContent.replace(/(?<=\w)\\_(?=[\w\\])/g, '_')

    // 修复 remark-stringify 转义反引号的问题
    // 翻译 API 可能会返回包含反引号的代码片段（如 `code`），remark 会将其视为普通文本并转义 (\`code\`)
    // 我们将其还原为反引号，以便正确渲染为行内代码
    newContent = newContent.replace(/\\`/g, '`')

    // 修复剩余的 HTML 实体编码 (如 &#x4F7F;)
    // 某些情况下，remark-stringify 或翻译 API 可能会残留十六进制实体
    // 我们在生成最终字符串后再次进行解码，作为兜底
    newContent = he.decode(newContent)

    // 7. 拼回 Frontmatter
    // gray-matter 的 stringify 会自动添加 --- 分隔符
    // 强制禁用 lineWidth 折行，以避免 YAML 中出现 >-
    const finalFile = matter.stringify(newContent, frontmatter, {
        lineWidth: -1
    })

    return finalFile
}
