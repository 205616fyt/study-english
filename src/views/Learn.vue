<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { dailyLearning, userProfile, addWordToBook, addMistake } from '../stores/app.js'
import { workplaceWords, storyBank, funnyStories } from '../utils/helpers.js'
import { chatWithAI, generateSpeakingFeedbackPrompt } from '../utils/ai.js'
import { parseAIJSON } from '../utils/helpers.js'

const router = useRouter()
const currentStep = ref(1)
const loading = ref(false)
const showWordDetail = ref(null)

// Step 1: Sentence Reading
const sentences = ref([])
const currentSentenceIdx = ref(0)
const isPlaying = ref(false)
const playbackRate = ref(1.0)

// Step 2: Word Challenge
const stories = ref([])
const currentStoryIdx = ref(0)
const showTranslation = ref(false)
const dualMode = ref('story')

// Step 3: Scene Listening
const listeningContent = ref(null)
const isListening = ref(false)
const listeningRate = ref(1.0)

// Step 4: Micro Output
const outputType = ref('speaking')
const outputText = ref('')
const outputSubmitted = ref(false)
const aiFeedback = ref(null)
const showReference = ref(false)

// Step 5: Review
const reviewData = ref({ words: [], sentences: [], mistakes: [] })

const steps = [
  { id: 1, name: '短句跟读', icon: '🎤' },
  { id: 2, name: '词境闯关', icon: '📖' },
  { id: 3, name: '场景精听', icon: '🎧' },
  { id: 4, name: '微输出练习', icon: '✏️' },
  { id: 5, name: '快速复盘', icon: '📊' },
]

const stepNames = ['短句跟读', '词境闯关', '场景精听', '微输出练习', '快速复盘']

function initLearning() {
  // Step 1: pick sentences
  const words = workplaceWords.daily
  const selected = words.slice(0, 5)
  sentences.value = selected.map((w, i) => ({
    id: i,
    english: `We need to ${w.word} on this matter.`,
    translation: `我们需要在这件事上${w.collocation.split(' ')[0]}。`,
    scene: '日常沟通',
    word: w,
    pronunciation: w.phonetic
  }))
  currentSentenceIdx.value = 0

  // Step 2: load stories
  const allStories = [...storyBank.daily]
  const funny = funnyStories[Math.floor(Math.random() * funnyStories.length)]
  stories.value = shuffleWithFunny(allStories, funny)
  currentStoryIdx.value = 0

  // Step 3: listening content
  listeningContent.value = {
    title: '项目进度更新会议',
    audio: 'Your browser does not support audio.',
    transcript: [
      { en: "Good morning everyone. Let's get started with the project update.", time: 0 },
      { en: "The development team has completed the first milestone ahead of schedule.", time: 5 },
      { en: "However, we've identified some risks with the third-party integration.", time: 10 },
      { en: "I recommend we escalate this to the steering committee.", time: 15 },
      { en: "Any questions before we move to the next item?", time: 20 },
    ]
  }

  // Step 4: output
  outputType.value = Math.random() > 0.5 ? 'speaking' : 'writing'
  outputText.value = ''
  outputSubmitted.value = false
  aiFeedback.value = null
  showReference.value = false
}

function shuffleWithFunny(arr, funny) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5)
  const result = shuffled.slice(0, 20)
  if (result.length >= 10) {
    const idx = Math.floor(Math.random() * 10) + 5
    result.splice(idx, 0, funny)
  }
  return result
}

onMounted(() => {
  initLearning()
  if (dailyLearning.value.step1Done) currentStep.value = 2
  if (dailyLearning.value.step2Done) currentStep.value = 3
  if (dailyLearning.value.step3Done) currentStep.value = 4
  if (dailyLearning.value.step4Done) currentStep.value = 5
})

// TTS
function speak(text, rate = 1.0) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'en-US'
  u.rate = rate
  isPlaying.value = true
  u.onend = () => { isPlaying.value = false }
  window.speechSynthesis.speak(u)
}

function speakSentence() {
  if (sentences.value[currentSentenceIdx.value]) {
    speak(sentences.value[currentSentenceIdx.value].english, playbackRate.value)
  }
}

