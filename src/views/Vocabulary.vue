<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { workplaceWords, sceneCategories } from '../utils/helpers.js'
import { addWordToBook, wordBook } from '../stores/app.js'

const router = useRouter()
const activeScene = ref('daily')
const mode = ref('list')

const words = computed(() => workplaceWords[activeScene.value] || [])

function speak(word) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(word)
  u.lang = 'en-US'
  window.speechSynthesis.speak(u)
}

function isInWordBook(word) {
  return wordBook.value.some(w => w.word === word.word)
}

const cardIdx = ref(0)
const showCardBack = ref(false)
const currentCardWord = computed(() => words.value[cardIdx.value] || words.value[0])

function nextCard() {
  if (cardIdx.value < words.value.length - 1) cardIdx.value++
  showCardBack.value = false
}
function prevCard() {
  if (cardIdx.value > 0) cardIdx.value--
  showCardBack.value = false
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <button class="back-btn" @click="router.push('/skills')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span class="page-title">职场词汇库</span>
    </div>

    <div class="scene-tabs">
      <button v-for="s in sceneCategories" :key="s.id" :class="['tab', { active: activeScene === s.id }]" @click="activeScene = s.id">
        {{ s.icon }} {{ s.name }}
      </button>
    </div>

    <div class="mode-toggle">
      <button :class="['m-btn', { active: mode === 'list' }]" @click="mode = 'list'">列表模式</button>
      <button :class="['m-btn', { active: mode === 'card' }]" @click="mode = 'card'">卡片模式</button>
    </div>

    <div v-if="mode === 'list'" class="word-list">
      <div v-for="w in words" :key="w.word" class="word-item" @click="speak(w.word)">
        <div class="wi-main">
          <span class="wi-word">{{ w.word }}</span>
          <span class="wi-phonetic">{{ w.phonetic }}</span>
        </div>
        <div class="wi-collocation">{{ w.collocation }}</div>
        <div class="wi-warning">{{ w.chinglish }}</div>
        <button class="wi-add" @click.stop="addWordToBook(w)">
          {{ isInWordBook(w) ? '✓ 已加入' : '+ 生词本' }}
        </button>
      </div>
    </div>

    <div v-else class="card-area">
      <div class="flashcard" @click="showCardBack = !showCardBack" v-if="currentCardWord">
        <div v-if="!showCardBack" class="fc-front">
          <div class="fc-word">{{ currentCardWord.word }}</div>
          <div class="fc-hint">点击翻转查看详情</div>
        </div>
        <div v-else class="fc-back">
          <div class="fc-phonetic">{{ currentCardWord.phonetic }}</div>
          <div class="fc-col">{{ currentCardWord.collocation }}</div>
          <div class="fc-warn">{{ currentCardWord.chinglish }}</div>
        </div>
      </div>
      <div class="card-nav">
        <button class="btn btn-secondary" @click="prevCard" :disabled="cardIdx === 0">上一个</button>
        <span>{{ cardIdx + 1 }} / {{ words.length }}</span>
        <button class="btn btn-secondary" @click="nextCard" :disabled="cardIdx >= words.length - 1">下一个</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.back-btn { background: none; border: none; cursor: pointer; color: var(--text-secondary); display: flex; align-items: center; }
.scene-tabs { display: flex; gap: 6px; padding: 0 20px; overflow-x: auto; margin-bottom: 12px; }
.scene-tabs::-webkit-scrollbar { display: none; }
.tab { padding: 6px 14px; border-radius: var(--radius-full); background: var(--bg-secondary); border: none; cursor: pointer; font-size: 13px; color: var(--text-secondary); white-space: nowrap; transition: var(--transition); }
.tab.active { background: var(--primary); color: white; }
.mode-toggle { display: flex; gap: 8px; justify-content: center; margin-bottom: 16px; }
.m-btn { padding: 6px 16px; border-radius: var(--radius-full); background: var(--bg-secondary); border: none; cursor: pointer; font-size: 13px; color: var(--text-secondary); transition: var(--transition); }
.m-btn.active { background: var(--primary); color: white; }

.word-list { padding: 0 20px; display: flex; flex-direction: column; gap: 10px; }
.word-item { background: var(--bg-card); border-radius: var(--radius-md); padding: 14px; box-shadow: var(--shadow-sm); cursor: pointer; transition: var(--transition); }
.word-item:active { background: var(--bg-secondary); }
.wi-main { display: flex; align-items: baseline; gap: 8px; margin-bottom: 6px; }
.wi-word { font-size: 18px; font-weight: 700; color: var(--primary); }
.wi-phonetic { font-size: 13px; color: var(--text-tertiary); }
.wi-collocation { font-size: 13px; color: var(--text-secondary); margin-bottom: 4px; }
.wi-warning { font-size: 12px; color: var(--accent-orange); }
.wi-add { margin-top: 8px; padding: 4px 12px; border-radius: var(--radius-full); background: var(--primary-lighter); border: none; color: var(--primary-dark); font-size: 12px; cursor: pointer; }

.card-area { padding: 0 20px; }
.flashcard { background: var(--bg-card); border-radius: var(--radius-lg); padding: 40px 24px; box-shadow: var(--shadow-md); min-height: 220px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: var(--transition); }
.flashcard:active { transform: scale(0.98); }
.fc-front { text-align: center; }
.fc-word { font-size: 32px; font-weight: 700; color: var(--primary); margin-bottom: 12px; }
.fc-hint { font-size: 13px; color: var(--text-tertiary); }
.fc-back { text-align: center; }
.fc-phonetic { font-size: 18px; color: var(--text-secondary); margin-bottom: 12px; }
.fc-col { font-size: 14px; color: var(--text-primary); margin-bottom: 8px; line-height: 1.5; }
.fc-warn { font-size: 13px; color: var(--accent-orange); line-height: 1.5; }
.card-nav { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 16px; }
.card-nav span { font-size: 14px; color: var(--text-tertiary); }
</style>
