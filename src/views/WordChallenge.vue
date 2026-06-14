<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { progress, addWordToBook, completeStory } from '../stores/app.js'
import { storyBank, funnyStories, workplaceWords, sceneCategories } from '../utils/helpers.js'

const router = useRouter()
const route = useRoute()
const scene = ref(route.query.scene || 'daily')
const currentIdx = ref(0)
const showTrans = ref(false)
const mode = ref('story')
const showWordPopup = ref(null)

const sceneInfo = computed(() => sceneCategories.find(s => s.id === scene.value) || sceneCategories[0])

const stories = computed(() => {
  const bank = storyBank[scene.value] || storyBank.daily
  const shuffled = [...bank].sort(() => Math.random() - 0.5)
  const funny = funnyStories[Math.floor(Math.random() * funnyStories.length)]
  const result = shuffled.slice(0, 20)
  if (result.length >= 10) {
    const idx = Math.floor(Math.random() * 10) + 5
    result.splice(idx, 0, funny)
  }
  return result
})

const currentStory = computed(() => stories.value[currentIdx.value])
const words = computed(() => workplaceWords[scene.value] || workplaceWords.daily)

function goBack() { router.push('/') }

function nextStory() {
  if (currentIdx.value < stories.value.length - 1) {
    currentIdx.value++
    showTrans.value = false
  }
}
function prevStory() {
  if (currentIdx.value > 0) {
    currentIdx.value--
    showTrans.value = false
  }
}

function speak(text) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'en-US'
  window.speechSynthesis.speak(u)
}

function markDone() {
  completeStory(scene.value)
  router.push('/')
}

let touchStartY = 0
function onTouchStart(e) { touchStartY = e.touches[0].clientY }
function onTouchEnd(e) {
  const diff = touchStartY - e.changedTouches[0].clientY
  if (Math.abs(diff) > 50) {
    if (diff > 0) nextStory()
    else prevStory()
  }
}
</script>

<template>
  <div class="page challenge-page" @touchstart="onTouchStart" @touchend="onTouchEnd">
    <div class="page-header">
      <button class="back-btn" @click="goBack">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span class="page-title">{{ sceneInfo.name }}闯关</span>
      <div class="scene-badge">{{ currentIdx + 1 }}/{{ stories.length }}</div>
    </div>

    <div class="progress-bar-top">
      <div class="progress-fill-top" :style="{ width: ((currentIdx + 1) / stories.length * 100) + '%' }"></div>
    </div>

    <div class="mode-toggle">
      <button :class="['mode-btn', { active: mode === 'story' }]" @click="mode = 'story'">故事模式</button>
      <button :class="['mode-btn', { active: mode === 'card' }]" @click="mode = 'card'">卡片模式</button>
    </div>

    <div v-if="currentStory" class="story-area fade-in-up" :key="currentIdx">
      <div v-if="currentStory.funny" class="funny-tag">😂 职场翻车故事</div>

      <!-- Story mode -->
      <div v-if="mode === 'story'" class="story-content">
        <div class="story-sentences">
          <p v-for="(s, i) in currentStory.sentences" :key="i" class="story-line">
            <template v-for="(word, wi) in s.split(' ')" :key="wi">
              <span
                v-if="currentStory.words && currentStory.words.some(w => word.toLowerCase().replace(/[.,!?;:]/g, '').includes(w.toLowerCase()))"
                class="hl-word"
                @click="showWordPopup = word"
              >{{ word }}</span>
              <span v-else>{{ word }}</span>
            </template>
          </p>
        </div>

        <div v-if="showTrans" class="translation">{{ currentStory.translation }}</div>

        <div class="word-tags">
          <span v-for="w in currentStory.words" :key="w" class="word-tag" @click="addWordToBook({ word: w })">{{ w }}</span>
        </div>

        <div class="story-btns">
          <button class="sbtn" @click="speak(currentStory.sentences.join(' '))">🔊 播放</button>
          <button class="sbtn" @click="showTrans = !showTrans">{{ showTrans ? '🔤 隐藏' : '🔤 双语' }}</button>
          <button class="sbtn" @click="addWordToBook({ word: currentStory.words[0] })">⭐ 收藏</button>
        </div>
      </div>

      <!-- Card mode -->
      <div v-else class="card-content">
        <div v-for="w in currentStory.words" :key="w" class="word-card">
          <div class="wc-word">{{ w }}</div>
          <div class="wc-example">{{ currentStory.sentences.find(s => s.toLowerCase().includes(w.toLowerCase())) || '' }}</div>
          <button class="wc-add" @click="addWordToBook({ word: w })">加入生词本</button>
        </div>
      </div>
    </div>

    <div class="nav-row">
      <button class="btn btn-secondary" @click="prevStory" :disabled="currentIdx === 0">上一条</button>
      <button class="btn btn-outline" @click="nextStory">已掌握</button>
      <button v-if="currentIdx < stories.length - 1" class="btn btn-primary" @click="nextStory">下一条</button>
      <button v-else class="btn btn-primary" @click="markDone">完成本关</button>
    </div>

    <div class="hint">上下滑动切换 · 左滑收藏 · 右滑已掌握</div>
  </div>
