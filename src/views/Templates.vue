<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeType = ref('email')

const types = [
  { id: 'email', name: '邮件模板', icon: '📧' },
  { id: 'report', name: '报告模板', icon: '📊' },
  { id: 'resume', name: '简历模板', icon: '📄' },
  { id: 'minutes', name: '纪要模板', icon: '📝' },
]

const templates = [
  {
    id: 1, type: 'email', title: '项目延期通知', formality: 'formal',
    content: `Subject: Project Timeline Update - [Project Name]

Dear [Stakeholder Name],

I am writing to inform you of a necessary adjustment to the project timeline for [Project Name].

Due to [reason for delay], the delivery date for [Phase/Milestone] will be revised from [Original Date] to [New Date].

Revised Schedule:
• [Milestone 1]: [New Date]
• [Milestone 2]: [New Date]
• [Final Delivery]: [New Date]

We are taking the following steps to minimize the impact:
1. [Mitigation Action 1]
2. [Mitigation Action 2]

I apologize for any inconvenience this may cause. Please don't hesitate to reach out if you have any questions or concerns.

Best regards,
[Your Name]
[Your Title]`
  },
  {
    id: 2, type: 'email', title: '会议邀请', formality: 'neutral',
    content: `Subject: Meeting Invitation - [Topic]

Hi [Name],

I'd like to invite you to a meeting to discuss [topic/purpose].

Meeting Details:
• Date: [Date]
• Time: [Time] [Timezone]
• Location: [Room/Zoom Link]
• Duration: [X] minutes

Agenda:
1. [Agenda Item 1]
2. [Agenda Item 2]
3. [Agenda Item 3]

Please let me know if this time works for you, or suggest an alternative.

Looking forward to our discussion.

Best,
[Your Name]`
  },
  {
    id: 3, type: 'email', title: '感谢邮件', formality: 'neutral',
    content: `Subject: Thank You - [Occasion]

Dear [Name],

Thank you so much for [specific reason]. Your [contribution/help/support] was invaluable in [outcome/achievement].

I particularly appreciated [specific detail]. It made a real difference in [impact].

I look forward to [future collaboration/next steps].

Warm regards,
[Your Name]`
  },
  {
    id: 4, type: 'report', title: '周报模板', formality: 'formal',
    content: `Weekly Status Report
Week of: [Date]
Prepared by: [Name]

1. Key Accomplishments
   • [Accomplishment 1]
   • [Accomplishment 2]

2. Work in Progress
   • [Task 1] - [Status] - [Expected Completion]
   • [Task 2] - [Status] - [Expected Completion]

3. Blockers & Risks
   • [Blocker 1] - [Mitigation Plan]
   • [Risk 1] - [Contingency Plan]

4. Upcoming Priorities
   • [Priority 1]
   • [Priority 2]

5. Action Items
   • [ ] [Action Item] - Owner: [Name] - Due: [Date]`
  },
  {
    id: 5, type: 'minutes', title: '会议纪要', formality: 'formal',
    content: `Meeting Minutes

Date: [Date] | Time: [Start Time] - [End Time]
Location: [Room/Virtual Platform]
Facilitator: [Name] | Note Taker: [Name]

Attendees: [List of attendees]
Absent: [List of absentees]

1. Opening
   • Meeting called to order at [Time]

2. Agenda Items
   a) [Topic 1]
      - Discussion: [Key points]
      - Decision: [Decision made]

   b) [Topic 2]
      - Discussion: [Key points]
      - Decision: [Decision made]

3. Action Items
   | Action | Owner | Due Date | Status |
   |--------|-------|----------|--------|
   | [Action] | [Name] | [Date] | Open |

4. Next Meeting
   • Date: [Date] | Time: [Time]

5. Adjournment
   • Meeting adjourned at [Time]`
  },
  {
    id: 6, type: 'resume', title: '英文简历', formality: 'formal',
    content: `[FULL NAME]
[Email] | [Phone] | [LinkedIn URL] | [City, State]

PROFESSIONAL SUMMARY
[2-3 sentences highlighting your expertise, years of experience, and key achievements]

WORK EXPERIENCE

[Company Name] | [Job Title]
[Start Date] - Present | [City, State]
• [Achievement with quantifiable result]
• [Achievement with quantifiable result]
• [Achievement with quantifiable result]

[Company Name] | [Job Title]
[Start Date] - [End Date] | [City, State]
• [Achievement with quantifiable result]
• [Achievement with quantifiable result]

EDUCATION
[Degree] | [University Name] | [Graduation Year]

SKILLS
• Technical: [List skills]
• Languages: [List languages]
• Certifications: [List certifications]`
  },
]

const filteredTemplates = ref(templates)
const expandedId = ref(null)

function toggleExpand(id) {
  expandedId.value = expandedId.value === id ? null : id
}

function copyTemplate(content) {
  navigator.clipboard?.writeText(content)
}

const formalityLabel = { formal: '正式', neutral: '中性', casual: '非正式' }
</script>

<template>
  <div class="page">
    <div class="page-header">
      <button class="back-btn" @click="router.push('/toolbox')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span class="page-title">文书模板中心</span>
    </div>

    <div class="type-tabs">
      <button v-for="t in types" :key="t.id" :class="['tab', { active: activeType === t.id }]" @click="activeType = t.id">
        {{ t.icon }} {{ t.name }}
      </button>
    </div>

    <div class="template-list">
      <div v-for="t in templates.filter(t => t.type === activeType)" :key="t.id" class="template-item">
        <div class="ti-header" @click="toggleExpand(t.id)">
          <div class="ti-title">{{ t.title }}</div>
          <span class="formality-badge">{{ formalityLabel[t.formality] }}</span>
          <svg :style="{ transform: expandedId === t.id ? 'rotate(90deg)' : '' }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16" style="transition: transform 0.2s; flex-shrink: 0;"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
        <div v-if="expandedId === t.id" class="ti-content fade-in-up">
          <pre class="ti-text">{{ t.content }}</pre>
          <button class="btn btn-primary" style="width: 100%; margin-top: 10px;" @click="copyTemplate(t.content)">📋 复制模板</button>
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

.template-list { padding: 0 20px; }
.template-item { background: var(--bg-card); border-radius: var(--radius-md); margin-bottom: 10px; box-shadow: var(--shadow-sm); overflow: hidden; }
.ti-header { display: flex; align-items: center; gap: 8px; padding: 14px; cursor: pointer; }
.ti-title { flex: 1; font-weight: 600; font-size: 14px; color: var(--text-primary); }
.formality-badge { padding: 2px 8px; border-radius: var(--radius-full); background: var(--primary-lighter); color: var(--primary-dark); font-size: 11px; }
.ti-content { padding: 0 14px 14px; }
.ti-text { font-size: 13px; line-height: 1.6; color: var(--text-secondary); white-space: pre-wrap; font-family: inherit; background: var(--bg-secondary); padding: 12px; border-radius: var(--radius-sm); }
</style>