function nextSentence() {
  if (currentSentenceIdx.value < sentences.value.length - 1) {
    currentSentenceIdx.value++
    isPlaying.value = false
  }
}

function prevSentence() {
  if (currentSentenceIdx.value > 0) {
    currentSentenceIdx.value--
    isPlaying.value = false
  }
}

// Step 2 interactions
function nextStory() {
  if (currentStoryIdx.value < stories.value.length - 1) {
    currentStoryIdx.value++
    showTranslation.value = false
  }
}

function prevStory() {
  if (currentStoryIdx.value > 0) {
    currentStoryIdx.value--
    showTranslation.value = false
  }
}

function toggleStoryTranslation() {
  showTranslation.value = !showTranslation.value
}

function markMastered() {
  nextStory()
}

function collectWord(word) {
  addWordToBook(word)
}

// Step 3 listening
function playListening() {
  if (listeningContent.value) {
    const fullText = listeningContent.value.transcript.map(t => t.en).join(' ')
    speak(fullText, listeningRate.value)
    isListening.value = true
  }
}

function stopListening() {
  window.speechSynthesis?.cancel()
  isListening.value = false
}

// Step 4 output
async function submitOutput() {
  if (!outputText.value.trim()) return
  loading.value = true
  outputSubmitted.value = true

  try {
    const messages = [
      { role: 'system', content: 'You are a professional workplace English coach.' },
      { role: 'user', content: generateSpeakingFeedbackPrompt(outputText.value, 'daily communication') }
    ]
    const result = await chatWithAI(messages)
    const parsed = parseAIJSON(result)
    if (parsed) {
      aiFeedback.value = parsed
    } else {
      aiFeedback.value = {
        rating: 'good',
        feedback: result,
        issues: [],
        reference_answers: ['I need to follow up on this matter with the team.', 'Could we sync up on the project status?']
      }
    }
  } catch {
    aiFeedback.value = {
      rating: 'good',
      feedback: '提交成功！继续加油。',
      issues: [],
      reference_answers: ['I need to follow up on this matter.', 'Could we touch base on the project?']
    }
  }
  loading.value = false
}

// Step navigation
function completeStep(step) {
  if (step === 1) dailyLearning.value.step1Done = true
  if (step === 2) dailyLearning.value.step2Done = true
  if (step === 3) dailyLearning.value.step3Done = true
  if (step === 4) dailyLearning.value.step4Done = true
  if (step === 5) {
    dailyLearning.value.step5Done = true
    userProfile.value.totalDays++
    userProfile.value.streak++
    return
  }
  currentStep.value = step + 1
}

function finishReview() {
  completeStep(5)
  router.push('/')
}

function goBack() {
  router.push('/')
}

const currentStory = computed(() => stories.value[currentStoryIdx.value])

// Swipe handling for stories
let touchStartY = 0
function onTouchStart(e) {
  touchStartY = e.touches[0].clientY
}
function onTouchEnd(e) {
  const diff = touchStartY - e.changedTouches[0].clientY
  if (Math.abs(diff) > 50) {
    if (diff > 0) nextStory()
    else prevStory()
  }
}

const ratingLabel = { excellent: '优秀', good: '良好', needs_improvement: '需改进' }
const ratingColor = { excellent: 'var(--accent-green)', good: 'var(--primary)', needs_improvement: 'var(--accent-orange)' }
</script>

