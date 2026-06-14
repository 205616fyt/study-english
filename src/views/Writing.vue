<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { chatWithAI, generateWritingCorrectionPrompt } from '../utils/ai.js'
import { parseAIJSON } from '../utils/helpers.js'

const router = useRouter()
const loading = ref(false)
const inputText = ref('')
const feedback = ref(null)
const activeType = ref('email')

const types = [
  { id: 'email', name: '商务邮件', icon: '📧' },
  { id: 'report', name: '工作报告', icon: '📊' },
  { id: 'resume', name: '英文简历', icon: '📄' },
  { id: 'minutes', name: '会议纪要', icon: '📝' },
]

const templates = {
  email: `Subject: Follow-up on Our Meeting

Dear [Name],

Thank you for taking the time to meet with us yesterday. I wanted to follow up on the key points we discussed:

1. [Key Point 1]
2. [Key Point 2]
3. [Key Point 3]

Please let me know if you have any questions or need additional information.

Best regards,
[Your Name]`,
  report: `Q[ ] Performance Report

Executive Summary:
[Overview of key achievements and metrics]

Key Metrics:
- Revenue: $[X]M ([+/-X]% YoY)
- Customer Satisfaction: [X]%
- Project Delivery: [X]% on-time

Challenges & Mitigation:
[Description of challenges and how they were addressed]

Next Steps:
[Planned actions for next quarter]`,
  resume: `[Your Name]
[Email] | [Phone] | [LinkedIn]

Professional Summary:
[Brief overview of your experience and key skills]

Work Experience:
[Company Name] - [Title] ([Date - Present])
- [Achievement 1]
- [Achievement 2]

Education:
[Degree] - [University] ([Year])

Skills:
[Key skills relevant to the position]`,
  minutes: `Meeting Minutes
Date: [Date] | Time: [Time] | Location: [Location]

Attendees: [List of attendees]

Agenda:
1. [Topic 1]
2. [Topic 2]

Discussion Summary:
[Key discussion points]

Action Items:
- [ ] [Action item 1] - Owner: [Name] - Due: [Date]
- [ ] [Action item 2] - Owner: [Name] - Due: [Date]

Next Meeting: [Date and Time]`,
}

function useTemplate() {
  inputText.value = templates[activeType.value]
}

async function submitCorrection() {
  if (!inputText.value.trim()) return
  loading.value = true
  try {
    const messages = [
      { role: 'system', content: 'You are a professional workplace English writing coach.' },
      { role: 'user', content: generateWritingCorrectionPrompt(inputText.value) }
    ]
    const result = await chatWithAI(messages)
    const parsed = parseAIJSON(result)
    feedback.value = parsed || { corrected: inputText.value, errors: [], suggestions: [result], tone: 'Professional' }
  } catch {
    feedback.value = { corrected: inputText.value, errors: [], suggestions: ['请稍后再试'], tone: 'Professional' }
  }
  loading.value = false
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <button class="back-btn" @click="router.push('/skills')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span class="page-title">商务写作库</span>
    </div>

    <div class="type-tabs">
      <button v-for="t in types" :key="t.id" :class="['tab', { active: activeType === t.id }]" @click="activeType = t.id; feedback = null">
        {{ t.icon }} {{ t.name }}
      </button>
    </div>

    <div class="card writing-card">
      <div class="wc-header">
        <span class="wc-label">{{ types.find(t => t.id === activeType)?.name }}写作</span>
        <button class="btn btn-secondary" style="padding: 4px 12px; font-size: 12px;" @click="useTemplate">使用模板</button>
      </div>

      <textarea v-model="inputText" class="wc-input" placeholder="输入或粘贴你的英文写作..." rows="8"></textarea>

      <div class="wc-actions">
        <button class="btn btn-primary" @click="submitCorrection" :disabled="!inputText.trim() || loading" style="width: 100%;">
          <div v-if="loading" class="loading-spinner"></div>
          {{ loading ? 'AI批改中...' : 'AI智能批改' }}
        </button>
      </div>
    </div>

    <div v-if="feedback" class="card result-card fade-in-up">
      <div class="rc-title">批改结果</div>

      <div v-if="feedback.corrected" class="rc-section">
        <div class="rc-label">修改后文本</div>
        <pre class="rc-text">{{ feedback.corrected }}</pre>
      </div>

      <div v-if="feedback.errors?.length" class="rc-section">
        <div class="rc-label">错误纠正</div>
        <div v-for="(err, i) in feedback.errors" :key="i" class="error-item">
          <span class="err-orig">{{ err.original }}</span>
          <span class="err-arrow">→</span>
          <span class="err-correct">{{ err.corrected }}</span>
          <div class="err-reason">{{ err.reason }}</div>
        </div>
      </div>

      <div v-if="feedback.suggestions?.length" class="rc-section">
        <div class="rc-label">优化建议</div>
        <div v-for="(s, i) in feedback.suggestions" :key="i" class="suggestion-item">{{ s }}</div>
      </div>

      <div v-if="feedback.tone" class="rc-section">
        <div class="rc-label">语气评价</div>
        <div class="tone-badge">{{ feedback.tone }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.back-btn { background: none; border: none; cursor: pointer; color: var(--text-secondary); display: flex; align-items: center; }
.type-tabs { display: flex; gap: 6px; padding: 0 20px; overflow-x: auto; margin-bottom: 16px; }
.type-tabs::-webkit-scrollbar { display: none; }
.tab { padding: 6px 14px; border-radius: var(--radius-full); background: var(--bg-secondary); border: none; cursor: pointer; font-size: 13px; color: var(--text-secondary); white-space: nowrap; transition: var(--transition); }
.tab.active { background: var(--primary); color: white; }

.writing-card { padding: 16px; }
.wc-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.wc-label { font-weight: 600; font-size: 15px; color: var(--text-primary); }
.wc-input { width: 100%; border: 1.5px solid var(--border); border-radius: var(--radius-md); padding: 12px; font-size: 14px; resize: none; background: var(--bg); color: var(--text-primary); font-family: inherit; line-height: 1.6; }
.wc-input:focus { border-color: var(--primary); outline: none; }
.wc-actions { margin-top: 10px; }

.result-card { padding: 16px; }
.rc-title { font-size: 17px; font-weight: 700; color: var(--text-primary); margin-bottom: 16px; }
.rc-section { margin-bottom: 16px; }
.rc-label { font-size: 13px; font-weight: 600; color: var(--primary-dark); margin-bottom: 8px; }
.rc-text { font-size: 14px; line-height: 1.7; color: var(--text-primary); white-space: pre-wrap; font-family: inherit; background: var(--bg-secondary); padding: 12px; border-radius: var(--radius-sm); }

.error-item { padding: 8px 12px; background: var(--bg-secondary); border-radius: var(--radius-sm); margin-bottom: 6px; }
.err-orig { color: var(--accent-pink); font-weight: 500; text-decoration: line-through; }
.err-arrow { margin: 0 6px; color: var(--text-tertiary); }
.err-correct { color: var(--accent-green); font-weight: 500; }
.err-reason { font-size: 12px; color: var(--text-tertiary); margin-top: 4px; }

.suggestion-item { font-size: 13px; color: var(--text-secondary); padding: 6px 8px; background: var(--bg-secondary); border-radius: var(--radius-sm); margin-bottom: 4px; line-height: 1.5; }
.tone-badge { display: inline-block; padding: 4px 12px; border-radius: var(--radius-full); background: var(--primary-lighter); color: var(--primary-dark); font-size: 13px; font-weight: 500; }
</style>
