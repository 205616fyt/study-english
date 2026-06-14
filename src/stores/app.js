import { reactive } from 'vue'
import { useLocalStorage } from '../utils/helpers.js'

const theme = useLocalStorage('theme', 'light')
const userProfile = useLocalStorage('userProfile', {
  name: '职场人',
  level: '职场新人',
  industry: '科技/互联网',
  dailyGoal: 15,
  totalWords: 0,
  totalSentences: 0,
  totalDays: 0,
  streak: 0,
  abilities: { vocabulary: 30, listening: 25, reading: 35, speaking: 20, writing: 22 }
})

const wordBook = useLocalStorage('wordBook', [])
const mistakeBook = useLocalStorage('mistakeBook', [])
const favorites = useLocalStorage('favorites', { stories: [], sentences: [], templates: [] })
const progress = useLocalStorage('progress', {
  daily: { currentScene: 'daily', completedStories: 0, totalStories: 20 },
  scenes: {
    daily: { unlocked: true, completed: 0, total: 20, badge: false },
    email: { unlocked: false, completed: 0, total: 20, badge: false },
    meeting: { unlocked: false, completed: 0, total: 20, badge: false },
    client: { unlocked: false, completed: 0, total: 20, badge: false },
    industry: { unlocked: false, completed: 0, total: 20, badge: false }
  }
})

const dailyLearning = useLocalStorage('dailyLearning', {
  date: null,
  step1Done: false,
  step2Done: false,
  step3Done: false,
  step4Done: false,
  step5Done: false,
  todayWords: [],
  todaySentences: [],
  todayMistakes: []
})

function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', theme.value)
}

function initTheme() {
  document.documentElement.setAttribute('data-theme', theme.value)
}

function addWordToBook(word) {
  if (!wordBook.value.find(w => w.word === word.word)) {
    wordBook.value.unshift({ ...word, addedAt: Date.now() })
  }
}

function addMistake(mistake) {
  mistakeBook.value.unshift({ ...mistake, addedAt: Date.now() })
}

function toggleFavorite(type, item) {
  const list = favorites.value[type]
  const idx = list.findIndex(f => f.id === item.id)
  if (idx > -1) {
    list.splice(idx, 1)
  } else {
    list.unshift(item)
  }
}

function completeStory(scene, count = 1) {
  const s = progress.value.scenes[scene]
  if (s) {
    s.completed = Math.min(s.completed + count, s.total)
    if (s.completed >= s.total) {
      s.badge = true
      const scenes = Object.keys(progress.value.scenes)
      const idx = scenes.indexOf(scene)
      if (idx < scenes.length - 1) {
        progress.value.scenes[scenes[idx + 1]].unlocked = true
      }
    }
  }
}

function resetDailyIfNeeded() {
  const today = new Date().toDateString()
  if (dailyLearning.value.date !== today) {
    dailyLearning.value = {
      date: today,
      step1Done: false,
      step2Done: false,
      step3Done: false,
      step4Done: false,
      step5Done: false,
      todayWords: [],
      todaySentences: [],
      todayMistakes: []
    }
  }
}

export {
  theme, userProfile, wordBook, mistakeBook, favorites, progress, dailyLearning,
  toggleTheme, initTheme, addWordToBook, addMistake, toggleFavorite, completeStory, resetDailyIfNeeded
}
