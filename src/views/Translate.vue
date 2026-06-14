<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { chatWithAI, generateTranslationPrompt } from '../utils/ai.js'

const router = useRouter()
const inputText = ref('')
const outputText = ref('')
const loading = ref(false)
const history = ref([])

async function translate() {
  if (!inputText.value.trim()) return
  loading.value = true
  try {
    const messages = [
      { role: 'system', content: 'You are a professional business English translator. Translate accurately, avoiding literal translations. If the input is Chinese, translate to English; if English, translate to Chinese. Return only the translation.' },
      { role: 'user', content: inputText.value }
    ]
    const result = await chatWithAI(messages, { temperature: 0.3 })
    outputText.value = result
    history.value.unshift({ from: inputText.value, to: result, time: new Date().toLocaleTimeString() })
  } catch {
    outputText.value = '翻译失败，请稍后再试'
  }
  loading.value = false
}

function swapTexts() {
  const temp = inputText.value
  inputText.value = outputText.value
  outputText.value = temp
}

function copyResult() {
  navigator.clipboard?.writeText(outputText.value)
}

function speak(text, lang = 'en-US') {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang
  window.speechSynthesis.speak(u)
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <button class="back-btn" @click="router.push('/toolbox')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span class="page-title">商务翻译</span>
    </div>

    <div class="translate-area">
      <div class="input-section">
        <div class="section-header">
          <span class="section-label">输入</span>
          <button class="small-btn" @click="speak(inputText, 'zh-CN')">🔊</button>
        </div>
        <textarea v-model="inputText" class="tr-input" placeholder="输入中文或英文，自动识别翻译方向..." rows="5"></textarea>
      </div>

      <button class="swap-btn" @click="swapTexts">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
          <polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 014-4h14"/>
          <polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 01-4 4H3"/>
        </svg>
      </button>

      <div class="output-section">
        <div class="section-header">
          <span class="section-label">翻译结果</span>
          <div class="section-actions">
            <button class="small-btn" @click="speak(outputText)">🔊</button>
            <button class="small-btn" @click="copyResult">📋</button>
          </div>
        </div>
        <div class="tr-output" :class="{ loading: loading }">
          <div v-if="loading" class="loading-spinner" style="margin: 20px auto;"></div>
          <div v-else-if="outputText">{{ outputText }}</div>
          <div v-else class="placeholder">翻译结果将显示在这里</div>
        </div>
      </div>

      <button class="btn btn-primary" style="width: 100%; margin-top: 16px;" @click="translate" :disabled="!inputText.trim() || loading">
        <div v-if="loading" class="loading-spinner"></div>
        {{ loading ? '翻译中...' : '翻译' }}
      </button>
    </div>

    <div v-if="history.length" class="history-section">
      <div class="section-title">翻译历史</div>
      <div v-for="(h, i) in history.slice(0, 5)" :key="i" class="history-item" @click="inputText = h.from; outputText = h.to">
        <div class="hi-from">{{ h.from }}</div>
        <div class="hi-to">{{ h.to }}</div>
        <div class="hi-time">{{ h.time }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.back-btn { background: none; border: none; cursor: pointer; color: var(--text-secondary); display: flex; align-items: center; }

.translate-area { padding: 0 20px; }
.input-section, .output-section { background: var(--bg-card); border-radius: var(--radius-md); padding: 12px; box-shadow: var(--shadow-sm); }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.section-label { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
.section-actions { display: flex; gap: 4px; }
.small-btn { width: 28px; height: 28px; border-radius: 50%; background: var(--bg-secondary); border: none; cursor: pointer; font-size: 14px; transition: var(--transition); }
.small-btn:active { background: var(--bg-tertiary); }
.tr-input { width: 100%; border: none; font-size: 15px; resize: none; background: transparent; color: var(--text-primary); font-family: inherit; outline: none; line-height: 1.5; }
.tr-output { min-height: 80px; font-size: 15px; color: var(--text-primary); line-height: 1.5; }
.tr-output.loading { display: flex; justify-content: center; }
.placeholder { color: var(--text-tertiary); font-size: 14px; }

.swap-btn { display: flex; justify-content: center; padding: 8px 0; margin: 4px 0; color: var(--primary); background: none; border: none; cursor: pointer; width: 100%; }
.swap-btn:active { transform: scale(0.9); }

.history-section { padding: 0 20px; margin-top: 20px; }
.section-title { font-size: 15px; font-weight: 600; color: var(--text-primary); margin-bottom: 8px; }
.history-item { background: var(--bg-card); border-radius: var(--radius-sm); padding: 10px; margin-bottom: 6px; cursor: pointer; box-shadow: var(--shadow-sm); }
.hi-from { font-size: 13px; color: var(--text-primary); margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hi-to { font-size: 13px; color: var(--primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hi-time { font-size: 11px; color: var(--text-tertiary); margin-top: 2px; }
</style>
