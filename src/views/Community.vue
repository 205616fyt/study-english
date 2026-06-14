<script setup>
import { ref } from 'vue'

const activeTab = ref('sharing')

const tabs = [
  { id: 'sharing', name: '经验分享', icon: '💡' },
  { id: 'partner', name: '口语搭子', icon: '🤝' },
  { id: 'topic', name: '每日话题', icon: '💬' },
]

const posts = [
  { id: 1, author: 'Alex', avatar: 'A', level: '资深职员', time: '2小时前', content: '分享一个超实用的邮件开头句式：I hope this email finds you well. 比单纯的Dear更自然，适用于大多数商务场景。', likes: 24, comments: 8 },
  { id: 2, author: 'Lisa', avatar: 'L', level: '职场新人', time: '5小时前', content: '今天用了"I wanted to circle back on..."来跟进之前的事情，感觉比直接问"any update?"专业多了！', likes: 18, comments: 5 },
  { id: 3, author: 'Mike', avatar: 'M', level: '进阶人群', time: '1天前', content: '在国外出差时发现，"I\'ll get back to you on that"比"I don\'t know"好用太多，既争取了思考时间又不失专业。', likes: 42, comments: 15 },
  { id: 4, author: 'Sarah', avatar: 'S', level: '资深职员', time: '2天前', content: '推荐一个学习资源：Harvard Business Review的podcast，既练听力又能学到最新商业概念。', likes: 35, comments: 12 },
]

const dailyTopic = {
  question: 'How do you handle a situation where you disagree with your manager\'s decision?',
  zh: '当你不同意经理的决定时，你会如何处理？',
  replies: [
    { author: 'Tom', content: 'I would schedule a 1-on-1 meeting and present my concerns with data.' },
    { author: 'Jenny', content: 'I prefer to ask clarifying questions first to understand their reasoning.' },
  ]
}

const partners = [
  { id: 1, name: 'David', level: '进阶', industry: '科技', interest: '技术谈判', online: true },
  { id: 2, name: 'Emma', level: '中级', industry: '金融', interest: '邮件写作', online: true },
  { id: 3, name: 'James', level: '进阶', industry: '咨询', interest: '案例面试', online: false },
  { id: 4, name: 'Sophie', level: '中级', industry: '医疗', interest: '学术报告', online: false },
]
</script>

<template>
  <div class="page">
    <div class="page-header">
      <span class="page-title">交流圈</span>
    </div>

    <div class="tab-bar">
      <button v-for="t in tabs" :key="t.id" :class="['tab', { active: activeTab === t.id }]" @click="activeTab = t.id">
        {{ t.icon }} {{ t.name }}
      </button>
    </div>

    <!-- Sharing -->
    <div v-if="activeTab === 'sharing'" class="post-list">
      <div v-for="p in posts" :key="p.id" class="post-card fade-in-up">
        <div class="post-header">
          <div class="post-avatar">{{ p.avatar }}</div>
          <div class="post-author-info">
            <span class="post-author">{{ p.author }}</span>
            <span class="post-level">{{ p.level }}</span>
          </div>
          <span class="post-time">{{ p.time }}</span>
        </div>
        <div class="post-content">{{ p.content }}</div>
        <div class="post-footer">
          <span class="post-action">👍 {{ p.likes }}</span>
          <span class="post-action">💬 {{ p.comments }}</span>
        </div>
      </div>
    </div>

    <!-- Partner -->
    <div v-if="activeTab === 'partner'" class="partner-list">
      <div class="partner-intro">自愿匹配口语练习伙伴，无强制要求</div>
      <div v-for="p in partners" :key="p.id" class="partner-card fade-in-up">
        <div class="partner-avatar" :class="{ online: p.online }">{{ p.name[0] }}</div>
        <div class="partner-info">
          <div class="partner-name">{{ p.name }} <span class="partner-badge">{{ p.level }}</span></div>
          <div class="partner-detail">{{ p.industry }} · {{ p.interest }}</div>
        </div>
        <button class="btn btn-outline" style="padding: 4px 12px; font-size: 12px;">匹配</button>
      </div>
    </div>

    <!-- Daily Topic -->
    <div v-if="activeTab === 'topic'" class="topic-area">
      <div class="daily-card card fade-in-up">
        <div class="daily-label">🗓️ 今日话题</div>
        <div class="daily-question">{{ dailyTopic.question }}</div>
        <div class="daily-zh">{{ dailyTopic.zh }}</div>
      </div>

      <div class="section-title">热门回答</div>
      <div v-for="(r, i) in dailyTopic.replies" :key="i" class="reply-card card">
        <div class="reply-author">{{ r.author }}</div>
        <div class="reply-content">{{ r.content }}</div>
      </div>

      <div class="reply-input-area">
        <input class="reply-input" placeholder="用英语分享你的看法..." />
        <button class="btn btn-primary" style="padding: 8px 16px;">发表</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tab-bar { display: flex; gap: 8px; padding: 0 20px; margin-bottom: 16px; }
