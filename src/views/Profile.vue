<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { userProfile, wordBook, mistakeBook, favorites, progress, dailyLearning, theme, toggleTheme } from '../stores/app.js'

const router = useRouter()

const abilityLabels = {
  vocabulary: '商务词汇',
  listening: '会议听力',
  reading: '邮件阅读',
  speaking: '即兴口语',
  writing: '商务写作'
}

const radarData = computed(() => {
  const a = userProfile.value.abilities
  return [
    { label: '商务词汇', value: a.vocabulary },
    { label: '会议听力', value: a.listening },
    { label: '邮件阅读', value: a.reading },
    { label: '即兴口语', value: a.speaking },
    { label: '商务写作', value: a.writing },
  ]
})

const levelOptions = ['职场新人', '资深职员', '进阶人群']
const goalOptions = [5, 10, 15, 30]
const showLevelPicker = ref(false)
const showGoalPicker = ref(false)

function setLevel(level) {
  userProfile.value.level = level
  showLevelPicker.value = false
}

function setGoal(goal) {
  userProfile.value.dailyGoal = goal
  showGoalPicker.value = false
}

const daysSinceStart = computed(() => userProfile.value.totalDays)
const totalWordsLearned = computed(() => wordBook.value.length)
const totalFavorites = computed(() => {
  return favorites.value.stories.length + favorites.value.sentences.length + favorites.value.templates.length
})

// Simple radar chart using SVG
const radarPoints = computed(() => {
  const data = radarData.value
  const cx = 100, cy = 100, r = 70
  const n = data.length
  const angleStep = (2 * Math.PI) / n
  const startAngle = -Math.PI / 2

  const points = data.map((d, i) => {
    const angle = startAngle + i * angleStep
    const ratio = d.value / 100
    const x = cx + r * ratio * Math.cos(angle)
    const y = cy + r * ratio * Math.sin(angle)
    return { x, y, label: d.label, value: d.value }
  })

  return points
})

const radarPath = computed(() => {
  return radarPoints.value.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z'
})

const gridPaths = computed(() => {
  const cx = 100, cy = 100
  const n = 5
  const levels = [0.2, 0.4, 0.6, 0.8, 1.0]
  const angleStep = (2 * Math.PI) / n
  const startAngle = -Math.PI / 2

  return levels.map(level => {
    const r = 70 * level
    const points = []
    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep
      points.push(`${cx + r * Math.cos(angle)} ${cy + r * Math.sin(angle)}`)
    }
    return 'M ' + points.join(' L ') + ' Z'
  })
})

const axisLines = computed(() => {
  const cx = 100, cy = 100, r = 70
  const n = 5
  const angleStep = (2 * Math.PI) / n
  const startAngle = -Math.PI / 2

  return Array.from({ length: n }, (_, i) => {
    const angle = startAngle + i * angleStep
    return { x1: cx, y1: cy, x2: cx + r * Math.cos(angle), y2: cy + r * Math.sin(angle) }
  })
})

const labelPositions = computed(() => {
  const cx = 100, cy = 100, r = 90
  const n = 5
  const angleStep = (2 * Math.PI) / n
  const startAngle = -Math.PI / 2

  return radarData.value.map((d, i) => {
    const angle = startAngle + i * angleStep
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), label: d.label, value: d.value }
  })
})
</script>

