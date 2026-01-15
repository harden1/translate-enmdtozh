import dotenv from 'dotenv'
import OpenAI from 'openai'

dotenv.config()

/**
 * 模拟翻译函数
 * @param {string} text 待翻译文本
 * @returns {Promise<string>} 翻译后文本
 */
async function mockTranslate(text) {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 100))
    return `[ZH] ${text}`
}

/**
 * 真实翻译函数 (使用 OpenAI)
 * @param {string} text 
 * @returns {Promise<string>}
 */
async function realTranslate(text) {
    const apiKey = process.env.TRANSLATION_API_KEY
    if (!apiKey) {
        throw new Error('Missing TRANSLATION_API_KEY')
    }

    const openai = new OpenAI({
        apiKey: apiKey,
        baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
    })

    try {
        const completion = await openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: "You are a professional technical translator. Translate the following text from English to Simplified Chinese. Keep the tone professional and concise. Do NOT add any explanations or notes. Just return the translated text."
                },
                {
                    role: "user",
                    content: text
                },
            ],
            temperature: 0.3,
        })

        const translatedText = completion.choices[0].message.content
        return translatedText || text
    } catch (error) {
        console.error('OpenAI API Error:', error)
        // 可以在这里添加重试逻辑，或者直接抛出错误
        throw error
    }
}

/**
 * 核心翻译方法
 * @param {string} text 
 * @returns {Promise<string>}
 */
export async function translate(text) {
    if (!text || !text.trim()) {
        return text
    }

    // 如果配置了 USE_MOCK=false 且有 API KEY，则尝试使用真实翻译
    const useMock = process.env.USE_MOCK !== 'false'

    try {
        if (useMock) {
            return await mockTranslate(text)
        } else {
            return await realTranslate(text)
        }
    } catch (error) {
        console.error(`Translation failed for text: "${text.substring(0, 20)}..."`, error)
        return text // 失败时返回原文
    }
}
