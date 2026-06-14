<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()

const skills = [
  { id: 'vocabulary', name: '职场词汇库', icon: '📖', desc: '按场景+行业分类词书', color: 'var(--primary)', path: '/skills/vocabulary' },
  { id: 'listening', name: '职场听力库', icon: '🎧', desc: '真实职场音频训练', color: 'var(--accent-green)', path: '/skills/listening' },
  { id: 'reading', name: '职场阅读库', icon: '📰', desc: '邮件、简报、行业新闻', color: 'var(--accent-orange)', path: '/skills/reading' },
  { id: 'speaking', name: '口语训练场', icon: '🗣️', desc: 'AI角色扮演口语练习', color: 'var(--accent-purple)', path: '/skills/speaking' },
  { id: 'writing', name: '商务写作库', icon: '✍️', desc: '文书仿写与语法纠错', color: 'var(--accent-pink)', path: '/skills/writing' },
]
</script>

<template>
  <div class="page">
    <div class="page-header">
      <span class="page-title">专项能力库</span>
    </div>
    <div class="intro">针对性补强能力，内容100%职场专属</div>
    <div class="skill-list">
      <div v-for="s in skills" :key="s.id" class="skill-card fade-in-up" @click="router.push(s.path)">
        <div class="skill-icon" :style="{ background: s.color + '20', color: s.color }">{{ s.icon }}</div>
        <div class="skill-info">
          <div class="skill-name">{{ s.name }}</div>
          <div class="skill-desc">{{ s.desc }}</div>
        </div>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18" style="color: var(--text-tertiary); flex-shrink:0"><polyline points="9 18 15 12 9 6"/></svg>
      </div>
    </div>
  </div>
</template>

<style scoped>
.intro { padding: 0 20px; font-size: 14px; color: var(--text-tertiary); margin-bottom: 16px; }
.skill-list { padding: 0 20px; display: flex; flex-direction: column; gap: 12px; }
.skill-card { display: flex; align-items: center; gap: 14px; background: var(--bg-card); border-radius: var(--radius-md); padding: 16px; box-shadow: var(--shadow-sm); cursor: pointer; transition: var(--transition); }
.skill-card:active { transform: scale(0.98); }
.skill-icon { width: 48px; height: 48px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; }
.skill-info { flex: 1; }
.skill-name { font-weight: 600; font-size: 15px; color: var(--text-primary); margin-bottom: 2px; }
.skill-desc { font-size: 13px; color: var(--text-tertiary); }
</style>