<template>
  <div class="learn-page">
    <!-- Header -->
    <div class="learn-header">
      <button class="back-btn" @click="goBack">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
      <div class="step-indicator">
        <div v-for="s in steps" :key="s.id" :class="['step-dot', { active: currentStep >= s.id, current: currentStep === s.id }]"></div>
      </div>
      <span class="step-label">{{ stepNames[currentStep - 1] }}</span>
    </div>

    <!-- Step 1: Sentence Reading -->
    <div v-if="currentStep === 1" class="step-content fade-in-up">
      <div class="sentence-counter">{{ currentSentenceIdx + 1 }} / {{ sentences.length }}</div>
      <div class="sentence-card" v-if="sentences[currentSentenceIdx]">
        <div class="sentence-en">{{ sentences[currentSentenceIdx].english }}</div>
        <div class="sentence-zh">{{ sentences[currentSentenceIdx].translation }}</div>
        <div class="sentence-scene">
          <span class="badge badge-primary">{{ sentences[currentSentenceIdx].scene }}</span>
        </div>

        <div class="pronunciation-bar">
          <span class="phonetic">{{ sentences[currentSentenceIdx].pronunciation }}</span>
        </div>

        <div class="playback-controls">
          <button class="rate-btn" @click="playbackRate = 0.8" :class="{ active: playbackRate === 0.8 }">0.8x</button>
          <button class="play-btn" @click="speakSentence">
            <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
          </button>
          <button class="rate-btn" @click="playbackRate = 1.0" :class="{ active: playbackRate === 1.0 }">1.0x</button>
          <button class="rate-btn" @click="playbackRate = 1.2" :class="{ active: playbackRate === 1.2 }">1.2x</button>
        </div>
      </div>

      <div class="sentence-nav">
        <button class="btn btn-secondary" @click="prevSentence" :disabled="currentSentenceIdx === 0">上一句</button>
        <button v-if="currentSentenceIdx < sentences.length - 1" class="btn btn-primary" @click="nextSentence">下一句</button>
        <button v-else class="btn btn-primary" @click="completeStep(1)">完成跟读</button>
      </div>
    </div>

    <!-- Step 2: Word Challenge -->
    <div v-if="currentStep === 2" class="step-content story-step" @touchstart="onTouchStart" @touchend="onTouchEnd">
      <div class="story-progress-bar">
        <div class="story-progress-fill" :style="{ width: ((currentStoryIdx + 1) / stories.length * 100) + '%' }"></div>
      </div>
      <div class="story-progress-text">第 {{ currentStoryIdx + 1 }} 条 / 共 {{ stories.length }} 条</div>

      <div class="mode-toggle">
        <button :class="['mode-btn', { active: dualMode === 'story' }]" @click="dualMode = 'story'">故事模式</button>
        <button :class="['mode-btn', { active: dualMode === 'card' }]" @click="dualMode = 'card'">卡片模式</button>
      </div>

      <!-- Story Mode -->
      <div v-if="dualMode === 'story' && currentStory" class="story-container fade-in-up" :key="currentStoryIdx">
        <div v-if="currentStory.funny" class="funny-badge">😂 职场翻车故事</div>
        <div class="story-text">
          <p v-for="(s, i) in currentStory.sentences" :key="i" class="story-sentence">
            <template v-for="(word, wi) in s.split(' ')" :key="wi">
              <span
                v-if="currentStory.words && currentStory.words.some(w => s.toLowerCase().includes(w.toLowerCase()) && s.substring(s.toLowerCase().indexOf(w.toLowerCase())).split(' ')[0] === word.toLowerCase().replace(/[.,!?;:]/g, ''))"
                class="highlight-word"
                @click="showWordDetail = showWordDetail === word ? null : word"
              >{{ word }}</span>
              <span v-else>{{ word }}</span>
            </template>
          </p>
        </div>

        <div v-if="showTranslation || currentStory.funny" class="story-translation">
          {{ currentStory.translation }}
        </div>

        <div class="story-words">
          <span v-for="w in currentStory.words" :key="w" class="word-tag" @click="collectWord({ word: w, phonetic: '', collocation: '', chinglish: '' })">
            {{ w }} +
          </span>
        </div>

        <div class="story-actions">
          <button class="story-action-btn" @click="speak(currentStory.sentences.join(' '))">
            <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            播放配音
          </button>
          <button class="story-action-btn" @click="toggleStoryTranslation">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            {{ showTranslation ? '隐藏双语' : '切换双语' }}
          </button>
          <button class="story-action-btn" @click="collectWord({ word: currentStory.words[0], phonetic: '' })">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>
            收藏
          </button>
        </div>
      </div>

      <!-- Card Mode -->
      <div v-if="dualMode === 'card' && currentStory" class="card-mode fade-in-up">
        <div class="flashcard">
          <div class="flashcard-word" v-for="w in currentStory.words" :key="w">
            <div class="flashcard-en">{{ w }}</div>
            <div class="flashcard-example">{{ currentStory.sentences.find(s => s.toLowerCase().includes(w.toLowerCase())) || '' }}</div>
          </div>
        </div>
      </div>

      <div class="story-nav">
        <button class="btn btn-secondary" @click="prevStory" :disabled="currentStoryIdx === 0">上一条</button>
        <button class="btn btn-outline" @click="markMastered">已掌握 →</button>
        <button v-if="currentStoryIdx < stories.length - 1" class="btn btn-primary" @click="nextStory">下一条</button>
        <button v-else class="btn btn-primary" @click="completeStep(2)">完成闯关</button>
      </div>

      <div class="swipe-hint">上下滑动切换故事 · 左滑收藏 · 右滑标记已掌握</div>
    </div>

    <!-- Step 3: Scene Listening -->
    <div v-if="currentStep === 3" class="step-content fade-in-up">
      <div class="listening-card" v-if="listeningContent">
        <div class="listening-title">{{ listeningContent.title }}</div>

        <div class="waveform">
          <div v-for="i in 30" :key="i" class="wave-bar" :style="{ height: (Math.random() * 30 + 5) + 'px', animationDelay: (i * 0.05) + 's' }"></div>
        </div>

        <div class="listening-controls">
          <button class="rate-btn" @click="listeningRate = 0.8" :class="{ active: listeningRate === 0.8 }">0.8x</button>
          <button v-if="!isListening" class="play-btn large" @click="playListening">
            <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          </button>
          <button v-else class="play-btn large" @click="stopListening">
            <svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
          </button>
          <button class="rate-btn" @click="listeningRate = 1.0" :class="{ active: listeningRate === 1.0 }">1.0x</button>
          <button class="rate-btn" @click="listeningRate = 1.5" :class="{ active: listeningRate === 1.5 }">1.5x</button>
        </div>

        <div class="transcript">
          <div v-for="(line, i) in listeningContent.transcript" :key="i" class="transcript-line" @click="speak(line.en)">
            <span class="transcript-time">{{ line.time }}s</span>
            <span class="transcript-text">{{ line.en }}</span>
          </div>
        </div>
      </div>

      <div class="sentence-nav">
        <button class="btn btn-primary" @click="completeStep(3)">完成精听</button>
      </div>
    </div>

    <!-- Step 4: Micro Output -->
    <div v-if="currentStep === 4" class="step-content fade-in-up">
      <div class="output-card">
        <div class="output-type-badge">
          {{ outputType === 'speaking' ? '🗣️ 口语练习' : '✍️ 写作练习' }}
        </div>
        <div class="output-prompt">
          请用英语表达："我需要和团队同步一下项目进度，然后在明天之前向上级汇报。"
        </div>

        <div class="output-area">
          <textarea
            v-model="outputText"
            class="output-input"
            :placeholder="outputType === 'speaking' ? '输入你的英文表达...' : '用英语写出你的回答...'"
            rows="4"
          ></textarea>
        </div>

        <div class="output-actions">
          <button class="btn btn-secondary" @click="showReference = true">
            查看参考答案
          </button>
          <button class="btn btn-primary" @click="submitOutput" :disabled="!outputText.trim() || loading">
            <div v-if="loading" class="loading-spinner"></div>
            提交
          </button>
        </div>

        <div v-if="showReference" class="reference-answers">
          <div class="ref-title">参考答案</div>
          <div class="ref-item">1. I need to sync up with the team on the project status and report to my manager before tomorrow.</div>
          <div class="ref-item">2. Let me touch base with the team about the progress and escalate the update to management by tomorrow.</div>
        </div>

        <div v-if="aiFeedback" class="feedback-card">
          <div class="feedback-rating" :style="{ color: ratingColor[aiFeedback.rating] }">
            {{ ratingLabel[aiFeedback.rating] || '良好' }}
          </div>
          <div class="feedback-text">{{ aiFeedback.feedback }}</div>
          <div v-if="aiFeedback.issues?.length" class="feedback-issues">
            <div class="issue-title">需注意</div>
            <div v-for="issue in aiFeedback.issues" :key="issue" class="issue-item">{{ issue }}</div>
          </div>
          <div v-if="aiFeedback.reference_answers?.length" class="reference-answers">
            <div class="ref-title">地道表达</div>
            <div v-for="(ref, i) in aiFeedback.reference_answers" :key="i" class="ref-item">{{ i + 1 }}. {{ ref }}</div>
          </div>
        </div>
      </div>

      <div class="sentence-nav">
        <button class="btn btn-primary" @click="completeStep(4)">完成练习</button>
      </div>
    </div>

    <!-- Step 5: Quick Review -->
    <div v-if="currentStep === 5" class="step-content fade-in-up">
      <div class="review-card">
        <div class="review-complete">
          <div class="complete-icon">🎉</div>
          <div class="complete-title">今日学习完成</div>
          <div class="complete-sub">你真棒！每天进步一点点</div>
        </div>

        <div class="review-section">
          <div class="review-section-title">今日新学单词</div>
          <div class="review-words">
            <span v-for="w in ['follow up', 'deadline', 'escalate', 'sync', 'touch base']" :key="w" class="review-word-tag">{{ w }}</span>
          </div>
        </div>

        <div class="review-section">
          <div class="review-section-title">今日实用句式</div>
          <div class="review-sentences">
            <div v-for="s in ['We need to follow up on this matter.', 'The project deadline is approaching.', 'Let me escalate this issue.']" :key="s" class="review-sentence">{{ s }}</div>
          </div>
        </div>

        <div class="review-section">
          <div class="review-section-title">学习鼓励</div>
          <div class="encourage-text">坚持就是胜利！你的职场英语每天都在进步 💪</div>
        </div>
      </div>

      <div class="sentence-nav">
        <button class="btn btn-primary" @click="finishReview" style="width: 100%">完成复盘</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.learn-page {
  height: 100%; display: flex; flex-direction: column;
  background: var(--bg);
}

