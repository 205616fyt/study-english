<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { industryList } from '../utils/helpers.js'

const router = useRouter()
const activeIndustry = ref('科技/互联网')
const searchText = ref('')

const terminology = {
  '科技/互联网': [
    { term: 'API', full: 'Application Programming Interface', meaning: '应用程序编程接口', usage: 'We need to integrate the payment API.' },
    { term: 'SaaS', full: 'Software as a Service', meaning: '软件即服务', usage: 'Our SaaS platform serves over 10,000 users.' },
    { term: 'CI/CD', full: 'Continuous Integration/Continuous Deployment', meaning: '持续集成/持续部署', usage: 'The CI/CD pipeline automates our release process.' },
    { term: 'KPI', full: 'Key Performance Indicator', meaning: '关键绩效指标', usage: 'Customer retention rate is our primary KPI.' },
    { term: 'MVP', full: 'Minimum Viable Product', meaning: '最小可行产品', usage: "Let's launch the MVP first and iterate based on feedback." },
    { term: 'SDK', full: 'Software Development Kit', meaning: '软件开发工具包', usage: "Download the SDK to start building your integration." },
    { term: 'SLA', full: 'Service Level Agreement', meaning: '服务级别协议', usage: "Our SLA guarantees 99.9% uptime." },
    { term: 'ROI', full: 'Return on Investment', meaning: '投资回报率', usage: "The ROI on this project exceeds our expectations." },
    { term: 'PaaS', full: 'Platform as a Service', meaning: '平台即服务', usage: "We migrated to a PaaS solution for better scalability." },
    { term: 'B2B', full: 'Business to Business', meaning: '企业对企业', usage: "Our B2B sales pipeline is growing steadily." },
  ],
  '金融/银行': [
    { term: 'IPO', full: 'Initial Public Offering', meaning: '首次公开募股', usage: "The company plans an IPO for next year." },
    { term: 'EBITDA', full: 'Earnings Before Interest, Taxes, Depreciation and Amortization', meaning: '息税折旧摊销前利润', usage: "EBITDA margin improved by 3% this quarter." },
    { term: 'KYC', full: 'Know Your Customer', meaning: '了解你的客户', usage: "KYC procedures are mandatory for account opening." },
    { term: 'AML', full: 'Anti-Money Laundering', meaning: '反洗钱', usage: "All transactions must comply with AML regulations." },
    { term: 'NAV', full: 'Net Asset Value', meaning: '净资产值', usage: "The fund's NAV increased by 5% year-to-date." },
    { term: 'CAGR', full: 'Compound Annual Growth Rate', meaning: '复合年增长率', usage: "Revenue CAGR of 15% over five years." },
    { term: 'P/E', full: 'Price-to-Earnings Ratio', meaning: '市盈率', usage: "The stock trades at a P/E of 25x." },
    { term: 'YTM', full: 'Yield to Maturity', meaning: '到期收益率', usage: "The bond's YTM is currently 4.5%." },
  ],
  '制造业': [
    { term: 'OEM', full: 'Original Equipment Manufacturer', meaning: '原始设备制造商', usage: "We work with OEMs in China and Vietnam." },
    { term: 'BOM', full: 'Bill of Materials', meaning: '物料清单', usage: "The BOM includes 200+ components." },
    { term: 'ERP', full: 'Enterprise Resource Planning', meaning: '企业资源计划', usage: "We use SAP for our ERP system." },
    { term: 'QC', full: 'Quality Control', meaning: '质量控制', usage: "QC inspection is required before shipment." },
    { term: 'JIT', full: 'Just-In-Time', meaning: '准时制生产', usage: "JIT manufacturing reduces inventory costs." },
    { term: 'SKU', full: 'Stock Keeping Unit', meaning: '库存量单位', usage: "We manage over 5,000 SKUs." },
    { term: 'MOQ', full: 'Minimum Order Quantity', meaning: '最小订购量', usage: "The MOQ for this product is 1,000 units." },
  ],
  '医疗/制药': [
    { term: 'FDA', full: 'Food and Drug Administration', meaning: '食品药品监督管理局', usage: "The drug is pending FDA approval." },
    { term: 'GMP', full: 'Good Manufacturing Practice', meaning: '良好生产规范', usage: "Our facility is GMP-certified." },
    { term: 'RCT', full: 'Randomized Controlled Trial', meaning: '随机对照试验', usage: "The Phase III RCT showed positive results." },
    { term: 'EHR', full: 'Electronic Health Record', meaning: '电子健康记录', usage: "All patient data is stored in the EHR system." },
    { term: 'API', full: 'Active Pharmaceutical Ingredient', meaning: '活性药物成分', usage: "We source APIs from certified suppliers." },
  ],
  '咨询': [
    { term: 'MECE', full: 'Mutually Exclusive, Collectively Exhaustive', meaning: '相互独立，完全穷尽', usage: "Ensure your framework is MECE." },
    { term: 'TAM', full: 'Total Addressable Market', meaning: '总可寻址市场', usage: "The TAM for this segment is $5B." },
    { term: 'SWOT', full: 'Strengths, Weaknesses, Opportunities, Threats', meaning: '优势、劣势、机会、威胁分析', usage: "Let's do a SWOT analysis for the client." },
    { term: 'NPV', full: 'Net Present Value', meaning: '净现值', usage: "The NPV of the project is positive." },
    { term: 'B2C', full: 'Business to Consumer', meaning: '企业对消费者', usage: "Our B2C strategy focuses on digital channels." },
  ],
  '教育': [
    { term: 'LMS', full: 'Learning Management System', meaning: '学习管理系统', usage: "All courses are available on the LMS." },
    { term: 'MOOC', full: 'Massive Open Online Course', meaning: '大规模开放在线课程', usage: "We offer MOOCs in multiple languages." },
    { term: 'Syllabus', full: '-', meaning: '教学大纲', usage: "The syllabus covers 12 weeks of content." },
    { term: 'Pedagogy', full: '-', meaning: '教学法', usage: "Our pedagogy emphasizes active learning." },
  ],
  '零售/电商': [
    { term: 'GMV', full: 'Gross Merchandise Volume', meaning: '商品交易总额', usage: "GMV grew 30% year-over-year." },
    { term: 'CRM', full: 'Customer Relationship Management', meaning: '客户关系管理', usage: "Our CRM tracks all customer interactions." },
    { term: 'AOV', full: 'Average Order Value', meaning: '平均订单价值', usage: "We increased AOV by 15% through upselling." },
    { term: 'CAC', full: 'Customer Acquisition Cost', meaning: '客户获取成本', usage: "Our CAC has decreased by 20% this quarter." },
    { term: 'LTV', full: 'Lifetime Value', meaning: '客户终身价值', usage: "LTV to CAC ratio should exceed 3:1." },
  ],
  '物流/供应链': [
    { term: '3PL', full: 'Third-Party Logistics', meaning: '第三方物流', usage: "We partner with a 3PL for warehousing." },
    { term: 'ETA', full: 'Estimated Time of Arrival', meaning: '预计到达时间', usage: "The shipment ETA is next Tuesday." },
    { term: 'FIFO', full: 'First In, First Out', meaning: '先进先出', usage: "We follow FIFO for inventory management." },
    { term: 'PO', full: 'Purchase Order', meaning: '采购订单', usage: "Please submit a PO for the required materials." },
    { term: 'RFID', full: 'Radio Frequency Identification', meaning: '射频识别', usage: "RFID tags help track inventory in real-time." },
  ],
}

