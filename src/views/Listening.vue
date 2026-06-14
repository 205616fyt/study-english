<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeCategory = ref('dialogue')
const isPlaying = ref(false)
const playbackRate = ref(1.0)
const showSubtitles = ref(true)
const currentTrack = ref(0)

const categories = [
  { id: 'dialogue', name: '职场对话', icon: '💬' },
  { id: 'meeting', name: '会议录音', icon: '📋' },
  { id: 'phone', name: '电话沟通', icon: '📞' },
  { id: 'podcast', name: '商务播客', icon: '🎙️' },
]

const tracks = [
  {
    id: 1, title: '项目进度更新', category: 'dialogue', duration: '0:45',
    lines: [
      { en: "Hi Sarah, do you have a minute to discuss the project timeline?", zh: "你好Sarah，有时间讨论项目时间线吗？" },
      { en: "Sure. I've been meaning to talk to you about the Q3 deliverables.", zh: "当然。我一直想和你讨论Q3的交付物。" },
      { en: "We're on track for the first milestone, but there's a risk with the third-party integration.", zh: "第一个里程碑按计划进行，但第三方集成有风险。" },
      { en: "I think we should escalate this to the steering committee.", zh: "我认为应该上报给指导委员会。" },
    ]
  },
  {
    id: 2, title: '客户需求沟通', category: 'dialogue', duration: '0:55',
    lines: [
      { en: "The client has requested some changes to the original scope.", zh: "客户要求对原始范围做些修改。" },
      { en: "We need to evaluate the impact on the timeline and budget.", zh: "我们需要评估对时间线和预算的影响。" },
      { en: "Can you prepare a revised proposal by Friday?", zh: "你能在周五前准备一份修改后的提案吗？" },
    ]
  },
  {
    id: 3, title: '团队周会', category: 'meeting', duration: '1:20',
    lines: [
      { en: "Let's start with the updates from each team.", zh: "让我们从各团队的更新开始。" },
      { en: "The development team completed the sprint goals ahead of schedule.", zh: "开发团队提前完成了冲刺目标。" },
      { en: "However, QA has identified several critical bugs.", zh: "不过QA发现了几个关键bug。" },
      { en: "We need to address these before the release.", zh: "我们需要在发布前解决这些问题。" },
    ]
  },
  {
    id: 4, title: '电话预约', category: 'phone', duration: '0:35',
    lines: [
      { en: "Hello, I'd like to schedule a meeting with your team.", zh: "你好，我想和你们团队预约一个会议。" },
      { en: "Would next Tuesday at 2 PM work for you?", zh: "下周二下午2点可以吗？" },
      { en: "Let me check the calendar and confirm by email.", zh: "让我查看日历后用邮件确认。" },
    ]
  },
]

const filteredTracks = ref(tracks)
const currentLines = ref(tracks[0]?.lines || [])

function selectTrack(idx) {
  currentTrack.value = idx
  currentLines.value = tracks[idx]?.lines || []
}

function speak(text) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'en-US'
  u.rate = playbackRate.value
  isPlaying.value = true
  u.onend = () => { isPlaying.value = false }
  window.speechSynthesis.speak(u)
}

function playAll() {
  const fullText = currentLines.value.map(l => l.en).join(' ')
  speak(fullText)
}