<template>
  <div class="page profile-page">
    <div class="page-header">
      <span class="page-title">我的</span>
    </div>

    <!-- User Info Card -->
    <div class="card user-card fade-in-up">
      <div class="uc-top">
        <div class="uc-avatar">{{ userProfile.name[0] }}</div>
        <div class="uc-info">
          <div class="uc-name">{{ userProfile.name }}</div>
          <div class="uc-meta">
            <span class="badge badge-primary">{{ userProfile.level }}</span>
            <span class="badge badge-green">{{ userProfile.industry }}</span>
          </div>
        </div>
        <button class="edit-btn" @click="showLevelPicker = !showLevelPicker">编辑</button>
      </div>

      <div v-if="showLevelPicker" class="picker fade-in-up">
        <div class="picker-label">选择你的水平</div>
        <div class="picker-options">
          <button v-for="l in levelOptions" :key="l" :class="['pick-btn', { active: userProfile.level === l }]" @click="setLevel(l)">{{ l }}</button>
        </div>
      </div>

      <div class="uc-stats">
        <div class="stat-item">
          <div class="stat-value">{{ userProfile.streak }}</div>
          <div class="stat-label">连续天数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ userProfile.totalWords }}</div>
          <div class="stat-label">已学单词</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ userProfile.totalDays }}</div>
          <div class="stat-label">学习天数</div>
        </div>
      </div>
    </div>

    <!-- Ability Radar -->
    <div class="card radar-card fade-in-up">
      <div class="rc-title">职场英语能力画像</div>
      <div class="radar-chart">
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          <!-- Grid -->
          <path v-for="(path, i) in gridPaths" :key="'g' + i" :d="path" fill="none" :stroke="i === 4 ? 'var(--border)' : 'var(--bg-tertiary)'" stroke-width="0.5"/>
          <!-- Axes -->
          <line v-for="(line, i) in axisLines" :key="'a' + i" :x1="line.x1" :y1="line.y1" :x2="line.x2" :y2="line.y2" stroke="var(--border)" stroke-width="0.5"/>
          <!-- Data -->
          <path :d="radarPath" fill="rgba(123, 158, 173, 0.2)" stroke="var(--primary)" stroke-width="1.5"/>
          <!-- Points -->
          <circle v-for="(p, i) in radarPoints" :key="'p' + i" :cx="p.x" :cy="p.y" r="3" fill="var(--primary)"/>
          <!-- Labels -->
          <text v-for="(lp, i) in labelPositions" :key="'l' + i" :x="lp.x" :y="lp.y" text-anchor="middle" dominant-baseline="middle" font-size="8" fill="var(--text-secondary)">
            {{ lp.label }}
          </text>
        </svg>
      </div>
    </div>

    <!-- Learning Plan -->
    <div class="card plan-card">
      <div class="rc-title">柔性学习计划</div>
      <div class="plan-row">
        <span class="plan-label">每日目标</span>
        <button class="plan-value" @click="showGoalPicker = !showGoalPicker">{{ userProfile.dailyGoal }} 分钟</button>
      </div>
      <div v-if="showGoalPicker" class="picker fade-in-up">
        <div class="picker-options">
          <button v-for="g in goalOptions" :key="g" :class="['pick-btn', { active: userProfile.dailyGoal === g }]" @click="setGoal(g)">{{ g }}分钟</button>
        </div>
      </div>
    </div>

    <!-- Assets -->
    <div class="section-title">学习资产</div>
    <div class="asset-grid">
      <div class="asset-item" @click="router.push('/skills/vocabulary')">
        <div class="asset-icon" style="background: var(--primary-lighter); color: var(--primary-dark);">📖</div>
        <div class="asset-info">
          <div class="asset-name">生词本</div>
          <div class="asset-count">{{ wordBook.length }} 个</div>
        </div>
      </div>
      <div class="asset-item">
        <div class="asset-icon" style="background: rgba(212, 165, 116, 0.2); color: var(--accent-orange);">📝</div>
        <div class="asset-info">
          <div class="asset-name">错题库</div>
          <div class="asset-count">{{ mistakeBook.length }} 个</div>
        </div>
      </div>
      <div class="asset-item">
        <div class="asset-icon" style="background: rgba(155, 142, 196, 0.2); color: var(--accent-purple);">⭐</div>
        <div class="asset-info">
          <div class="asset-name">收藏夹</div>
          <div class="asset-count">{{ totalFavorites }} 个</div>
        </div>
      </div>
    </div>

    <!-- Scene Badges -->
    <div class="section-title">闯关徽章</div>
    <div class="badge-grid">
      <div v-for="(scene, key) in progress.scenes" :key="key" :class="['badge-item', { earned: scene.badge }]">
        <div class="badge-icon">{{ { daily: '💬', email: '📧', meeting: '📋', client: '🤝', industry: '🏢' }[key] }}</div>
        <div class="badge-name">{{ { daily: '日常沟通', email: '邮件写作', meeting: '会议表达', client: '客户沟通', industry: '行业专属' }[key] }}</div>
        <div class="badge-status">{{ scene.badge ? '✓ 已获得' : `${scene.completed}/${scene.total}` }}</div>
      </div>
    </div>

    <!-- Settings -->
    <div class="section-title">设置</div>
    <div class="settings-list">
      <div class="setting-item" @click="toggleTheme">
        <span>{{ theme === 'light' ? '☀️ 浅色模式' : '🌙 深色模式' }}</span>
        <span class="setting-value">切换</span>
      </div>
      <div class="setting-item">
        <span>🔔 学习提醒</span>
        <span class="setting-value">已开启</span>
      </div>
      <div class="setting-item">
        <span>📱 关于</span>
        <span class="setting-value">V1.0</span>
      </div>
    </div>

    <div style="height: 20px;"></div>
  </div>
