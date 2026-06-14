<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeType = ref('email')

const types = [
  { id: 'email', name: '英文邮件', icon: '📧' },
  { id: 'brief', name: '商务简报', icon: '📊' },
  { id: 'news', name: '行业新闻', icon: '📰' },
  { id: 'agreement', name: '协议节选', icon: '📜' },
]

const articles = [
  {
    id: 1, type: 'email', title: '项目延期通知',
    content: `Dear Team,

I'm writing to inform you that we need to adjust our project timeline. Due to unforeseen technical challenges with the API integration, the Phase 2 delivery will be delayed by approximately two weeks.

The revised milestones are as follows:
- API Integration: March 15 → March 29
- User Acceptance Testing: March 22 → April 5
- Production Deployment: April 1 → April 15

I apologize for any inconvenience this may cause. Please let me know if you have any concerns or questions.

Best regards,
Project Manager`,
    keyWords: ['adjust', 'unforeseen', 'milestone', 'acceptance testing', 'deployment']
  },
  {
    id: 2, type: 'email', title: '会议邀请',
    content: `Hi Everyone,

I'd like to schedule a cross-team alignment meeting to discuss our Q2 strategy and ensure all departments are on the same page.

Meeting Details:
- Date: Thursday, March 20
- Time: 2:00 PM - 3:30 PM
- Location: Conference Room A / Zoom Link

Agenda:
1. Q1 Review & Key Takeaways
2. Q2 Priorities & Resource Allocation
3. Cross-team Dependencies

Please confirm your attendance by EOD Wednesday.

Thanks,
Sarah`,
    keyWords: ['alignment', 'strategy', 'agenda', 'takeaway', 'allocation']
  },
  {
    id: 3, type: 'brief', title: 'Q1业绩简报',
    content: `Q1 Performance Summary

Revenue: $2.4M (+15% YoY)
Customer Acquisition: 1,200 new accounts
Churn Rate: 3.2% (-0.8% from Q4)
NPS Score: 72 (+5 from Q4)

Key Highlights:
- Enterprise segment grew 28% driven by strategic partnerships
- Product adoption rate increased to 68%
- Customer support response time improved by 35%

Areas for Improvement:
- Mid-market conversion rate remains below target
- Onboarding completion rate needs optimization`,
    keyWords: ['revenue', 'acquisition', 'churn', 'adoption', 'optimization']
  },
  {
    id: 4, type: 'news', title: 'AI行业动态',
    content: `AI Adoption Accelerates in Enterprise Sector

A recent survey by Gartner reveals that 65% of enterprises have deployed at least one AI solution in their operations, up from 42% last year. The most common use cases include customer service automation, data analytics, and process optimization.

However, challenges remain. Companies cite data privacy concerns (58%), lack of skilled talent (45%), and integration complexity (39%) as the top barriers to broader AI adoption.

Industry experts recommend a phased approach: start with low-risk pilot projects, build internal capabilities, and scale gradually based on measurable outcomes.`,
    keyWords: ['deploy', 'automation', 'analytics', 'privacy', 'integration']
  },
]

const filteredArticles = ref(articles)
const currentArticle = ref(articles[0])
const showTranslation = ref(false)

function selectArticle(a) {
  currentArticle.value = a
  showTranslation.value = false
}

function speakWord(word) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(word)
  u.lang = 'en-US'
  window.speechSynthesis.speak(u)
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <button class="back-btn" @click="router.push('/skills')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span class="page-title">职场阅读库</span>
    </div>

    <div class="type-tabs">
      <button v-for="t in types" :key="t.id" :class="['tab', { active: activeType === t.id }]" @click="activeType = t.id">
        {{ t.icon }} {{ t.name }}
      </button>
    </div>

    <div class="article-list">
      <div v-for="a in articles.filter(a => a.type === activeType)" :key="a.id" :class="['article-item', { active: currentArticle.id === a.id }]" @click="selectArticle(a)">
        <div class="article-title">{{ a.title }}</div>
        <div class="article-keywords">
          <span v-for="kw in a.keyWords.slice(0, 3)" :key="kw" class="kw-tag" @click.stop="speakWord(kw)">{{ kw }}</span>
        </div>
      </div>
    </div>

    <div v-if="currentArticle" class="article-content card">
      <div class="ac-title">{{ currentArticle.title }}</div>
      <pre class="ac-text">{{ currentArticle.content }}</pre>
      <div class="ac-words">
        <span class="section-label">关键词</span>
        <div class="kw-list">
          <span v-for="kw in currentArticle.keyWords" :key="kw" class="kw-tag" @click="speakWord(kw)">{{ kw }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.back-btn { background: none; border: none; cursor: pointer; color: var(--text-secondary); display: flex; align-items: center; }
.type-tabs { display: flex; gap: 6px; padding: 0 20px; overflow-x: auto; margin-bottom: 16px; }
.type-tabs::-webkit-scrollbar { display: none; }
.tab { padding: 6px 14px; border-radius: var(--radius-full); background: var(--bg-secondary); border: none; cursor: pointer; font-size: 13px; color: var(--text-secondary); white-space: nowrap; transition: var(--transition); }
.tab.active { background: var(--primary); color: white; }

.article-list { padding: 0 20px; margin-bottom: 16px; }
.article-item { background: var(--bg-card); border-radius: var(--radius-md); padding: 12px; margin-bottom: 8px; box-shadow: var(--shadow-sm); cursor: pointer; transition: var(--transition); border: 1.5px solid transparent; }
.article-item.active { border-color: var(--primary); }
.article-title { font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 6px; }
.article-keywords { display: flex; gap: 4px; flex-wrap: wrap; }
.kw-tag { padding: 2px 8px; border-radius: var(--radius-full); background: var(--primary-lighter); color: var(--primary-dark); font-size: 11px; cursor: pointer; }

.article-content { margin-top: 8px; }
.ac-title { font-size: 17px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px; }
.ac-text { font-size: 14px; line-height: 1.7; color: var(--text-primary); white-space: pre-wrap; font-family: inherit; margin-bottom: 16px; }
.ac-words { border-top: 1px solid var(--border); padding-top: 12px; }
.section-label { font-size: 13px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px; display: block; }
.kw-list { display: flex; gap: 6px; flex-wrap: wrap; }
</style>