.tab { padding: 8px 16px; border-radius: var(--radius-full); background: var(--bg-secondary); border: none; cursor: pointer; font-size: 13px; color: var(--text-secondary); transition: var(--transition); }
.tab.active { background: var(--primary); color: white; }

.post-list { padding: 0 20px; }
.post-card { background: var(--bg-card); border-radius: var(--radius-md); padding: 14px; margin-bottom: 10px; box-shadow: var(--shadow-sm); }
.post-header { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.post-avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 14px; }
.post-author-info { flex: 1; }
.post-author { font-weight: 600; font-size: 14px; color: var(--text-primary); }
.post-level { font-size: 11px; color: var(--text-tertiary); margin-left: 4px; }
.post-time { font-size: 12px; color: var(--text-tertiary); }
.post-content { font-size: 14px; line-height: 1.6; color: var(--text-primary); margin-bottom: 8px; }
.post-footer { display: flex; gap: 16px; }
.post-action { font-size: 13px; color: var(--text-tertiary); cursor: pointer; }

.partner-intro { padding: 0 20px; font-size: 13px; color: var(--text-tertiary); margin-bottom: 12px; }
.partner-list { padding: 0 20px; }
.partner-card { display: flex; align-items: center; gap: 12px; background: var(--bg-card); border-radius: var(--radius-md); padding: 12px; margin-bottom: 10px; box-shadow: var(--shadow-sm); }
.partner-avatar { width: 40px; height: 40px; border-radius: 50%; background: var(--accent-purple); color: white; display: flex; align-items: center; justify-content: center; font-weight: 600; position: relative; }
.partner-avatar.online::after { content: ''; position: absolute; bottom: 0; right: 0; width: 10px; height: 10px; border-radius: 50%; background: var(--accent-green); border: 2px solid var(--bg-card); }
.partner-info { flex: 1; }
.partner-name { font-weight: 600; font-size: 14px; color: var(--text-primary); }
.partner-badge { font-size: 11px; color: var(--primary); background: var(--primary-lighter); padding: 1px 6px; border-radius: var(--radius-full); margin-left: 4px; }
.partner-detail { font-size: 12px; color: var(--text-tertiary); margin-top: 2px; }

.topic-area { padding: 0 20px; }
.daily-card { padding: 20px; }
.daily-label { font-size: 13px; color: var(--accent-orange); font-weight: 600; margin-bottom: 8px; }
.daily-question { font-size: 16px; font-weight: 600; color: var(--text-primary); line-height: 1.5; margin-bottom: 6px; }
.daily-zh { font-size: 14px; color: var(--text-tertiary); }
.reply-card { padding: 12px; margin-top: 8px; }
.reply-author { font-size: 13px; font-weight: 600; color: var(--primary); margin-bottom: 4px; }
.reply-content { font-size: 14px; color: var(--text-primary); line-height: 1.5; }
.reply-input-area { display: flex; gap: 8px; margin-top: 16px; }
.reply-input { flex: 1; padding: 10px 16px; border-radius: var(--radius-full); border: 1.5px solid var(--border); background: var(--bg-card); font-size: 14px; color: var(--text-primary); outline: none; }
.reply-input:focus { border-color: var(--primary); }
</style>