</template>

<style scoped>
.profile-page { padding-bottom: 90px; }
.user-card { padding: 20px; }
.uc-top { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.uc-avatar { width: 50px; height: 50px; border-radius: 50%; background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 22px; flex-shrink: 0; }
.uc-info { flex: 1; }
.uc-name { font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
.uc-meta { display: flex; gap: 6px; }
.edit-btn { padding: 4px 12px; border-radius: var(--radius-full); background: var(--bg-secondary); border: none; font-size: 12px; color: var(--text-secondary); cursor: pointer; }

.picker { padding: 12px; background: var(--bg-secondary); border-radius: var(--radius-sm); margin-bottom: 12px; }
.picker-label { font-size: 13px; color: var(--text-secondary); margin-bottom: 8px; }
.picker-options { display: flex; gap: 8px; flex-wrap: wrap; }
.pick-btn { padding: 6px 14px; border-radius: var(--radius-full); background: var(--bg-card); border: none; cursor: pointer; font-size: 13px; color: var(--text-secondary); transition: var(--transition); }
.pick-btn.active { background: var(--primary); color: white; }

.uc-stats { display: flex; gap: 8px; }
.stat-item { flex: 1; text-align: center; padding: 12px 8px; background: var(--bg-secondary); border-radius: var(--radius-sm); }
.stat-value { font-size: 22px; font-weight: 700; color: var(--primary); }
.stat-label { font-size: 11px; color: var(--text-tertiary); margin-top: 2px; }

.radar-card { padding: 16px; }
.rc-title { font-size: 16px; font-weight: 600; color: var(--text-primary); margin-bottom: 12px; }
.radar-chart { max-width: 240px; margin: 0 auto; }

.plan-card { padding: 16px; }
.plan-row { display: flex; justify-content: space-between; align-items: center; }
.plan-label { font-size: 14px; color: var(--text-secondary); }
.plan-value { padding: 4px 12px; border-radius: var(--radius-full); background: var(--primary-lighter); border: none; color: var(--primary-dark); font-size: 14px; font-weight: 500; cursor: pointer; }

.asset-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 0 20px; margin-bottom: 16px; }
.asset-item { background: var(--bg-card); border-radius: var(--radius-md); padding: 14px; text-align: center; box-shadow: var(--shadow-sm); cursor: pointer; transition: var(--transition); }
.asset-item:active { transform: scale(0.95); }
.asset-icon { width: 40px; height: 40px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; font-size: 20px; margin: 0 auto 8px; }
.asset-name { font-size: 13px; font-weight: 500; color: var(--text-primary); }
.asset-count { font-size: 12px; color: var(--text-tertiary); margin-top: 2px; }

.badge-grid { display: flex; gap: 10px; padding: 0 20px; overflow-x: auto; margin-bottom: 16px; }
.badge-grid::-webkit-scrollbar { display: none; }
.badge-item { flex-shrink: 0; width: 80px; text-align: center; padding: 12px 8px; background: var(--bg-card); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); opacity: 0.5; }
.badge-item.earned { opacity: 1; }
.badge-icon { font-size: 28px; margin-bottom: 4px; }
.badge-name { font-size: 11px; font-weight: 500; color: var(--text-primary); }
.badge-status { font-size: 10px; color: var(--text-tertiary); margin-top: 2px; }

.settings-list { padding: 0 20px; }
.setting-item { display: flex; justify-content: space-between; align-items: center; padding: 14px 16px; background: var(--bg-card); border-radius: var(--radius-md); margin-bottom: 8px; box-shadow: var(--shadow-sm); cursor: pointer; font-size: 14px; color: var(--text-primary); transition: var(--transition); }
.setting-item:active { background: var(--bg-secondary); }
.setting-value { font-size: 13px; color: var(--text-tertiary); }
</style>