.learn-header {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 16px; background: var(--bg-card);
  border-bottom: 1px solid var(--border);
}

.back-btn {
  width: 32px; height: 32px; border-radius: 50%;
  background: none; border: none; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  color: var(--text-secondary);
}

.step-indicator { display: flex; gap: 6px; flex: 1; justify-content: center; }
.step-dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--bg-tertiary); transition: var(--transition);
}
.step-dot.active { background: var(--primary-light); }
.step-dot.current { background: var(--primary); width: 20px; border-radius: 4px; }

.step-label { font-size: 13px; color: var(--text-secondary); font-weight: 500; }

.step-content { flex: 1; overflow-y: auto; padding: 20px; }

/* Step 1 */
.sentence-counter { text-align: center; font-size: 13px; color: var(--text-tertiary); margin-bottom: 16px; }
.sentence-card {
  background: var(--bg-card); border-radius: var(--radius-lg);
  padding: 24px; text-align: center; box-shadow: var(--shadow-md);
}
.sentence-en { font-size: 20px; font-weight: 600; line-height: 1.6; margin-bottom: 12px; color: var(--text-primary); }
.sentence-zh { font-size: 15px; color: var(--text-secondary); margin-bottom: 12px; line-height: 1.5; }
.sentence-scene { margin-bottom: 16px; }
.pronunciation-bar { padding: 8px; background: var(--bg-secondary); border-radius: var(--radius-sm); margin-bottom: 16px; }
.phonetic { font-size: 14px; color: var(--primary-dark); }

