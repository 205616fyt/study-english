<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { userProfile, progress, dailyLearning, theme, toggleTheme, resetDailyIfNeeded } from '../stores/app.js'

const router = useRouter()

onMounted(() => {
  resetDailyIfNeeded()
})

const learningSteps = [
  { id: 1, name: '短句跟读', icon: '🎤', time: '3-5min' },
  { id: 2, name: '词境闯关', icon: '📖', time: '3-5min' },
  { id: 3, name: '场景精听', icon: '🎧', time: '3-5min' },
  { id: 4, name: '微输出练习', icon: '✏️', time: '3-5min' },
  { id: 5, name: '快速复盘', icon: '📊', time: '2min' },
]

const quickActions = [
  { name: '句式速查', icon: '💬', path: '/toolbox/phrases', color: 'var(--accent-green)' },
  { name: '文书模板', icon: '📝', path: '/toolbox/templates', color: 'var(--accent-orange)' },
  { name: '实时翻译', icon: '🌐', path: '/toolbox/translate', color: 'var(--accent-purple)' },
  { name: '行业词库', icon: '📚', path: '/toolbox/terminology', color: 'var(--accent-pink)' },
  { name: '专项听力', icon: '🎧', path: '/skills/listening', color: 'var(--primary)' },
  { name: 'AI口语', icon: '🗣️', path: '/skills/speaking', color: 'var(--accent-green)' },
  { name: '商务写作', icon: '✍️', path: '/skills/writing', color: 'var(--accent-orange)' },
  { name: '词汇专区', icon: '📖', path: '/skills/vocabulary', color: 'var(--accent-purple)' },
]

const completedSteps = computed(() => {
  const d = dailyLearning.value
  let count = 0
  if (d.step1Done) count++
  if (d.step2Done) count++
  if (d.step3Done) count++
  if (d.step4Done) count++
  if (d.step5Done) count++
  return count
})

const progressPercent = computed(() => (completedSteps.value / 5) * 100)

const levelLabels = { '职场新人': '入门', '资深职员': '进阶', '进阶人群': '精通' }

function startLearning() {
  router.push('/learn')
}

function goToScene(scene) {
  router.push({ name: 'WordChallenge', query: { scene } })
}
</script>

<template>
  <div class="page home-page">
    <!-- Header -->
    <div class="page-header">
      <div class="header-left">
        <div class="avatar">{{ userProfile.name[0] }}</div>
        <div class="user-info">
          <span class="user-name">{{ userProfile.name }}</span>
          <span class="user-level">{{ userProfile.level }}</span>
        </div>
      </div>
      <div class="header-right">
        <button class="icon-btn" @click="toggleTheme">
          <svg v-if="theme === 'light'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Ability Card -->
    <div class="card ability-card fade-in-up">
      <div class="ability-header">
        <span class="ability-title">今日学习进度</span>
        <span class="ability-percent">{{ completedSteps }}/5</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      </div>
      <div class="ability-tags">
        <span class="badge badge-primary">{{ userProfile.industry }}</span>
        <span class="badge badge-green">已学 {{ userProfile.totalWords }} 词</span>
        <span class="badge badge-orange">连续 {{ userProfile.streak }} 天</span>
      </div>
    </div>

    <!-- Learning Steps -->
    <div class="section-title">每日学习闭环</div>
    <div class="steps-flow">
      <div
        v-for="(step, idx) in learningSteps"
        :key="step.id"
        :class="['step-item', { done: completedSteps >= step.id, current: completedSteps + 1 === step.id }]"
        @click="startLearning"
      >
        <div class="step-icon">{{ step.icon }}</div>
        <div class="step-name">{{ step.name }}</div>
        <div class="step-time">{{ step.time }}</div>
        <svg v-if="idx < 4" class="step-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </div>
    </div>

    <!-- Start Button -->
    <div class="start-section fade-in-up">
      <button class="btn btn-primary start-btn" @click="startLearning">
        <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
          <polygon points="5 3 19 12 5 21 5 3"/>
        </svg>
        {{ completedSteps === 0 ? '开始学习' : '继续学习' }}
      </button>
    </div>

    <!-- Quick Actions -->
    <div class="section-title">快捷功能</div>
    <div class="quick-grid">
      <div
        v-for="action in quickActions"
        :key="action.name"
        class="quick-item"
        @click="router.push(action.path)"
      >
        <div class="quick-icon" :style="{ background: action.color + '20', color: action.color }">
          {{ action.icon }}
        </div>
        <span class="quick-name">{{ action.name }}</span>
      </div>
    </div>

    <!-- Scene Entry -->
    <div class="section-title">词境闯关</div>
    <div class="scene-cards">
      <div
        v-for="(scene, idx) in [
          { id: 'daily', name: '日常沟通', icon: '💬', desc: '最常用的职场表达' },
          { id: 'email', name: '邮件写作', icon: '📧', desc: '英文邮件万能句式' },
          { id: 'meeting', name: '会议表达', icon: '📋', desc: '高效会议必备用语' },
          { id: 'client', name: '客户沟通', icon: '🤝', desc: '搞定客户的核心词' },
          { id: 'industry', name: '行业专属', icon: '🏢', desc: '行业术语深度掌握' },
        ]"
        :key="scene.id"
        :class="['scene-card', { locked: !progress.scenes[scene.id].unlocked }]"
        @click="progress.scenes[scene.id].unlocked && goToScene(scene.id)"
      >
        <div class="scene-icon">{{ scene.icon }}</div>
        <div class="scene-info">
          <div class="scene-name">{{ scene.name }}</div>
          <div class="scene-desc">{{ scene.desc }}</div>
          <div class="scene-progress">
            <div class="scene-progress-bar">
              <div class="scene-progress-fill" :style="{ width: (progress.scenes[scene.id].completed / progress.scenes[scene.id].total * 100) + '%' }"></div>
            </div>
            <span>{{ progress.scenes[scene.id].completed }}/{{ progress.scenes[scene.id].total }}</span>
          </div>
        </div>
        <svg v-if="!progress.scenes[scene.id].unlocked" class="lock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
          <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
        </svg>
        <svg v-else class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </div>
    </div>

    <div style="height: 20px"></div>
  </div>