function stopPlay() {
  window.speechSynthesis?.cancel()
  isPlaying.value = false
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <button class="back-btn" @click="router.push('/skills')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span class="page-title">职场听力库</span>
    </div>

    <div class="category-tabs">
      <button v-for="c in categories" :key="c.id" :class="['tab', { active: activeCategory === c.id }]" @click="activeCategory = c.id">
        {{ c.icon }} {{ c.name }}
      </button>
    </div>

    <div class="track-list">
      <div v-for="(t, i) in tracks.filter(t => t.category === activeCategory || activeCategory === 'dialogue')" :key="t.id" :class="['track-item', { active: currentTrack === i }]" @click="selectTrack(i)">
        <div class="track-icon">🎧</div>
        <div class="track-info">
          <div class="track-title">{{ t.title }}</div>
          <div class="track-duration">{{ t.duration }}</div>
        </div>
        <button class="play-sm" @click.stop="playAll">
          <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        </button>
      </div>
    </div>

    <div class="player-section">
      <div class="wave-visual">
        <div v-for="i in 40" :key="i" class="wbar" :style="{ height: (Math.random() * 25 + 5) + 'px', animationDelay: (i * 0.03) + 's' }"></div>
      </div>

      <div class="player-controls">
        <button class="rate-btn" @click="playbackRate = 0.8" :class="{ active: playbackRate === 0.8 }">0.8x</button>
        <button v-if="!isPlaying" class="play-btn" @click="playAll">
          <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        </button>
        <button v-else class="play-btn" @click="stopPlay">
          <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
        </button>
        <button class="rate-btn" @click="playbackRate = 1.0" :class="{ active: playbackRate === 1.0 }">1.0x</button>
        <button class="rate-btn" @click="playbackRate = 1.5" :class="{ active: playbackRate === 1.5 }">1.5x</button>
      </div>

      <button class="sub-toggle" @click="showSubtitles = !showSubtitles">
        {{ showSubtitles ? '🔤 隐藏字幕' : '🔤 显示字幕' }}
      </button>

      <div v-if="showSubtitles" class="subtitles">
        <div v-for="(line, i) in currentLines" :key="i" class="sub-line" @click="speak(line.en)">
          <div class="sub-en">{{ line.en }}</div>
          <div class="sub-zh">{{ line.zh }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.back-btn { background: none; border: none; cursor: pointer; color: var(--text-secondary); display: flex; align-items: center; }
.category-tabs { display: flex; gap: 6px; padding: 0 20px; overflow-x: auto; margin-bottom: 16px; }
.category-tabs::-webkit-scrollbar { display: none; }
.tab { padding: 6px 14px; border-radius: var(--radius-full); background: var(--bg-secondary); border: none; cursor: pointer; font-size: 13px; color: var(--text-secondary); white-space: nowrap; transition: var(--transition); }
.tab.active { background: var(--primary); color: white; }

.track-list { padding: 0 20px; margin-bottom: 16px; }
.track-item { display: flex; align-items: center; gap: 12px; background: var(--bg-card); border-radius: var(--radius-md); padding: 12px; margin-bottom: 8px; box-shadow: var(--shadow-sm); cursor: pointer; transition: var(--transition); }
.track-item.active { border: 1.5px solid var(--primary); }
.track-icon { font-size: 20px; }
.track-info { flex: 1; }
.track-title { font-size: 14px; font-weight: 500; color: var(--text-primary); }
.track-duration { font-size: 12px; color: var(--text-tertiary); }
.play-sm { width: 32px; height: 32px; border-radius: 50%; background: var(--primary-lighter); border: none; cursor: pointer; color: var(--primary); display: flex; align-items: center; justify-content: center; }

.player-section { padding: 0 20px; }
.wave-visual { display: flex; align-items: center; justify-content: center; gap: 2px; height: 40px; margin-bottom: 16px; }
.wbar { width: 3px; background: var(--primary-light); border-radius: 2px; animation: wave 0.8s ease-in-out infinite alternate; }
@keyframes wave { from { transform: scaleY(0.3); } to { transform: scaleY(1); } }

.player-controls { display: flex; justify-content: center; align-items: center; gap: 12px; margin-bottom: 12px; }
.play-btn { width: 48px; height: 48px; border-radius: 50%; background: var(--primary); border: none; cursor: pointer; color: white; display: flex; align-items: center; justify-content: center; }
.play-btn:active { transform: scale(0.9); }
.rate-btn { padding: 4px 10px; border-radius: var(--radius-full); background: var(--bg-secondary); border: none; cursor: pointer; font-size: 13px; color: var(--text-secondary); transition: var(--transition); }
.rate-btn.active { background: var(--primary-lighter); color: var(--primary-dark); }
.sub-toggle { display: block; margin: 0 auto 12px; padding: 6px 16px; border-radius: var(--radius-full); background: var(--bg-secondary); border: none; cursor: pointer; font-size: 13px; color: var(--text-secondary); }
.subtitles { background: var(--bg-card); border-radius: var(--radius-md); padding: 12px; box-shadow: var(--shadow-sm); }
.sub-line { padding: 8px 0; border-bottom: 1px solid var(--border); cursor: pointer; }
.sub-line:last-child { border-bottom: none; }
.sub-line:active { background: var(--bg-secondary); border-radius: var(--radius-sm); }
.sub-en { font-size: 14px; color: var(--text-primary); line-height: 1.5; }
.sub-zh { font-size: 12px; color: var(--text-tertiary); margin-top: 2px; }
</style>
