<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { chatWithAI, generateSpeakingFeedbackPrompt } from '../utils/ai.js'
import { parseAIJSON } from '../utils/helpers.js'

const router = useRouter()
const loading = ref(false)
const inputText = ref('')
const feedback = ref(null)
const activeScenario = ref('negotiation')

const scenarios = [
  { id: 'negotiation', name: '客户谈判', icon: '🤝', desc: '模拟与客户的价格谈判场景' },
  { id: 'report', name: '向上汇报', icon: '📋', desc: '向老板汇报项目进展' },
  { id: 'interview', name: '面试英语', icon: '💼', desc: '模拟英文面试场景' },
  { id: 'presentation', name: '会议演讲', icon: '🎤', desc: '在团队会议中做报告' },
]

const topics = {
  negotiation: 'You are negotiating pricing with a client who wants a 20% discount on your service.',
  report: 'You need to report to your manager that the project is delayed by 2 weeks.',
  interview: 'Tell me about a challenging project you worked on and how you handled it.',
  presentation: 'Present the Q3 results to your team and discuss next steps.',
}

async function submitSpeaking() {
  if (!inputText.value.trim()) return
  loading.value = true
  try {
    const messages = [
      { role: 'system', content: 'You are a professional workplace English speaking coach.' },
      { role: 'user', content: generateSpeakingFeedbackPrompt(inputText.value, topics[activeScenario.value]) }
    ]
    const result = await chatWithAI(messages)
    const parsed = parseAIJSON(result)
    feedback.value = parsed || { rating: 'good', feedback: result, issues: [], reference_answers: [] }
  } catch {
    feedback.value = { rating: 'good', feedback: '提交成功，继续保持练习！', issues: [], reference_answers: ['I would like to discuss the pricing options with you.', 'Could we find a middle ground on this?'] }
  }
  loading.value = false
}

function speak(text) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'en-US'
  window.speechSynthesis.speak(u)
}

const ratingLabel = { excellent: '优秀', good: '良好', needs_improvement: '需改进' }
const ratingColor = { excellent: 'var(--accent-green)', good: 'var(--primary)', needs_improvement: 'var(--accent-orange)' }
</script>

<template>
  <div class="page">
    <div class="page-header">
      <button class="back-btn" @click="router.push('/skills')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span class="page-title">口语训练场</span>
    </div>

    <div class="scenario-tabs">
      <button v-for="s in scenarios" :key="s.id" :class="['stab', { active: activeScenario === s.id }]" @click="activeScenario = s.id; feedback = null; inputText = ''">
        <span class="stab-icon">{{ s.icon }}</span>
        <span class="stab-name">{{ s.name }}</span>
      </button>
    </div>

    <div class="card scenario-card fade-in-up">
      <div class="sc-title">{{ scenarios.find(s => s.id === activeScenario)?.name }}</div>
      <div class="sc-desc">{{ scenarios.find(s => s.id === activeScenario)?.desc }}</div>
      <div class="sc-topic">
        <span class="section-label">情景描述</span>
        <p>{{ topics[activeScenario] }}</p>
      </div>

      <button class="btn btn-secondary" @click="speak(topics[activeScenario])" style="margin-bottom: 12px; width: 100%;">
        🔊 听读情景
      </button>
    </div>

    <div class="card input-card">
      <textarea v-model="inputText" class="sp-input" placeholder="用英语表达你的回答..." rows="4"></textarea>
      <div class="input-actions">
        <button class="btn btn-primary" @click="submitSpeaking" :disabled="!inputText.trim() || loading">
          <div v-if="loading" class="loading-spinner"></div>
          {{ loading ? 'AI评估中...' : '提交评估' }}
        </button>
      </div>
    </div>

    <div v-if="feedback" class="card feedback-card fade-in-up">
      <div class="fb-rating" :style="{ color: ratingColor[feedback.rating] }">{{ ratingLabel[feedback.rating] || '良好' }}</div>
      <div class="fb-text">{{ feedback.feedback }}</div>
      <div v-if="feedback.issues?.length" class="fb-issues">
        <div class="section-label">需注意</div>
        <div v-for="issue in feedback.issues" :key="issue" class="issue-item">{{ issue }}</div>
      </div>
      <div v-if="feedback.reference_answers?.length" class="fb-refs">
        <div class="section-label">地道表达</div>
        <div v-for="(ref, i) in feedback.reference_answers" :key="i" class="ref-item" @click="speak(ref)">
          {{ i + 1 }}. {{ ref }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.back-btn { background: none; border: none; cursor: pointer; color: var(--text-secondary); display: flex; align-items: center; }
.scenario-tabs { display: flex; gap: 8px; padding: 0 20px; overflow-x: auto; margin-bottom: 16px; }
.scenario-tabs::-webkit-scrollbar { display: none; }
.stab { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 14px; border-radius: var(--radius-md); background: var(--bg-secondary); border: none; cursor: pointer; transition: var(--transition); min-width: 70px; }
.stab.active { background: var(--primary); color: white; }
.stab-icon { font-size: 20px; }
.stab-name { font-size: 11px; font-weight: 500; white-space: nowrap; }

.scenario-card { padding: 16px; }
.sc-title { font-size: 17px; font-weight: 600; color: var(--text-primary); margin-bottom: 4px; }
.sc-desc { font-size: 13px; color: var(--text-tertiary); margin-bottom: 12px; }
.sc-topic { padding: 12px; background: var(--bg-secondary); border-radius: var(--radius-sm); margin-bottom: 12px; }
.sc-topic p { font-size: 14px; color: var(--text-primary); line-height: 1.5; margin-top: 4px; }
.section-label { font-size: 12px; font-weight: 600; color: var(--text-secondary); }

.input-card { padding: 16px; }
.sp-input { width: 100%; border: 1.5px solid var(--border); border-radius: var(--radius-md); padding: 12px; font-size: 15px; resize: none; background: var(--bg); color: var(--text-primary); font-family: inherit; }
.sp-input:focus { border-color: var(--primary); outline: none; }
.input-actions { margin-top: 10px; }
.input-actions .btn { width: 100%; }

.feedback-card { padding: 16px; }
.fb-rating { font-size: 22px; font-weight: 700; margin-bottom: 8px; }
.fb-text { font-size: 14px; line-height: 1.5; color: var(--text-secondary); margin-bottom: 12px; }
.fb-issues { margin-bottom: 12px; }
.issue-item { font-size: 13px; color: var(--accent-orange); padding: 3px 0; }
.fb-refs {}
.ref-item { font-size: 13px; color: var(--primary-dark); padding: 6px 8px; background: var(--primary-lighter); border-radius: var(--radius-sm); margin-bottom: 4px; cursor: pointer; line-height: 1.5; }
.ref-item:active { background: var(--primary); color: white; }
</style>
