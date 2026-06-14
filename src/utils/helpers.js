import { ref, watch } from 'vue'

const STORAGE_PREFIX = 'welearn_'

export function useLocalStorage(key, defaultValue) {
  const stored = localStorage.getItem(STORAGE_PREFIX + key)
  const data = ref(stored ? JSON.parse(stored) : defaultValue)

  watch(data, (val) => {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(val))
  }, { deep: true })

  return data
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function shuffleArray(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function parseAIJSON(text) {
  try {
    const match = text.match(/\{[\s\S]*\}/)
    if (match) return JSON.parse(match[0])
  } catch {}
  return null
}

const sceneCategories = [
  { id: 'daily', name: '日常沟通', icon: '💬', stories: 20 },
  { id: 'email', name: '邮件写作', icon: '📧', stories: 20 },
  { id: 'meeting', name: '会议表达', icon: '📋', stories: 20 },
  { id: 'client', name: '客户沟通', icon: '🤝', stories: 20 },
  { id: 'industry', name: '行业专属', icon: '🏢', stories: 20 }
]

const industryList = [
  '科技/互联网', '金融/银行', '制造业', '医疗/制药', '咨询', '教育', '零售/电商', '物流/供应链'
]

const workplaceWords = {
  daily: [
    { word: 'follow up', phonetic: '/ˈfɒləʊ ʌp/', collocation: 'follow up on the action items', chinglish: '❌ "follow up this" → ✅ "follow up on this"' },
    { word: 'deadline', phonetic: '/ˈdedlaɪn/', collocation: 'meet the deadline / push back the deadline', chinglish: '❌ "deadline is tight" → ✅ "tight deadline"' },
    { word: 'escalate', phonetic: '/ˈeskəleɪt/', collocation: 'escalate the issue to management', chinglish: '❌ "escalate to my boss" → ✅ "escalate the issue to my manager"' },
    { word: 'touch base', phonetic: '/tʌtʃ beɪs/', collocation: 'touch base on the project status', chinglish: '❌ "touch base about" → ✅ "touch base on"' },
    { word: 'wrap up', phonetic: '/ræp ʌp/', collocation: 'wrap up the meeting / wrap up the project', chinglish: '❌ "wrap up it" → ✅ "wrap it up"' },
    { word: 'onboard', phonetic: '/ˈɒnbɔːd/', collocation: 'onboard new employees / onboard clients', chinglish: '❌ "onboard to the team" → ✅ "onboard new team members"' },
    { word: 'sync', phonetic: '/sɪŋk/', collocation: 'sync up on the latest changes', chinglish: '❌ "sync each other" → ✅ "sync up with each other"' },
    { word: 'align', phonetic: '/əˈlaɪn/', collocation: 'align on the strategy / align expectations', chinglish: '❌ "align with each other" → ✅ "align on the approach"' },
    { word: 'loop in', phonetic: '/luːp ɪn/', collocation: 'loop in the stakeholders', chinglish: '❌ "loop in to someone" → ✅ "loop someone in"' },
    { word: 'catch up', phonetic: '/kætʃ ʌp/', collocation: 'catch up on emails / catch up with the team', chinglish: '❌ "catch up the work" → ✅ "catch up on work"' }
  ],
  email: [
    { word: 'regarding', phonetic: '/rɪˈɡɑːdɪŋ/', collocation: 'regarding your inquiry', chinglish: '❌ "regarding about" → ✅ "regarding"' },
    { word: 'attach', phonetic: '/əˈtætʃ/', collocation: 'please find attached', chinglish: '❌ "I attach the file" → ✅ "Please find the file attached"' },
    { word: 'forward', phonetic: '/ˈfɔːwəd/', collocation: 'forward the email to the team', chinglish: '❌ "forward to you the email" → ✅ "forward the email to you"' },
    { word: 'confirm', phonetic: '/kənˈfɜːm/', collocation: 'confirm receipt / confirm the schedule', chinglish: '❌ "I want to confirm that" → ✅ "I\'d like to confirm that"' },
    { word: 'apologize', phonetic: '/əˈpɒlədʒaɪz/', collocation: 'apologize for the delay', chinglish: '❌ "apologize the inconvenience" → ✅ "apologize for the inconvenience"' }
  ],
  meeting: [
    { word: 'agenda', phonetic: '/əˈdʒendə/', collocation: 'set the agenda / stick to the agenda', chinglish: '❌ "meeting agenda" is OK, but "agenda items" is more precise' },
    { word: 'minutes', phonetic: '/ˈmɪnɪts/', collocation: 'take the minutes / distribute the minutes', chinglish: '❌ "meeting minutes" is correct, not "meeting records"' },
    { word: 'facilitate', phonetic: '/fəˈsɪlɪteɪt/', collocation: 'facilitate the discussion', chinglish: '❌ "facilitate us to discuss" → ✅ "facilitate the discussion"' },
    { word: 'consensus', phonetic: '/kənˈsensəs/', collocation: 'reach a consensus', chinglish: '❌ "reach consensus" (usually needs "a")' },
    { word: 'action item', phonetic: '/ˈækʃn ˈaɪtəm/', collocation: 'assign action items / complete action items', chinglish: '❌ "action items" not "action points"' }
  ],
  client: [
    { word: 'proposal', phonetic: '/prəˈpəʊzl/', collocation: 'submit a proposal / review the proposal', chinglish: '❌ "make a proposal" → ✅ "submit a proposal"' },
    { word: 'negotiate', phonetic: '/nɪˈɡəʊʃieɪt/', collocation: 'negotiate the terms / negotiate a deal', chinglish: '❌ "negotiate with the price" → ✅ "negotiate the price"' },
    { word: 'deliverable', phonetic: '/dɪˈlɪvərəbl/', collocation: 'define the deliverables', chinglish: '❌ "deliverables" is countable, not "deliverable"' },
    { word: 'stakeholder', phonetic: '/ˈsteɪkˌhəʊldə/', collocation: 'engage stakeholders / update stakeholders', chinglish: '❌ "stakeholders" is more common than "stakeholder"' },
    { word: 'feedback', phonetic: '/ˈfiːdbæk/', collocation: 'provide feedback / incorporate feedback', chinglish: '❌ "feedbacks" → ✅ "feedback" (uncountable)' }
  ],
  industry: [
    { word: 'scalable', phonetic: '/ˈskeɪləbl/', collocation: 'scalable solution / scalable architecture', chinglish: '❌ "scale up the business" → ✅ "scale the business"' },
    { word: 'benchmark', phonetic: '/ˈbentʃmɑːk/', collocation: 'benchmark against competitors', chinglish: '❌ "benchmark the industry" → ✅ "benchmark against industry standards"' },
    { word: 'ROI', phonetic: '/ɑːr əʊ aɪ/', collocation: 'calculate ROI / maximize ROI', chinglish: '❌ "ROI rate" → ✅ just "ROI"' },
    { word: 'compliance', phonetic: '/kəmˈplaɪəns/', collocation: 'ensure compliance / compliance requirements', chinglish: '❌ "do compliance" → ✅ "ensure compliance"' },
    { word: 'leverage', phonetic: '/ˈliːvərɪdʒ/', collocation: 'leverage our expertise / leverage technology', chinglish: '❌ "leverage to do" → ✅ "leverage something to achieve"' }
  ]
}

const storyBank = {
  daily: [
    { sentences: ["Lisa forgot to follow up with the client last week.", "The project deadline is tomorrow, but we haven't got the approval yet.", "She has to escalate the issue to her manager immediately."], words: ['follow up', 'deadline', 'escalate'], translation: "Lisa上周忘记跟进了客户。项目明天就是截止日，但还没有获得批准。她必须立即将问题上报给经理。" },
    { sentences: ["Tom needs to sync up with the design team before the launch.", "Let's touch base on Friday to align our plans.", "We should loop in Sarah from marketing."], words: ['sync', 'touch base', 'loop in'], translation: "Tom需要在发布前与设计团队同步。我们周五碰个头来对齐计划。我们应该把市场部的Sarah也拉进来。" },
    { sentences: ["Can we wrap up this discussion by 3 PM?", "I need to catch up on emails after the meeting.", "Let's onboard the new team member next Monday."], words: ['wrap up', 'catch up', 'onboard'], translation: "我们能在3点前结束讨论吗？会后我需要处理积压的邮件。我们下周一给新成员做入职吧。" },
    { sentences: ["The client wants to align on the project timeline.", "We need to follow up on the pending approval.", "Let me escalate this to the senior management."], words: ['align', 'follow up', 'escalate'], translation: "客户想就项目时间线达成一致。我们需要跟进待批的申请。让我把这个上报给高层管理。" },
    { sentences: ["Please touch base with the vendor about the delivery date.", "We should sync on the Q3 priorities this week.", "Don't forget to loop in the legal team."], words: ['touch base', 'sync', 'loop in'], translation: "请与供应商确认交货日期。我们这周应该同步一下Q3的优先事项。别忘了抄送法务团队。" },
    { sentences: ["I'll follow up with HR about the onboarding schedule.", "Let's wrap up the call and send a summary.", "She needs to catch up on the training materials."], words: ['follow up', 'wrap up', 'catch up'], translation: "我会跟进HR关于入职日程。我们结束通话后发个总结吧。她需要补上培训材料。" },
    { sentences: ["The deadline has been pushed back to next Friday.", "Can you align with the finance team on the budget?", "We need to escalate the resource issue."], words: ['deadline', 'align', 'escalate'], translation: "截止日期推迟到了下周五。你能和财务团队对齐预算吗？我们需要上报资源问题。" },
    { sentences: ["Let me onboard you to the new project management tool.", "I'll sync with the team and get back to you.", "We should wrap up the sprint review."], words: ['onboard', 'sync', 'wrap up'], translation: "让我带你熟悉新的项目管理工具。我会和团队同步后回复你。我们应该结束冲刺回顾了。" },
    { sentences: ["She forgot to loop in the key stakeholders.", "Can we touch base after the client call?", "The manager asked us to align on next steps."], words: ['loop in', 'touch base', 'align'], translation: "她忘了通知关键利益相关者。我们客户电话后再碰一下？经理让我们就下一步行动达成一致。" },
    { sentences: ["We need to catch up on the missed deliverables.", "Please follow up with the vendor by end of day.", "The issue was escalated to the VP level."], words: ['catch up', 'follow up', 'escalate'], translation: "我们需要补上遗漏的交付物。请在今天结束前跟催供应商。问题已经上报到副总裁级别了。" },
    { sentences: ["Let's align on the communication protocol first.", "I'll onboard the client to our platform next week.", "We should touch base before the board meeting."], words: ['align', 'onboard', 'touch base'], translation: "我们先就沟通协议达成一致。我下周会引导客户使用我们的平台。我们应该在董事会之前碰个头。" },
    { sentences: ["The team needs to sync on the release plan.", "Don't forget to follow up on the contract renewal.", "We'll wrap up the onboarding process this week."], words: ['sync', 'follow up', 'wrap up'], translation: "团队需要同步发布计划。别忘了跟进合同续签。我们这周会完成入职流程。" },
    { sentences: ["Can you escalate the technical blocker?", "She's catching up on the backlog of tasks.", "Let me loop in the product manager."], words: ['escalate', 'catch up', 'loop in'], translation: "你能上报这个技术阻碍吗？她正在处理积压的任务。让我把产品经理也拉进来。" },
    { sentences: ["We need to align expectations with the client.", "The deadline for the proposal is next Monday.", "I'll touch base with you after the standup."], words: ['align', 'deadline', 'touch base'], translation: "我们需要与客户对齐期望。提案的截止日期是下周一。站会后我会和你碰一下。" },
    { sentences: ["Let's sync up before presenting to the board.", "She escalated the compliance issue immediately.", "Can you wrap up the documentation by Friday?"], words: ['sync', 'escalate', 'wrap up'], translation: "我们在向董事会汇报前先同步一下。她立即上报了合规问题。你能在周五前完成文档吗？" },
    { sentences: ["The new hire needs to catch up quickly.", "I'll follow up with the recruiter tomorrow.", "Please loop in the compliance team on this."], words: ['catch up', 'follow up', 'loop in'], translation: "新员工需要快速赶上进度。我明天会跟进招聘人员。请把合规团队也加进来。" },
    { sentences: ["We should align on the meeting agenda first.", "Let's onboard the new vendor this week.", "He needs to wrap up the quarterly report."], words: ['align', 'onboard', 'wrap up'], translation: "我们应该先对齐会议议程。我们这周接入新供应商。他需要完成季度报告。" },
    { sentences: ["Can you sync with engineering on the timeline?", "The deadline for sign-off is approaching.", "We need to escalate the budget constraint."], words: ['sync', 'deadline', 'escalate'], translation: "你能和工程团队同步时间线吗？签署截止日期临近了。我们需要上报预算限制问题。" },
    { sentences: ["I'll touch base with the regional team later.", "She's trying to catch up after her vacation.", "Let's wrap up with clear action items."], words: ['touch base', 'catch up', 'wrap up'], translation: "我稍后和区域团队碰一下。她正在假期后赶进度。我们以明确的行动项结束吧。" },
    { sentences: ["Please follow up on the pending invoice.", "We should loop in the CFO on this matter.", "The team needs to align on the strategy."], words: ['follow up', 'loop in', 'align'], translation: "请跟进待处理的发票。我们应该让CFO也参与这件事。团队需要就战略达成一致。" }
  ],
  email: [
    { sentences: ["Regarding your inquiry about the pricing, please find attached the updated quotation.", "I apologize for the delay in getting back to you.", "Please confirm receipt of this email."], words: ['regarding', 'attach', 'confirm'], translation: "关于您对价格的询价，请查看附件中的更新报价。对于回复延迟，我深表歉意。请确认收到此邮件。" },
    { sentences: ["I'm forwarding the client's feedback for your review.", "We need to confirm the meeting schedule by Friday.", "Please find attached the revised contract."], words: ['forward', 'confirm', 'attach'], translation: "我转发客户的反馈供您审阅。我们需要在周五前确认会议日程。请查收修改后的合同。" },
    { sentences: ["Regarding the project timeline, we'd like to propose a two-week extension.", "I apologize for any inconvenience this may cause.", "Please confirm if this works for your team."], words: ['regarding', 'apologize', 'confirm'], translation: "关于项目时间线，我们想提议延长两周。对于可能造成的不便，我们深表歉意。请确认这是否适合您的团队。" },
    { sentences: ["Please find attached the meeting minutes from yesterday.", "I'll forward the technical specifications to the team.", "We need to confirm the delivery address."], words: ['attach', 'forward', 'confirm'], translation: "请查收昨天的会议纪要。我会把技术规格转发给团队。我们需要确认送货地址。" },
    { sentences: ["Regarding the contract renewal, our legal team has reviewed the terms.", "I apologize for the confusion in the previous email.", "Please confirm your availability for next week's call."], words: ['regarding', 'apologize', 'confirm'], translation: "关于合同续签，我们的法务团队已审阅了条款。对于上一封邮件中的混淆，我深表歉意。请确认您下周电话会议的时间。" },
    { sentences: ["I'm writing to follow up on the proposal we sent last week.", "Please find attached the supporting documents.", "We look forward to your confirmation."], words: ['follow up', 'attach', 'confirm'], translation: "我写信是想跟进我们上周发送的提案。请查收支持文件。期待您的确认。" },
    { sentences: ["Regarding the budget revision, I'll forward the CFO's comments.", "We apologize for the oversight in the previous version.", "Please confirm the updated figures."], words: ['regarding', 'apologize', 'confirm'], translation: "关于预算修订，我会转发CFO的意见。对于前一版本中的疏忽，我们深表歉意。请确认更新后的数字。" },
    { sentences: ["I've attached the Q3 performance report for your reference.", "Please forward this to anyone I may have missed.", "I'd like to confirm our appointment for Thursday."], words: ['attach', 'forward', 'confirm'], translation: "我附上了Q3绩效报告供您参考。请将此转发给可能遗漏的任何人。我想确认我们周四的预约。" },
    { sentences: ["Regarding the system upgrade, we need to schedule a brief meeting.", "I apologize for the short notice.", "Please find attached the rollout plan."], words: ['regarding', 'apologize', 'attach'], translation: "关于系统升级，我们需要安排一个简短的会议。对于临时通知，我深表歉意。请查收推广计划。" },
    { sentences: ["Could you forward me the client's latest requirements?", "Regarding the deadline, we need an extension.", "I'd like to confirm the attendees for the workshop."], words: ['forward', 'regarding', 'confirm'], translation: "你能把客户最新的需求转发给我吗？关于截止日期，我们需要延期。我想确认研讨会的参会人员。" },
    { sentences: ["Please find attached the invoice for last month's services.", "I apologize for the billing error.", "We need to confirm the payment terms."], words: ['attach', 'apologize', 'confirm'], translation: "请查收上个月服务的发票。对于账单错误，我深表歉意。我们需要确认付款条款。" },
    { sentences: ["Regarding the partnership opportunity, I've attached our company profile.", "Please forward this to your business development team.", "I'd like to confirm our call for Monday at 10 AM."], words: ['regarding', 'forward', 'confirm'], translation: "关于合作机会，我附上了我们的公司简介。请将此转发给您的商务拓展团队。我想确认我们周一上午10点的通话。" },
    { sentences: ["I'm forwarding the market research findings for your review.", "We apologize for the delay in delivering the report.", "Please confirm if the analysis meets your expectations."], words: ['forward', 'apologize', 'confirm'], translation: "我转发市场调研结果供您审阅。对于报告交付延迟，我们深表歉意。请确认分析是否符合您的预期。" },
    { sentences: ["Regarding the onboarding process, please find attached the checklist.", "I apologize for not copying you on the earlier thread.", "We need to confirm the start date for the new hire."], words: ['regarding', 'apologize', 'confirm'], translation: "关于入职流程，请查收附件中的清单。对于没有在之前的邮件中抄送您，我深表歉意。我们需要确认新员工的入职日期。" },
    { sentences: ["Please forward any feedback from the stakeholders.", "I've attached the revised project timeline.", "Regarding the budget, we need to discuss the allocation."], words: ['forward', 'attach', 'regarding'], translation: "请转发利益相关者的任何反馈。我附上了修改后的项目时间线。关于预算，我们需要讨论分配方案。" },
    { sentences: ["We apologize for the technical glitch during the demo.", "Please find attached the corrected financial model.", "I'd like to confirm the venue for the offsite meeting."], words: ['apologize', 'attach', 'confirm'], translation: "对于演示期间的技术故障，我们深表歉意。请查收修正后的财务模型。我想确认外部会议的地点。" },
    { sentences: ["Regarding the compliance audit, please forward all relevant documents.", "I apologize for the late response.", "Please confirm your understanding of the new policy."], words: ['regarding', 'apologize', 'confirm'], translation: "关于合规审计，请转发所有相关文件。对于回复迟延，我深表歉意。请确认您对新政策的理解。" },
    { sentences: ["I've attached the draft agreement for your review.", "Please forward any redlines by Wednesday.", "Regarding the terms, we're open to negotiation."], words: ['attach', 'forward', 'regarding'], translation: "我附上了协议草案供您审阅。请在周三前转发任何修改意见。关于条款，我们愿意协商。" },
    { sentences: ["We apologize for the inconvenience caused by the service disruption.", "Please find attached the incident report.", "I'd like to confirm the next steps for resolution."], words: ['apologize', 'attach', 'confirm'], translation: "对于服务中断造成的不便，我们深表歉意。请查收事故报告。我想确认解决问题的下一步措施。" },
    { sentences: ["Regarding the team retreat, please forward your suggestions.", "I've attached the proposed agenda.", "We need to confirm the headcount by Friday."], words: ['regarding', 'forward', 'confirm'], translation: "关于团队建设活动，请转发您的建议。我附上了拟定的议程。我们需要在周五前确认人数。" }
  ],
  meeting: [
    { sentences: ["Let's stick to the agenda and cover all action items.", "I'll take the minutes and distribute them after the meeting.", "Can you facilitate the breakout session?"], words: ['agenda', 'minutes', 'facilitate'], translation: "我们按议程来，把所有行动项都过一遍。我来做会议记录，会后分发。你能主持分组讨论吗？" },
    { sentences: ["We need to reach a consensus on the project scope.", "Each team lead should report on their action items.", "Let's facilitate the discussion to stay on track."], words: ['consensus', 'action item', 'facilitate'], translation: "我们需要就项目范围达成共识。每个团队负责人应汇报行动项。让我们推动讨论保持在正轨上。" },
    { sentences: ["The agenda includes three key topics today.", "Who will take the minutes for this session?", "We need consensus before moving forward."], words: ['agenda', 'minutes', 'consensus'], translation: "今天的议程包括三个关键主题。谁来记录本次会议？我们在推进前需要达成共识。" },
    { sentences: ["Please review the action items from last week.", "The facilitator will guide us through the workshop.", "Let's add this to the agenda for next time."], words: ['action item', 'facilitate', 'agenda'], translation: "请审阅上周的行动项。主持人将引导我们完成研讨会。让我们把这个加入下次议程。" },
    { sentences: ["We've reached a consensus on the quarterly targets.", "The minutes will be shared by end of day.", "Each member has clear action items to complete."], words: ['consensus', 'minutes', 'action item'], translation: "我们就季度目标达成了共识。会议记录将在今天结束前分享。每位成员都有明确的行动项要完成。" },
    { sentences: ["Can you facilitate the client meeting tomorrow?", "Let's build consensus on the rollout strategy.", "I'll note the action items in the minutes."], words: ['facilitate', 'consensus', 'minutes'], translation: "你能主持明天的客户会议吗？让我们就推广策略建立共识。我会在会议记录中记录行动项。" },
    { sentences: ["The agenda has been updated with new discussion points.", "We need to assign action items to each department.", "Let's aim for consensus on the budget allocation."], words: ['agenda', 'action item', 'consensus'], translation: "议程已更新，加入了新的讨论点。我们需要给每个部门分配行动项。让我们争取就预算分配达成共识。" },
    { sentences: ["Who will facilitate the brainstorming session?", "The minutes from last meeting are still pending.", "We need clear action items before we adjourn."], words: ['facilitate', 'minutes', 'action item'], translation: "谁来主持头脑风暴环节？上次会议的记录还没出来。我们在休会前需要明确的行动项。" },
    { sentences: ["Let's finalize the agenda before the call.", "I'll circulate the minutes this afternoon.", "Can we reach consensus on the timeline?"], words: ['agenda', 'minutes', 'consensus'], translation: "我们在电话会议前敲定议程。我今天下午分发会议记录。我们能就时间线达成共识吗？" },
    { sentences: ["The action items from the board meeting are critical.", "She will facilitate the leadership offsite.", "We need consensus on the strategic direction."], words: ['action item', 'facilitate', 'consensus'], translation: "董事会的行动项至关重要。她将主持领导力外部会议。我们需要就战略方向达成共识。" },
    { sentences: ["Please add the budget review to the agenda.", "Who's responsible for the meeting minutes today?", "Let's facilitate a quick decision on this."], words: ['agenda', 'minutes', 'facilitate'], translation: "请把预算审核加入议程。今天谁负责会议记录？让我们推动快速做出决定。" },
    { sentences: ["We've achieved consensus on the hiring plan.", "All action items have been assigned to owners.", "The minutes include the key decisions made."], words: ['consensus', 'action item', 'minutes'], translation: "我们就招聘计划达成了共识。所有行动项都已分配给负责人。会议记录包含了做出的关键决策。" },
    { sentences: ["The facilitator should keep us within the timebox.", "This agenda item needs further discussion.", "Let's document the consensus in the minutes."], words: ['facilitate', 'agenda', 'minutes'], translation: "主持人应该让我们控制在时间范围内。这个议程项需要进一步讨论。让我们在会议记录中记录共识。" },
    { sentences: ["Action items must be completed before the next sprint.", "Can you facilitate the retrospective meeting?", "We're close to reaching consensus on this issue."], words: ['action item', 'facilitate', 'consensus'], translation: "行动项必须在下一个冲刺前完成。你能主持回顾会议吗？我们即将就这个问题达成共识。" },
    { sentences: ["The meeting agenda is packed for today.", "Minutes from the executive session are confidential.", "We need a consensus-driven approach."], words: ['agenda', 'minutes', 'consensus'], translation: "今天的会议议程排得很满。执行会议的记录是保密的。我们需要以共识驱动的方式。" },
    { sentences: ["Please track your action items in the shared sheet.", "She facilitated the most productive meeting this quarter.", "The agenda needs the CEO's approval first."], words: ['action item', 'facilitate', 'agenda'], translation: "请在共享表中跟踪你的行动项。她主持了本季度最高效的会议。议程需要CEO先批准。" },
    { sentences: ["We couldn't reach consensus on the vendor selection.", "The minutes highlight three unresolved issues.", "Each action item has a clear deadline."], words: ['consensus', 'minutes', 'action item'], translation: "我们未能就供应商选择达成共识。会议记录突出了三个未解决的问题。每个行动项都有明确的截止日期。" },
    { sentences: ["Let's table this agenda item for next week.", "I'll facilitate the cross-team alignment session.", "We have consensus on the short-term priorities."], words: ['agenda', 'facilitate', 'consensus'], translation: "让我们把这个议程项推迟到下周。我来主持跨团队对齐会议。我们在短期优先事项上有一致意见。" },
    { sentences: ["The minutes should capture all open questions.", "We need to assign action items with clear owners.", "Consensus building takes time but prevents rework."], words: ['minutes', 'action item', 'consensus'], translation: "会议记录应记录所有未决问题。我们需要分配有明确负责人的行动项。建立共识需要时间但能避免返工。" },
    { sentences: ["A clear agenda makes meetings more efficient.", "The facilitator should encourage diverse opinions.", "Action items without deadlines rarely get done."], words: ['agenda', 'facilitate', 'action item'], translation: "清晰的议程让会议更高效。主持人应鼓励不同意见。没有截止日期的行动项很少会被完成。" }
  ],
  client: [
    { sentences: ["We've submitted the proposal for your review.", "The team is ready to negotiate the terms.", "All deliverables will be defined in the SOW."], words: ['proposal', 'negotiate', 'deliverable'], translation: "我们已提交提案供您审阅。团队准备好协商条款了。所有交付物将在工作说明书中定义。" },
    { sentences: ["The stakeholders need an update on the project.", "We'd like your feedback on the initial design.", "Let's negotiate the service level agreement."], words: ['stakeholder', 'feedback', 'negotiate'], translation: "利益相关者需要了解项目进展。我们想听听您对初步设计的反馈。让我们协商服务级别协议。" },
    { sentences: ["Please review the deliverables before the deadline.", "We need stakeholder buy-in for the next phase.", "The proposal has been revised based on your feedback."], words: ['deliverable', 'stakeholder', 'proposal'], translation: "请在截止日期前审阅交付物。我们需要利益相关者对下一阶段的支持。提案已根据您的反馈进行了修订。" },
    { sentences: ["The client gave positive feedback on the demo.", "We need to clarify the deliverables for Phase 2.", "Let's negotiate the timeline for implementation."], words: ['feedback', 'deliverable', 'negotiate'], translation: "客户对演示给予了正面反馈。我们需要明确第二阶段的交付物。让我们协商实施时间线。" },
    { sentences: ["All stakeholders approved the project charter.", "The proposal includes three pricing options.", "Deliverables will be reviewed at each milestone."], words: ['stakeholder', 'proposal', 'deliverable'], translation: "所有利益相关者都批准了项目章程。提案包含三个定价选项。每个里程碑都会审阅交付物。" },
    { sentences: ["We'd like to negotiate a long-term partnership.", "Stakeholder alignment is critical for success.", "Please share your feedback by end of week."], words: ['negotiate', 'stakeholder', 'feedback'], translation: "我们想协商一个长期合作关系。利益相关者的对齐对成功至关重要。请在周末前分享您的反馈。" },
    { sentences: ["The proposal covers all agreed-upon deliverables.", "We need to address stakeholder concerns first.", "Let's negotiate the payment milestones."], words: ['proposal', 'stakeholder', 'negotiate'], translation: "提案涵盖了所有商定的交付物。我们需要先解决利益相关者的担忧。让我们协商付款里程碑。" },
    { sentences: ["Feedback from the pilot program was encouraging.", "We'll refine the deliverables based on the data.", "The stakeholders expect a detailed proposal."], words: ['feedback', 'deliverable', 'stakeholder'], translation: "试点项目的反馈令人鼓舞。我们将根据数据优化交付物。利益相关者期望一份详细的提案。" },
    { sentences: ["Let's negotiate the scope before signing.", "All deliverables must meet the quality standards.", "Stakeholder communication should be proactive."], words: ['negotiate', 'deliverable', 'stakeholder'], translation: "让我们在签署前协商范围。所有交付物必须符合质量标准。利益相关者沟通应该是主动的。" },
    { sentences: ["The proposal was well-received by the board.", "We need to incorporate the client's feedback.", "Can we negotiate a better rate for volume?"], words: ['proposal', 'feedback', 'negotiate'], translation: "提案受到了董事会的良好反响。我们需要纳入客户的反馈。我们能协商批量优惠价吗？" },
    { sentences: ["Stakeholders want visibility into the progress.", "The deliverables are on track for Q3.", "Let's present a revised proposal next week."], words: ['stakeholder', 'deliverable', 'proposal'], translation: "利益相关者希望了解进展情况。交付物按计划在Q3完成。让我们下周提交一份修改后的提案。" },
    { sentences: ["We should negotiate the renewal terms early.", "Feedback indicates strong demand for this feature.", "Stakeholder engagement is key to adoption."], words: ['negotiate', 'feedback', 'stakeholder'], translation: "我们应该尽早协商续签条款。反馈表明对该功能需求强烈。利益相关者的参与是采用的关键。" },
    { sentences: ["The proposal outlines key deliverables and timelines.", "We need to negotiate the resource allocation.", "Stakeholder feedback shaped the final design."], words: ['proposal', 'negotiate', 'stakeholder'], translation: "提案概述了关键交付物和时间线。我们需要协商资源分配。利益相关者的反馈影响了最终设计。" },
    { sentences: ["All deliverables have been handed over to the client.", "The negotiation went smoothly and we reached an agreement.", "Stakeholders are pleased with the results."], words: ['deliverable', 'negotiate', 'stakeholder'], translation: "所有交付物已移交给客户。谈判进行顺利，我们达成了协议。利益相关者对结果很满意。" },
    { sentences: ["We need a compelling proposal to win the bid.", "The client wants to negotiate the warranty period.", "Stakeholder management is crucial in large projects."], words: ['proposal', 'negotiate', 'stakeholder'], translation: "我们需要一份有说服力的提案来赢得竞标。客户想协商保修期。利益相关者管理在大型项目中至关重要。" },
    { sentences: ["Feedback from users will drive the next iteration.", "The deliverables include training materials.", "We should negotiate an exclusivity clause."], words: ['feedback', 'deliverable', 'negotiate'], translation: "用户的反馈将推动下一次迭代。交付物包括培训材料。我们应该协商排他性条款。" },
    { sentences: ["The proposal needs to address all stakeholder concerns.", "Can we negotiate a phased payment structure?", "Deliverables should be validated before sign-off."], words: ['proposal', 'negotiate', 'deliverable'], translation: "提案需要解决所有利益相关者的担忧。我们能协商分期付款结构吗？交付物应在签署前验证。" },
    { sentences: ["We'll present the proposal at the stakeholder meeting.", "The team is prepared to negotiate key terms.", "All deliverables have passed quality checks."], words: ['proposal', 'negotiate', 'deliverable'], translation: "我们将在利益相关者会议上提交提案。团队准备好协商关键条款。所有交付物已通过质量检查。" },
    { sentences: ["Stakeholder feedback has been overwhelmingly positive.", "Let's negotiate the transition plan together.", "The deliverables will be presented in the review."], words: ['stakeholder', 'negotiate', 'deliverable'], translation: "利益相关者的反馈非常正面。让我们一起协商过渡计划。交付物将在评审中展示。" },
    { sentences: ["The proposal reflects our best understanding of the requirements.", "We're open to negotiating the implementation timeline.", "Key stakeholders will attend the demo."], words: ['proposal', 'negotiate', 'stakeholder'], translation: "提案反映了我们对需求的最佳理解。我们愿意协商实施时间线。关键利益相关者将参加演示。" }
  ],
  industry: [
    { sentences: ["We need a scalable architecture for the platform.", "Let's benchmark against the industry leaders.", "The ROI on this investment is projected at 200%."], words: ['scalable', 'benchmark', 'ROI'], translation: "我们需要一个可扩展的平台架构。让我们对标行业领导者。这项投资的预计投资回报率为200%。" },
    { sentences: ["Compliance requirements vary by region.", "We should leverage our existing infrastructure.", "The solution needs to be scalable across markets."], words: ['compliance', 'leverage', 'scalable'], translation: "合规要求因地区而异。我们应该利用现有基础设施。解决方案需要在不同市场间可扩展。" },
    { sentences: ["We benchmarked our processes against global standards.", "The ROI justifies the technology investment.", "Compliance is non-negotiable in regulated industries."], words: ['benchmark', 'ROI', 'compliance'], translation: "我们将流程对标了全球标准。投资回报率证明了技术投资的合理性。在受监管行业中，合规是不可商量的。" },
    { sentences: ["Leverage data analytics to drive decisions.", "A scalable model supports sustainable growth.", "We need to benchmark our customer satisfaction."], words: ['leverage', 'scalable', 'benchmark'], translation: "利用数据分析来驱动决策。可扩展的模型支持可持续增长。我们需要对标客户满意度。" },
    { sentences: ["The compliance audit revealed no major issues.", "We can leverage this partnership for market expansion.", "The ROI model accounts for seasonal variations."], words: ['compliance', 'leverage', 'ROI'], translation: "合规审计未发现重大问题。我们可以利用这个合作伙伴关系进行市场扩张。投资回报模型考虑了季节性变化。" },
    { sentences: ["Scalable solutions reduce long-term costs.", "Our benchmark analysis shows room for improvement.", "Leverage automation to increase efficiency."], words: ['scalable', 'benchmark', 'leverage'], translation: "可扩展的解决方案降低了长期成本。我们的对标分析显示有改进空间。利用自动化提高效率。" },
    { sentences: ["Regulatory compliance requires constant monitoring.", "The benchmark study covers 50 companies.", "A positive ROI is expected within 18 months."], words: ['compliance', 'benchmark', 'ROI'], translation: "监管合规需要持续监控。对标研究覆盖了50家公司。预计18个月内实现正投资回报。" },
    { sentences: ["We leverage cloud technology for flexibility.", "The platform is designed to be highly scalable.", "Compliance training is mandatory for all employees."], words: ['leverage', 'scalable', 'compliance'], translation: "我们利用云技术实现灵活性。平台设计为高度可扩展。合规培训对所有员工是强制性的。" },
    { sentences: ["The ROI exceeds our initial projections.", "Benchmark against last quarter's performance.", "We leverage AI to enhance customer experience."], words: ['ROI', 'benchmark', 'leverage'], translation: "投资回报率超过了我们的初步预期。对标上季度的表现。我们利用AI提升客户体验。" },
    { sentences: ["Scalable infrastructure supports our growth strategy.", "Compliance risks must be assessed regularly.", "The benchmark report is due next Monday."], words: ['scalable', 'compliance', 'benchmark'], translation: "可扩展的基础设施支持我们的增长战略。合规风险必须定期评估。对标报告下周一到期。" },
    { sentences: ["Leverage the team's expertise for this project.", "The ROI analysis supports the expansion plan.", "Compliance documentation must be up to date."], words: ['leverage', 'ROI', 'compliance'], translation: "利用团队的专业知识来完成这个项目。投资回报分析支持扩张计划。合规文件必须保持最新。" },
    { sentences: ["We need scalable processes for onboarding.", "Benchmark your performance against industry averages.", "Leverage partnerships to enter new markets."], words: ['scalable', 'benchmark', 'leverage'], translation: "我们需要可扩展的入职流程。将你的表现与行业平均水平对标。利用合作伙伴关系进入新市场。" },
    { sentences: ["ROI should be measured over a 3-year horizon.", "Scalable solutions are essential for startups.", "The compliance team reviews all new policies."], words: ['ROI', 'scalable', 'compliance'], translation: "投资回报率应以3年为周期衡量。可扩展的解决方案对初创企业至关重要。合规团队审查所有新政策。" },
    { sentences: ["Leverage your network to find the right talent.", "The benchmark data is available in the dashboard.", "We ensure compliance with all local regulations."], words: ['leverage', 'benchmark', 'compliance'], translation: "利用你的人脉找到合适的人才。对标数据可在仪表板中查看。我们确保遵守所有当地法规。" },
    { sentences: ["A scalable business model attracts investors.", "ROI calculations should include hidden costs.", "Compliance audits happen twice a year."], words: ['scalable', 'ROI', 'compliance'], translation: "可扩展的商业模式吸引投资者。投资回报计算应包括隐性成本。合规审计每年两次。" },
    { sentences: ["Benchmark results inform our strategy adjustments.", "We leverage technology to stay competitive.", "Scalable systems handle peak loads effortlessly."], words: ['benchmark', 'leverage', 'scalable'], translation: "对标结果指导我们的战略调整。我们利用技术保持竞争力。可扩展的系统轻松处理峰值负载。" },
    { sentences: ["The compliance framework meets international standards.", "ROI on employee training is hard to quantify.", "Benchmark against the top performers in our sector."], words: ['compliance', 'ROI', 'benchmark'], translation: "合规框架符合国际标准。员工培训的投资回报难以量化。对标我们行业的顶级表现者。" },
    { sentences: ["Leverage data to personalize the user experience.", "Scalable cloud infrastructure reduces downtime.", "Compliance is a competitive advantage in fintech."], words: ['leverage', 'scalable', 'compliance'], translation: "利用数据来个性化用户体验。可扩展的云基础设施减少了停机时间。合规是金融科技领域的竞争优势。" },
    { sentences: ["The ROI dashboard tracks all key metrics.", "Benchmark studies help identify best practices.", "We leverage partnerships for knowledge sharing."], words: ['ROI', 'benchmark', 'leverage'], translation: "投资回报仪表板跟踪所有关键指标。对标研究有助于识别最佳实践。我们利用合作伙伴关系进行知识共享。" },
    { sentences: ["Scalable design patterns reduce technical debt.", "Compliance by design is our development philosophy.", "The ROI from automation is well-documented."], words: ['scalable', 'compliance', 'ROI'], translation: "可扩展的设计模式减少了技术债务。合规优先是我们的开发理念。自动化的投资回报是有据可查的。" }
  ]
}

const funnyStories = [
  { sentences: ["Tom told his boss 'I'll call you later' — he meant after lunch.", "His boss thought Tom was quitting.", "Now Tom always says 'I'll call you back after lunch.'"], words: ['call back', 'later'], translation: "Tom跟老板说'我稍后打给你'——他是指午饭后。老板以为Tom要辞职。现在Tom总是说'我午饭后回电话'。", funny: true },
  { sentences: ["Amy emailed 'Please advise' to the entire company.", "She meant to ask her manager about the lunch order.", "Now 'Please advise' is an office meme."], words: ['advise', 'email'], translation: "Amy给全公司发了邮件'请指教'。她其实只是想问经理午餐点什么。现在'请指教'成了办公室梗。", funny: true },
  { sentences: ["John said 'I'm on it' during the meeting.", "Everyone thought he was volunteering for the task.", "He was just saying he stepped on a bug.", "Now the team double-checks every 'I'm on it.'"], words: ['on it', 'volunteer'], translation: "John在会上说'我在上面'。大家都以为他主动请缨了。他其实只是踩到了一只虫子。现在团队每次听到'我在上面'都要再确认。", funny: true },
  { sentences: ["Lisa translated '加油' as 'add oil' in her presentation.", "The foreign clients were very confused.", "She learned it should be 'Keep it up' or 'Go for it.'"], words: ['add oil', 'presentation'], translation: "Lisa在演讲中把'加油'翻译成了'add oil'。外国客户非常困惑。她学到了应该说'Keep it up'或'Go for it'。", funny: true },
  { sentences: ["Mike wrote 'Dear Death' instead of 'Dear Keith' in an email.", "Autocorrect changed his manager's name.", "He now double-checks every email before sending."], words: ['autocorrect', 'double-check'], translation: "Mike在邮件中写了'Dear Death'而不是'Dear Keith'。自动纠错改了他经理的名字。他现在每次发邮件前都会检查两遍。", funny: true }
]

export { sceneCategories, industryList, workplaceWords, storyBank, funnyStories }
