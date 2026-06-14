<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeScene = ref('opening')
const searchText = ref('')

const scenes = [
  { id: 'opening', name: '开场白' },
  { id: 'refuse', name: '委婉拒绝' },
  { id: 'followup', name: '催办跟进' },
  { id: 'negotiate', name: '谈判协商' },
  { id: 'apologize', name: '道歉解释' },
  { id: 'closing', name: '结束总结' },
]

const phrases = {
  opening: [
    { en: "I'd like to start by thanking everyone for joining today.", zh: "我想先感谢各位今天的参与。", formality: 'formal' },
    { en: "Let's get right into it.", zh: "让我们直接开始吧。", formality: 'casual' },
    { en: "Thank you for taking the time to meet with us.", zh: "感谢您抽出时间与我们会面。", formality: 'formal' },
    { en: "I appreciate you making time for this discussion.", zh: "感谢您为这次讨论腾出时间。", formality: 'formal' },
    { en: "Shall we kick off?", zh: "我们开始吧？", formality: 'casual' },
  ],
  refuse: [
    { en: "I appreciate the offer, but I'm afraid I won't be able to commit to that.", zh: "感谢邀请，但恐怕我无法承诺。", formality: 'formal' },
    { en: "I'd love to, but I have a prior commitment.", zh: "我很想去，但我已有安排。", formality: 'neutral' },
    { en: "That's not something I can agree to at this time.", zh: "目前我无法同意这一点。", formality: 'formal' },
    { en: "Let me think about it and get back to you.", zh: "让我考虑一下再回复你。", formality: 'neutral' },
    { en: "I'm going to pass on this one.", zh: "这次我就不参加了。", formality: 'casual' },
  ],
  followup: [
    { en: "I wanted to follow up on our conversation from last week.", zh: "我想跟进一下我们上周的谈话。", formality: 'neutral' },
    { en: "Just checking in on the status of the proposal.", zh: "只是确认一下提案的进度。", formality: 'casual' },
    { en: "Could you provide an update on the pending approval?", zh: "能否提供待批申请的最新进展？", formality: 'formal' },
    { en: "When can I expect to hear back on this?", zh: "什么时候能收到回复？", formality: 'neutral' },
    { en: "I'm just circling back on the action items from our meeting.", zh: "我只是回顾一下我们会议的行动项。", formality: 'neutral' },
  ],
  negotiate: [
    { en: "Is there any room for flexibility on the pricing?", zh: "价格方面还有商量的余地吗？", formality: 'neutral' },
    { en: "We'd like to propose an alternative approach.", zh: "我们想提出一个替代方案。", formality: 'formal' },
    { en: "Can we find a middle ground on this?", zh: "我们能在这点上找到折中方案吗？", formality: 'neutral' },
    { en: "What would it take to make this work?", zh: "怎样才能达成共识？", formality: 'casual' },
    { en: "I understand your position, but we need to consider our constraints as well.", zh: "我理解你的立场，但我们也需要考虑自身的限制。", formality: 'formal' },
  ],
  apologize: [
    { en: "I apologize for the inconvenience this has caused.", zh: "对于由此造成的不便，我深表歉意。", formality: 'formal' },
    { en: "I'm sorry for the oversight on our end.", zh: "对于我们这边的疏忽，我很抱歉。", formality: 'neutral' },
    { en: "We take full responsibility for the error.", zh: "我们对这个错误承担全部责任。", formality: 'formal' },
    { en: "My apologies for the delay.", zh: "对于延迟，我表示歉意。", formality: 'neutral' },
    { en: "That was my mistake, and I'll make sure it doesn't happen again.", zh: "那是我的失误，我会确保不再发生。", formality: 'casual' },
  ],
  closing: [
    { en: "Let's wrap up with clear action items.", zh: "让我们以明确的行动项来结束。", formality: 'neutral' },
    { en: "Thank you all for your valuable input today.", zh: "感谢各位今天宝贵的意见。", formality: 'formal' },
    { en: "I'll send out a summary by end of day.", zh: "我今天结束前会发送总结。", formality: 'neutral' },
    { en: "Let's touch base next week to review progress.", zh: "我们下周碰一下回顾进展。", formality: 'neutral' },
    { en: "Great meeting, everyone. Let's keep the momentum going.", zh: "很好的会议，大家继续保持势头。", formality: 'casual' },
  ],
}