.playback-controls { display: flex; justify-content: center; align-items: center; gap: 12px; }
.play-btn {
  width: 52px; height: 52px; border-radius: 50%;
  background: var(--primary); border: none; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  color: white; transition: var(--transition);
}
.play-btn:active { transform: scale(0.9); }
.play-btn.large { width: 60px; height: 60px; }
.rate-btn {
  padding: 4px 10px; border-radius: var(--radius-full);
  background: var(--bg-secondary); border: none; cursor: pointer;
  font-size: 13px; color: var(--text-secondary); transition: var(--transition);
}
.rate-btn.active { background: var(--primary-lighter); color: var(--primary-dark); }

.sentence-nav { display: flex; gap: 12px; margin-top: 24px; padding: 0 20px; }
.sentence-nav .btn { flex: 1; }

/* Step 2 */
.story-progress-bar { height: 4px; background: var(--bg-secondary); border-radius: 2px; overflow: hidden; margin-bottom: 8px; }
.story-progress-fill { height: 100%; background: linear-gradient(90deg, var(--primary), var(--primary-light)); border-radius: 2px; transition: width 0.4s ease; }
.story-progress-text { text-align: center; font-size: 12px; color: var(--text-tertiary); margin-bottom: 12px; }

.mode-toggle { display: flex; gap: 8px; margin-bottom: 16px; justify-content: center; }
.mode-btn {
  padding: 6px 16px; border-radius: var(--radius-full);
  background: var(--bg-secondary); border: none; cursor: pointer;
  font-size: 13px; color: var(--text-secondary); transition: var(--transition);
}
.mode-btn.active { background: var(--primary); color: white; }