</template>

<style scoped>
.home-page { padding-bottom: 90px; }

.header-left { display: flex; align-items: center; gap: 10px; }
.avatar {
  width: 38px; height: 38px; border-radius: 50%;
  background: var(--primary); color: white;
  display: flex; align-items: center; justify-content: center;
  font-weight: 600; font-size: 16px;
}
.user-info { display: flex; flex-direction: column; }
.user-name { font-weight: 600; font-size: 15px; color: var(--text-primary); }
.user-level { font-size: 12px; color: var(--text-tertiary); }
.header-right { display: flex; gap: 8px; }
.icon-btn {
  width: 36px; height: 36px; border-radius: 50%;
  background: var(--bg-secondary); border: none; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  color: var(--text-secondary); transition: var(--transition);
}
.icon-btn:active { background: var(--bg-tertiary); }

.ability-card { animation: fadeInUp 0.4s ease-out; }
.ability-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.ability-title { font-weight: 600; font-size: 15px; }
.ability-percent { color: var(--primary); font-weight: 700; font-size: 15px; }
.progress-bar { height: 8px; background: var(--bg-secondary); border-radius: 4px; overflow: hidden; margin-bottom: 12px; }
.progress-fill { height: 100%; background: linear-gradient(90deg, var(--primary), var(--primary-light)); border-radius: 4px; transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1); }
.ability-tags { display: flex; gap: 8px; flex-wrap: wrap; }

.steps-flow {
  display: flex; align-items: center; padding: 0 20px; gap: 4px;
  overflow-x: auto; -webkit-overflow-scrolling: touch;
}
.steps-flow::-webkit-scrollbar { display: none; }
.step-item {
  flex-shrink: 0; display: flex; flex-direction: column; align-items: center;
  gap: 4px; padding: 12px 10px; border-radius: var(--radius-md);
  cursor: pointer; transition: var(--transition); position: relative;
  min-width: 70px;
}
.step-item.done { opacity: 0.6; }
.step-item.done .step-icon::after {
  content: '✓'; position: absolute; top: -2px; right: -2px;
  background: var(--accent-green); color: white; font-size: 10px;
  width: 16px; height: 16px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
}
.step-item.current { background: var(--primary-lighter); }
.step-icon { font-size: 24px; position: relative; }
.step-name { font-size: 12px; font-weight: 500; white-space: nowrap; color: var(--text-primary); }
.step-time { font-size: 11px; color: var(--text-tertiary); }
.step-arrow { flex-shrink: 0; color: var(--text-tertiary); width: 16px; height: 16px; }

.start-section { padding: 20px; text-align: center; }
.start-btn {
  width: 100%; padding: 14px; font-size: 17px;
  border-radius: var(--radius-lg); gap: 8px;
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  box-shadow: 0 4px 15px rgba(123, 158, 173, 0.3);
}
.start-btn:active { transform: scale(0.97); box-shadow: none; }

.quick-grid {
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 12px; padding: 0 20px;
}
.quick-item {
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  cursor: pointer; transition: var(--transition);
}
.quick-item:active { transform: scale(0.95); }
.quick-icon {
  width: 48px; height: 48px; border-radius: var(--radius-md);
  display: flex; align-items: center; justify-content: center;
  font-size: 22px;
}
.quick-name { font-size: 12px; color: var(--text-secondary); }

.scene-cards { padding: 0 20px; display: flex; flex-direction: column; gap: 10px; }
.scene-card {
  display: flex; align-items: center; gap: 12px;
  background: var(--bg-card); border-radius: var(--radius-md);
  padding: 14px; box-shadow: var(--shadow-sm); cursor: pointer;
  transition: var(--transition);
}
.scene-card:active { transform: scale(0.98); }
.scene-card.locked { opacity: 0.5; cursor: default; }
.scene-card.locked:active { transform: none; }
.scene-icon { font-size: 28px; flex-shrink: 0; }
.scene-info { flex: 1; }
.scene-name { font-weight: 600; font-size: 14px; margin-bottom: 2px; }
.scene-desc { font-size: 12px; color: var(--text-tertiary); margin-bottom: 6px; }
.scene-progress { display: flex; align-items: center; gap: 8px; }
.scene-progress-bar { flex: 1; height: 4px; background: var(--bg-secondary); border-radius: 2px; overflow: hidden; }
.scene-progress-fill { height: 100%; background: var(--primary); border-radius: 2px; transition: width 0.4s ease; }
.scene-progress span { font-size: 11px; color: var(--text-tertiary); white-space: nowrap; }
.lock-icon, .arrow-icon { color: var(--text-tertiary); flex-shrink: 0; }
</style>