const filteredPhrases = computed(() => {
  const list = phrases[activeScene.value] || []
  if (!searchText.value) return list
  return list.filter(p => p.en.toLowerCase().includes(searchText.value.toLowerCase()) || p.zh.includes(searchText.value))
})

function copyPhrase(text) {
  navigator.clipboard?.writeText(text)
}

function speak(text) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'en-US'
  window.speechSynthesis.speak(u)
}

const formalityLabel = { formal: '正式', neutral: '中性', casual: '非正式' }
const formalityColor = { formal: 'var(--accent-purple)', neutral: 'var(--primary)', casual: 'var(--accent-green)' }
</script>

<template>
  <div class="page">
    <div class="page-header">
      <button class="back-btn" @click="router.push('/toolbox')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span class="page-title">句式速查</span>
    </div>

    <div class="search-bar">
      <input v-model="searchText" class="search-input" placeholder="搜索句式..." />
    </div>

    <div class="scene-tabs">
      <button v-for="s in scenes" :key="s.id" :class="['tab', { active: activeScene === s.id }]" @click="activeScene = s.id">
        {{ s.name }}
      </button>
    </div>

    <div class="phrase-list">
      <div v-for="(p, i) in filteredPhrases" :key="i" class="phrase-item fade-in-up">
        <div class="pi-en" @click="speak(p.en)">{{ p.en }}</div>
        <div class="pi-zh">{{ p.zh }}</div>
        <div class="pi-footer">
          <span class="formality-badge" :style="{ color: formalityColor[p.formality], background: formalityColor[p.formality] + '20' }">
            {{ formalityLabel[p.formality] }}
          </span>
          <div class="pi-actions">
            <button class="pi-btn" @click="speak(p.en)">🔊</button>
            <button class="pi-btn" @click="copyPhrase(p.en)">📋</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.back-btn { background: none; border: none; cursor: pointer; color: var(--text-secondary); display: flex; align-items: center; }
.search-bar { padding: 0 20px 12px; }
.search-input { width: 100%; padding: 10px 16px; border-radius: var(--radius-full); border: 1.5px solid var(--border); background: var(--bg-card); font-size: 14px; color: var(--text-primary); outline: none; transition: var(--transition); }
.search-input:focus { border-color: var(--primary); }
.scene-tabs { display: flex; gap: 6px; padding: 0 20px; overflow-x: auto; margin-bottom: 16px; }
.scene-tabs::-webkit-scrollbar { display: none; }
.tab { padding: 6px 14px; border-radius: var(--radius-full); background: var(--bg-secondary); border: none; cursor: pointer; font-size: 13px; color: var(--text-secondary); white-space: nowrap; transition: var(--transition); }
.tab.active { background: var(--primary); color: white; }

.phrase-list { padding: 0 20px; }
.phrase-item { background: var(--bg-card); border-radius: var(--radius-md); padding: 14px; margin-bottom: 10px; box-shadow: var(--shadow-sm); }
.pi-en { font-size: 15px; font-weight: 500; color: var(--text-primary); line-height: 1.5; margin-bottom: 4px; cursor: pointer; }
.pi-en:active { color: var(--primary); }
.pi-zh { font-size: 13px; color: var(--text-tertiary); line-height: 1.4; margin-bottom: 8px; }
.pi-footer { display: flex; justify-content: space-between; align-items: center; }
.formality-badge { padding: 2px 8px; border-radius: var(--radius-full); font-size: 11px; font-weight: 500; }
.pi-actions { display: flex; gap: 4px; }
.pi-btn { width: 30px; height: 30px; border-radius: 50%; background: var(--bg-secondary); border: none; cursor: pointer; font-size: 14px; transition: var(--transition); }
.pi-btn:active { background: var(--bg-tertiary); }
</style>