.story-container {
  background: var(--bg-card); border-radius: var(--radius-lg);
  padding: 24px; box-shadow: var(--shadow-md); min-height: 300px;
}
.funny-badge {
  display: inline-block; padding: 4px 12px; border-radius: var(--radius-full);
  background: rgba(212, 165, 116, 0.15); color: var(--accent-orange);
  font-size: 13px; font-weight: 500; margin-bottom: 16px;
}
.story-text { margin-bottom: 16px; }
.story-sentence {
  font-size: 18px; line-height: 1.8; color: var(--text-primary);
  margin-bottom: 4px;
}
.highlight-word {
  color: var(--primary); font-weight: 600;
  background: var(--primary-lighter); padding: 1px 4px;
  border-radius: 3px; cursor: pointer; position: relative;
}
.highlight-word:active { background: var(--primary-light); }

.story-translation {
  font-size: 14px; color: var(--text-secondary); line-height: 1.6;
  padding: 12px; background: var(--bg-secondary); border-radius: var(--radius-sm);
  margin-bottom: 12px;
}
.story-words { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
.word-tag {
  padding: 4px 12px; border-radius: var(--radius-full);
  background: var(--primary-lighter); color: var(--primary-dark);
  font-size: 13px; font-weight: 500; cursor: pointer; transition: var(--transition);
}
.word-tag:active { background: var(--primary); color: white; }

.story-actions { display: flex; gap: 8px; }
.story-action-btn {
  flex: 1; display: flex; align-items: center; justify-content: center; gap: 4px;
  padding: 10px; border-radius: var(--radius-md);
  background: var(--bg-secondary); border: none; cursor: pointer;
  font-size: 13px; color: var(--text-secondary); transition: var(--transition);
}
.story-action-btn:active { background: var(--bg-tertiary); }

.card-mode { background: var(--bg-card); border-radius: var(--radius-lg); padding: 24px; box-shadow: var(--shadow-md); min-height: 300px; }
.flashcard { text-align: center; }
.flashcard-word { margin-bottom: 24px; padding: 16px; background: var(--bg-secondary); border-radius: var(--radius-md); }
.flashcard-en { font-size: 24px; font-weight: 700; color: var(--primary); margin-bottom: 8px; }
.flashcard-example { font-size: 14px; color: var(--text-secondary); line-height: 1.5; }

.story-nav { display: flex; gap: 8px; margin-top: 16px; }
.swipe-hint { text-align: center; font-size: 12px; color: var(--text-tertiary); margin-top: 12px; }

/* Step 3 */
.listening-card {
  background: var(--bg-card); border-radius: var(--radius-lg);
  padding: 24px; box-shadow: var(--shadow-md);
}
.listening-title { font-size: 18px; font-weight: 600; text-align: center; margin-bottom: 20px; }
.waveform { display: flex; align-items: center; justify-content: center; gap: 3px; height: 50px; margin-bottom: 20px; }
.wave-bar {
  width: 4px; background: var(--primary-light); border-radius: 2px;
  animation: wave 1s ease-in-out infinite alternate;
}
@keyframes wave {
  from { transform: scaleY(0.3); }
  to { transform: scaleY(1); }
}
.listening-controls { display: flex; justify-content: center; align-items: center; gap: 12px; margin-bottom: 20px; }
.transcript { border-top: 1px solid var(--border); padding-top: 12px; }
.transcript-line {
  display: flex; gap: 8px; padding: 8px 0; cursor: pointer;
  transition: var(--transition); border-radius: var(--radius-sm);
}
.transcript-line:active { background: var(--bg-secondary); }
.transcript-time { font-size: 12px; color: var(--text-tertiary); min-width: 30px; }
.transcript-text { font-size: 14px; color: var(--text-primary); line-height: 1.5; }

/* Step 4 */
.output-card {
  background: var(--bg-card); border-radius: var(--radius-lg);
  padding: 24px; box-shadow: var(--shadow-md);
}
.output-type-badge {
  display: inline-block; padding: 4px 12px; border-radius: var(--radius-full);
  background: var(--primary-lighter); color: var(--primary-dark);
  font-size: 13px; font-weight: 500; margin-bottom: 16px;
}
.output-prompt {
  font-size: 16px; line-height: 1.6; color: var(--text-primary);
  margin-bottom: 16px; padding: 12px; background: var(--bg-secondary);
  border-radius: var(--radius-sm);
}
.output-input {
  width: 100%; border: 1.5px solid var(--border); border-radius: var(--radius-md);
  padding: 12px; font-size: 15px; resize: none;
  background: var(--bg); color: var(--text-primary);
  font-family: inherit; transition: var(--transition);
}
.output-input:focus { border-color: var(--primary); outline: none; }
.output-actions { display: flex; gap: 8px; margin-top: 12px; }
.output-actions .btn { flex: 1; }

.reference-answers { margin-top: 16px; padding: 12px; background: var(--bg-secondary); border-radius: var(--radius-sm); }
.ref-title { font-size: 13px; font-weight: 600; color: var(--primary-dark); margin-bottom: 8px; }
.ref-item { font-size: 14px; line-height: 1.5; color: var(--text-secondary); margin-bottom: 6px; }

.feedback-card { margin-top: 16px; padding: 16px; background: var(--bg-secondary); border-radius: var(--radius-md); }
.feedback-rating { font-size: 20px; font-weight: 700; margin-bottom: 8px; }
.feedback-text { font-size: 14px; line-height: 1.5; color: var(--text-secondary); margin-bottom: 12px; }
.feedback-issues { margin-bottom: 12px; }
.issue-title { font-size: 13px; font-weight: 600; color: var(--accent-orange); margin-bottom: 6px; }
.issue-item { font-size: 13px; color: var(--text-secondary); padding: 4px 0; }

/* Step 5 */
.review-card {
  background: var(--bg-card); border-radius: var(--radius-lg);
  padding: 24px; box-shadow: var(--shadow-md); text-align: center;
}
.review-complete { margin-bottom: 24px; }
.complete-icon { font-size: 56px; margin-bottom: 12px; }
.complete-title { font-size: 22px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
.complete-sub { font-size: 14px; color: var(--text-secondary); }

.review-section { text-align: left; margin-bottom: 20px; }
.review-section-title { font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 8px; }
.review-words { display: flex; flex-wrap: wrap; gap: 6px; }
.review-word-tag {
  padding: 4px 12px; border-radius: var(--radius-full);
  background: var(--primary-lighter); color: var(--primary-dark);
  font-size: 13px;
}
.review-sentences { display: flex; flex-direction: column; gap: 6px; }
.review-sentence { font-size: 14px; color: var(--text-secondary); line-height: 1.5; padding: 6px 10px; background: var(--bg-secondary); border-radius: var(--radius-sm); }
.encourage-text { font-size: 15px; color: var(--accent-green); line-height: 1.5; }
</style>
