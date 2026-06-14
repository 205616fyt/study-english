<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()

const tools = [
  { id: 'phrases', name: '句式速查', icon: '💬', desc: '按场景分类万能句式，一键复制', color: 'var(--accent-green)', path: '/toolbox/phrases' },
  { id: 'templates', name: '文书模板', icon: '📝', desc: '可直接套用的英文模板', color: 'var(--accent-orange)', path: '/toolbox/templates' },
  { id: 'translate', name: '商务翻译', icon: '🌐', desc: '精准商务翻译，规避直译', color: 'var(--accent-purple)', path: '/toolbox/translate' },
  { id: 'terminology', name: '行业术语', icon: '📚', desc: '专业词汇、缩写、惯用表达', color: 'var(--accent-pink)', path: '/toolbox/terminology' },
]
</script>

<template>
  <div class="page">
    <div class="page-header">
      <span class="page-title">职场工具箱</span>
    </div>
    <div class="intro">应急刚需工具，随用随走</div>
    <div class="tool-list">
      <div v-for="t in tools" :key="t.id" class="tool-card fade-in-up" @click="router.push(t.path)">
        <div class="tool-icon" :style="{ background: t.color + '20', color: t.color }">{{ t.icon }}</div>
        <div class="tool-info">
          <div class="tool-name">{{ t.name }}</div>
          <div class="tool-desc">{{ t.desc }}</div>
        </div>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18" style="color: var(--text-tertiary); flex-shrink:0"><polyline points="9 18 15 12 9 6"/></svg>
      </div>
    </div>
  </div>
</template>

<style scoped>
.intro { padding: 0 20px; font-size: 14px; color: var(--text-tertiary); margin-bottom: 16px; }
.tool-list { padding: 0 20px; display: flex; flex-direction: column; gap: 12px; }
.tool-card { display: flex; align-items: center; gap: 14px; background: var(--bg-card); border-radius: var(--radius-md); padding: 16px; box-shadow: var(--shadow-sm); cursor: pointer; transition: var(--transition); }
.tool-card:active { transform: scale(0.98); }
.tool-icon { width: 48px; height: 48px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; }
.tool-info { flex: 1; }
.tool-name { font-weight: 600; font-size: 15px; color: var(--text-primary); margin-bottom: 2px; }
.tool-desc { font-size: 13px; color: var(--text-tertiary); }
</style>