const terms = computed(() => {
  const list = terminology[activeIndustry.value] || []
  if (!searchText.value) return list
  const s = searchText.value.toLowerCase()
  return list.filter(t => t.term.toLowerCase().includes(s) || t.meaning.includes(searchText.value) || t.full.toLowerCase().includes(s))
})

function speak(term) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(term)
  u.lang = 'en-US'
  window.speechSynthesis.speak(u)
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <button class="back-btn" @click="router.push('/toolbox')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span class="page-title">行业术语词典</span>
    </div>

    <div class="search-bar">
      <input v-model="searchText" class="search-input" placeholder="搜索术语..." />
    </div>

    <div class="industry-tabs">
      <button v-for="ind in industryList" :key="ind" :class="['tab', { active: activeIndustry === ind }]" @click="activeIndustry = ind">
        {{ ind }}
      </button>
    </div>

    <div class="term-list">
      <div v-for="t in terms" :key="t.term" class="term-item" @click="speak(t.term)">
        <div class="ti-term">{{ t.term }}</div>
        <div v-if="t.full !== '-'" class="ti-full">{{ t.full }}</div>
        <div class="ti-meaning">{{ t.meaning }}</div>
        <div class="ti-usage">💡 {{ t.usage }}</div>
      </div>
    </div>

    <div v-if="!terms.length" class="empty-state">
      <div class="icon">🔍</div>
      <div class="text">未找到匹配的术语</div>
    </div>
  </div>
</template>

<style scoped>
.back-btn { background: none; border: none; cursor: pointer; color: var(--text-secondary); display: flex; align-items: center; }
.search-bar { padding: 0 20px 12px; }
.search-input { width: 100%; padding: 10px 16px; border-radius: var(--radius-full); border: 1.5px solid var(--border); background: var(--bg-card); font-size: 14px; color: var(--text-primary); outline: none; }
.search-input:focus { border-color: var(--primary); }
.industry-tabs { display: flex; gap: 6px; padding: 0 20px; overflow-x: auto; margin-bottom: 16px; flex-wrap: wrap; }
.industry-tabs::-webkit-scrollbar { display: none; }
.tab { padding: 6px 14px; border-radius: var(--radius-full); background: var(--bg-secondary); border: none; cursor: pointer; font-size: 13px; color: var(--text-secondary); white-space: nowrap; transition: var(--transition); }
.tab.active { background: var(--primary); color: white; }

.term-list { padding: 0 20px; }
.term-item { background: var(--bg-card); border-radius: var(--radius-md); padding: 14px; margin-bottom: 10px; box-shadow: var(--shadow-sm); cursor: pointer; transition: var(--transition); }
.term-item:active { background: var(--bg-secondary); }
.ti-term { font-size: 20px; font-weight: 700; color: var(--primary); margin-bottom: 2px; }
.ti-full { font-size: 12px; color: var(--text-tertiary); margin-bottom: 4px; font-style: italic; }
.ti-meaning { font-size: 14px; color: var(--text-primary); margin-bottom: 6px; }
.ti-usage { font-size: 12px; color: var(--text-secondary); line-height: 1.4; padding: 6px 8px; background: var(--bg-secondary); border-radius: var(--radius-sm); }

.empty-state { padding: 60px 20px; text-align: center; color: var(--text-tertiary); }
.empty-state .icon { font-size: 48px; margin-bottom: 12px; }
</style>
