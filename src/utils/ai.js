const API_BASE = 'https://tokendance.space/gateway'
const API_KEY = 'sk-20bd9d1565d7f9f6bd8ed43b7445f67ce153a5f9f09de303'

export async function chatWithAI(messages, options = {}) {
  const { temperature = 0.7, max_tokens = 2048, signal } = options

  const res = await fetch(`${API_BASE}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: 'glm-5.1',
      messages,
      temperature,
      max_tokens,
      stream: false
    }),
    signal
  })

  if (!res.ok) {
    throw new Error(`API Error: ${res.status}`)
  }

  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}

export async function chatWithAIStream(messages, onChunk, options = {}) {
  const { temperature = 0.7, max_tokens = 2048, signal } = options

  const res = await fetch(`${API_BASE}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: 'glm-5.1',
      messages,
      temperature,
      max_tokens,
      stream: true
    }),
    signal
  })

  if (!res.ok) throw new Error(`API Error: ${res.status}`)

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data: ')) continue
      const data = trimmed.slice(6)
      if (data === '[DONE]') return
      try {
        const json = JSON.parse(data)
        const content = json.choices?.[0]?.delta?.content
        if (content) onChunk(content)
      } catch {}
    }
  }
}

export function generateStoryPrompt(words, scene) {
  return `你是一个职场英语内容创作专家。请创作一个职场英语短故事，要求：

1. 故事由3-5个英文句子组成，总词数不超过50词
2. 故事必须100%基于真实职场场景
3. 必须自然嵌入以下核心词汇：${words.join(', ')}
4. 主角使用通用职场人设（新人、经理、客户等）
5. 故事要传递实用职场经验

场景：${scene}

请严格按以下JSON格式返回：
{
  "title": "故事简短标题",
  "sentences": ["句子1", "句子2", "句子3"],
  "words": [
    {
      "word": "词汇",
      "phonetic": "音标",
      "business_collocation": "商务搭配示例",
      "chinglish_warning": "中式英语避雷提示"
    }
  ],
  "translation": "中文翻译"
}`
}

export function generateTranslationPrompt(text) {
  return `你是商务英语翻译专家。请将以下内容翻译，要求商务用语精准，规避直译错误。

${text}

如果输入是中文，翻译成英文；如果输入是英文，翻译成中文。
只返回翻译结果，不要解释。`
}

export function generateWritingCorrectionPrompt(text) {
  return `你是商务英语写作批改专家。请批改以下职场英文写作，给出：
1. 语法纠错
2. 语气优化建议
3. 中式英语修改（如有）
4. 地道表达建议

原文：${text}

请用以下JSON格式返回：
{
  "corrected": "修改后的文本",
  "errors": [{"original": "原文错误", "corrected": "修改", "reason": "原因"}],
  "suggestions": ["建议1", "建议2"],
  "tone": "语气评价"
}`
}

export function generateSpeakingFeedbackPrompt(text, topic) {
  return `你是职场英语口语教练。用户就话题"${topic}"进行了口语练习，内容如下：

"${text}"

请给出评价：
1. 整体评价（优秀/良好/需改进）
2. 发音和语法问题
3. 2个地道参考答案

请用JSON格式返回：
{
  "rating": "excellent/good/needs_improvement",
  "feedback": "具体反馈",
  "issues": ["问题1", "问题2"],
  "reference_answers": ["参考答案1", "参考答案2"]
}`
}

export function generateDailySentences(scene) {
  return `你是职场英语教学专家。请生成5个实用的职场英语短句，要求：
1. 每个句子不超过15个词
2. 全部来自${scene}场景
3. 标注连读位置(用~标记)和重音位置(用大写标记)
4. 提供中文翻译和使用场景说明

请用JSON格式返回：
{
  "sentences": [
    {
      "english": "英文句子",
      "translation": "中文翻译",
      "scene": "使用场景",
      "pronunciation_guide": "发音标注"
    }
  ]
}`
}