</template>

<style scoped>
.challenge-page { padding-bottom: 90px; }
.back-btn { background: none; border: none; cursor: pointer; color: var(--text-secondary); display: flex; align-items: center; }
.scene-badge { font-size: 13px; color: var(--primary); font-weight: 600; }
.progress-bar-top { height: 4px; background: var(--bg-secondary); margin: 0 20px; border-radius: 2px; overflow: hidden; margin-bottom: 16px; }
.progress-fill-top { height: 100%; background: linear-gradient(90deg, var(--primary), var(--primary-light)); transition: width 0.4s ease; border-radius: 2px; }
.mode-toggle { display: flex; gap: 8px; justify-content: center; margin-bottom: 16px; }
.mode-btn { padding: 6px 16px; border-radius: var(--radius-full); background: var(--bg-secondary); border: none; cursor: pointer; font-size: 13px; color: var(--text-secondary); transition: var(--transition); }
.mode-btn.active { background: var(--primary); color: white; }

.story-area { padding: 0 20px; }
.funny-tag { display: inline-block; padding: 4px 12px; border-radius: var(--radius-full); background: rgba(212, 165, 116, 0.15); color: var(--accent-orange); font-size: 13px; margin-bottom: 12px; }
.story-content { background: var(--bg-card); border-radius: var(--radius-lg); padding: 20px; box-shadow: var(--shadow-md); }
.story-sentences { margin-bottom: 16px; }
.story-line { font-size: 18px; line-height: 1.8; color: var(--text-primary); margin-bottom: 4px; }
.hl-word { color: var(--primary); font-weight: 600; background: var(--primary-lighter); padding: 1px 4px; border-radius: 3px; cursor: pointer; }
.translation { font-size: 14px; color: var(--text-secondary); line-height: 1.6; padding: 12px; background: var(--bg-secondary); border-radius: var(--radius-sm); margin-bottom: 12px; }
.word-tags { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px; }
.word-tag { padding: 4px 10px; border-radius: var(--radius-full); background: var(--primary-lighter); color: var(--primary-dark); font-size: 13px; cursor: pointer; transition: var(--transition); }
.word-tag:active { background: var(--primary); color: white; }
.story-btns { display: flex; gap: 8px; }
.sbtn { flex: 1; padding: 10px; border-radius: var(--radius-md); background: var(--bg-secondary); border: none; cursor: pointer; font-size: 13px; color: var(--text-secondary); transition: var(--transition); }
.sbtn:active { background: var(--bg-tertiary); }

.card-content { display: flex; flex-direction: column; gap: 12px; }
.word-card { background: var(--bg-card); border-radius: var(--radius-md); padding: 16px; box-shadow: var(--shadow-sm); text-align: center; }
.wc-word { font-size: 24px; font-weight: 700; color: var(--primary); margin-bottom: 8px; }
.wc-example { font-size: 14px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 10px; }
.wc-add { padding: 6px 16px; border-radius: var(--radius-full); background: var(--primary-lighter); border: none; color: var(--primary-dark); font-size: 13px; cursor: pointer; }

.nav-row { display: flex; gap: 8px; padding: 16px 20px; }
.hint { text-align: center; font-size: 12px; color: var(--text-tertiary); margin-top: 4px; }
</style>
