<script setup lang="ts">
import { computed, ref } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import AccordionPanel from '@/components/common/AccordionPanel.vue'
import ReportComparisonDetails from '@/components/common/ReportComparisonDetails.vue'
import { publicContacts } from '@/data/publicContacts'
import { formatReportQuote } from '@/data/reportComparison'
import { useSiteCopy } from '@/i18n/siteCopy'
import type { GeneratedReport } from '@/services/reportSubmissions'
import { comparisons, familyNotes, questions } from '@/data/freeReportCopy'

const props = defineProps<{
  report: GeneratedReport
  patientName: string
  patientRegion: string
  upgrade: RouteLocationRaw
}>()
const emit = defineEmits<{ back: []; download: []; consultation: []; sample: [] }>()
const { tx, locale } = useSiteCopy()
const formattedDate = computed(() => {
  const generatedAt = Date.parse(props.report.generatedAt || '')
  if (Number.isFinite(generatedAt)) {
    return new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium' }).format(generatedAt)
  }
  const legacy = props.report.date.match(/^(\d{4})年(\d{1,2})月$/)
  const date = legacy ? new Date(Date.UTC(Number(legacy[1]), Number(legacy[2]) - 1, 1)) : null
  return date ? new Intl.DateTimeFormat(locale.value, { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(date) : props.report.date
})
const openFaq = ref<number | null>(null)
const openHospital = ref<number | null>(null)
const sourcesOpen = ref(false)
const pending = '待进一步核实'
const groups = computed(() => {
  const costs = props.report.plan.costBreakdown
  return costs ? [costs.coreMedical, costs.living, costs.supportServices] : []
})
const risk = computed(() => props.report.layoutSections?.find(section => section.key === 'outcome')
  ?.blocks.find(block => block.tone === 'danger'))
const records = computed(() => props.report.layoutSections?.find(section => section.key === 'records'))
const nextStep = computed(() => props.report.layoutSections?.find(section => section.key === 'next'))
const preparation = computed(() => props.report.plan.preparation?.length
  ? props.report.plan.preparation
  : (nextStep.value?.blocks.find(block => block.type === 'list')?.items ?? []).map(title => ({ title, description: undefined })))
const timeline = computed(() => props.report.plan.timeline?.length
  ? props.report.plan.timeline
  : (nextStep.value?.blocks.find(block => block.type === 'timeline')?.timeline ?? []).map(item => ({
    title: item.title, description: item.description || '', time: /^Step\s+\d+$/i.test(item.time) ? undefined : item.time,
  })))
const hospitals = computed(() => props.report.hospitals.filter(hospital => !unavailable(hospital.name)))
const technologies = computed(() => (props.report.advancedCare?.therapies ?? []).filter(item => !unavailable(item.name)).slice(0, 4))
const countryReference = computed(() => props.report.plan.costBreakdown?.summary.referenceCountry)
const referenceCost = computed(() => props.report.plan.costBreakdown?.summary.referenceCost)
const totalCost = computed(() => props.report.plan.costBreakdown?.summary.chinaTotal || props.report.plan.totalCost)
const verifiedQuote = computed(() => {
  const reference = props.report.verifiedBudget
  if (!reference) return
  const quote = props.report.treatmentComparisons?.find(option => option.id === reference.optionId)?.quote
  if (quote?.id === reference.quoteId && quote.items?.length) return { ...quote, items: quote.items }
})
const sources = computed(() => new Map(props.report.comparisonSources?.map(source => [source.id, source])))
const budgetGroups = { medical: '医疗费用', support: '配套服务费用', living: '生活费用' } as const
const acceptanceLabel = { pending: '待确认' } as const
const packageTiers = [
  { name: '书面评估基础包', icon: 'FileText' },
  { name: '标准面诊包', icon: 'Video' },
  { name: '深度面诊包', icon: 'MessageSquare' },
]

function unavailable(value?: string) {
  return !value?.trim() || /^(?:[-—–]+|资料不足|暂不|暂无|需预审|需进一步|待确认|待补充|未返回|pending\b|unavailable\b|not available\b)/i.test(value.trim())
}
function valueText(value?: string) {
  return tx(value?.trim() || pending)
}
function amount(value?: string) {
  if (!value || unavailable(value) || !/(?:[$￥¥]|\b(?:USD|RMB|CNY)\b)\s*\d|\d(?:[.,]\d+)?(?:\s*万)?\s*(?:元|美元)/i.test(value)) return tx(pending)
  return locale.value === 'zh' ? value : value.replace(/（(?:约|~)\s*([$][^）]+)）/g, ' (≈ $1)')
}
function sourceLabel(id: string) {
  const source = sources.value.get(id)
  return source ? `${source.title} · ${source.verifiedOn}` : tx(pending)
}
function budgetGroupAmount(group: keyof typeof budgetGroups, estimate?: string) {
  const quote = verifiedQuote.value
  if (!quote) return amount(estimate)
  const items = quote.items.filter(item => item.group === group)
  if (!items.length) return tx(pending)
  const min = items.reduce((total, item) => total + item.min, 0)
  const max = items.reduce((total, item) => total + item.max, 0)
  return formatReportQuote(locale.value, quote.currency, min, max)
}
function selectFaq(index: number) {
  openFaq.value = openFaq.value === index ? null : index
}
function selectHospital(index: number) {
  openHospital.value = openHospital.value === index ? null : index
}
</script>

<template>
  <div class="result-page" data-figma-node="5249:100" data-free-report-result>
    <div class="result-shell">
      <nav class="result-breadcrumb" :aria-label="tx('可行性评估报告')" data-report-section="breadcrumb" data-figma-node="5249:101">
        <button type="button" @click="emit('back')"><img class="result-back-icon" src="/images/figma/free-report-2026-12-08/back.svg" width="24" height="24" alt="" /> {{ tx('返回') }}</button>
        <span aria-hidden="true">|</span>
        <span>{{ tx('可行性评估报告') }}</span>
      </nav>

      <section class="result-panel result-summary" data-report-section="summary" data-figma-node="5249:151">
        <div class="result-summary__identity">
          <span class="result-pill">{{ tx('已生成') }}<template v-if="formattedDate"> · {{ formattedDate }}</template></span>
          <h1 data-figma-node="5249:155">{{ tx('你的来华就医可行性报告') }}</h1>
          <dl class="result-metadata" data-figma-node="5249:156">
            <div><dt>{{ tx('病例') }}</dt><dd>{{ valueText(report.disease) }}</dd></div>
            <div v-if="patientName"><dt>{{ tx('患者') }}</dt><dd>{{ patientName }}<template v-if="patientRegion && patientRegion !== '-'"> · {{ patientRegion }}</template></dd></div>
            <div><dt>{{ tx('报告编号') }}</dt><dd>{{ report.id }}</dd></div>
          </dl>
        </div>
        <button class="result-button" type="button" data-figma-node="5249:158" @click="emit('download')"><img class="result-button-icon" src="/images/figma/free-report-2026-12-08/download.svg" width="16" height="16" alt="" />{{ tx('下载PDF发给家人或主治医生') }}</button>
        <aside v-if="risk?.description" class="result-notice result-risk" role="note">
          <h2>{{ tx(risk.title) }}</h2><p>{{ tx(risk.description) }}</p>
        </aside>
        <div class="result-score" data-figma-node="5249:164">
          <div class="result-score__value"><span>{{ tx('可行性评分') }}</span><strong v-if="report.score > 0"><b>{{ report.score }}</b> / 100</strong><strong v-else>{{ tx(pending) }}</strong></div>
          <div><h2>{{ tx('初步评估') }}</h2><p>{{ valueText(report.treatment) }}</p></div>
        </div>
        <dl class="result-grid" :class="verifiedQuote ? 'result-grid--two' : 'result-grid--three'" data-figma-node="5249:172">
          <div class="result-tile">
            <dt>{{ tx(verifiedQuote ? '参考总预算' : '预计总花费') }}</dt>
            <dd>{{ verifiedQuote ? formatReportQuote(locale, verifiedQuote.currency, verifiedQuote.min, verifiedQuote.max) : amount(totalCost) }}</dd>
            <small v-if="verifiedQuote" class="result-reference-note">{{ verifiedQuote.scope }} · {{ sourceLabel(verifiedQuote.sourceId) }}</small>
          </div>
          <div v-if="!verifiedQuote" class="result-tile result-reference"><dt>{{ tx('其他地区治疗费用') }}<template v-if="!unavailable(countryReference) && amount(referenceCost) !== tx(pending)"> · {{ tx(countryReference) }}</template></dt><dd>{{ amount(referenceCost) }}</dd></div>
          <div class="result-tile"><dt>{{ tx('预计在华安排') }}</dt><dd>{{ valueText(report.plan.duration) }}</dd></div>
        </dl>
        <div class="result-actions" data-figma-node="5249:182">
          <RouterLink class="result-button result-button--primary" :to="upgrade">{{ tx('预约视频面诊') }} <img class="result-button-icon" src="/images/figma/free-report-2026-12-08/arrow.svg" width="16" height="16" alt="" /></RouterLink>
          <RouterLink class="result-button" :to="upgrade">{{ tx('把报告发给专家复核') }} <img class="result-button-icon" src="/images/figma/free-report-2026-12-08/arrow.svg" width="16" height="16" alt="" /></RouterLink>
        </div>
        <p class="result-muted" data-figma-node="5249:194">{{ tx('系统生成的初步评估，专家复核待安排。') }}</p>
      </section>

      <div class="result-group" data-report-section="cost-heading" data-figma-node="5249:195">
        <span aria-hidden="true">1</span><h2>{{ tx('费用认知') }}</h2><p>{{ tx('了解来华就医的预算及地区差异') }}</p>
      </div>
      <section class="result-panel" data-report-section="cost-overview" data-figma-node="5249:200">
        <header><h3>{{ tx('费用概览') }}</h3><p>{{ tx('以下为预估区间，最终以医院正式报价、检查结果和治疗强度为准。') }}</p></header>
        <dl class="result-grid result-grid--two" data-figma-node="5249:204">
          <div class="result-tile result-tile--blue"><dt>{{ tx('医疗费用') }}</dt><dd>{{ budgetGroupAmount('medical', groups[0]?.subtotal) }}</dd></div>
          <div class="result-tile result-tile--orange"><dt>{{ tx('生活费用') }}</dt><dd>{{ budgetGroupAmount('living', groups[1]?.subtotal) }}</dd></div>
        </dl>
        <p>{{ tx('出发前请分别确认医院费用、旅行费用和平台服务费用。') }}</p>
      </section>

      <section class="result-panel" data-report-section="country-comparison" data-figma-node="5249:245">
        <header><h3>{{ tx('各地的费用和技术对比') }}</h3><p>{{ tx('以下为同类诊疗方向的初步参考。请向医院确认费用范围、等待时间和接诊条件。') }}</p></header>
        <ReportComparisonDetails v-if="report.treatmentComparisons?.length" :report="report" />
        <template v-else>
          <div v-if="report.countries.length" class="result-table-wrap" tabindex="0" role="region" :aria-label="tx('各地的费用和技术对比')">
            <table class="result-table result-table--wide" data-figma-node="5249:250">
              <thead><tr><th scope="col">{{ tx('国家/地区') }}</th><th scope="col">{{ tx('预计费用') }}</th><th scope="col">{{ tx('医疗技术') }}</th><th scope="col">{{ tx('诊疗效率') }}</th><th scope="col">{{ tx('预后数据') }}</th></tr></thead>
              <tbody>
                <tr v-for="(country, index) in report.countries" :key="index" :class="{ 'result-row--selected': country.recommended }">
                  <th scope="row">{{ country.flag }} {{ valueText(country.name) }}</th>
                  <td>{{ amount(country.fee) }}</td><td>{{ valueText(country.tech) }}</td><td>{{ valueText(country.wait) }}</td><td>{{ tx(pending) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else>{{ tx(pending) }}</p>
          <div class="result-notice" data-figma-node="5249:341">
            <h4>{{ tx('综合对比雷达图') }}</h4>
            <p>{{ tx('取得可比的费用、技术、诊疗效率和预后数据后可进行图表对比。') }}</p>
          </div>
          <p v-if="report.treatmentComparisons">{{ tx('地区与疗法对比') }} · {{ tx(pending) }}</p>
          <div class="result-disclosure" data-figma-node="5249:384">
            <button type="button" :aria-expanded="sourcesOpen" aria-controls="free-report-sources" @click="sourcesOpen = !sourcesOpen">
              {{ tx('数据来源与说明') }} <span aria-hidden="true">{{ sourcesOpen ? '−' : '+' }}</span>
            </button>
            <AccordionPanel :open="sourcesOpen">
              <div id="free-report-sources" class="result-disclosure__body">
                <p>{{ tx('比较内容来自本次预评估，独立来源与统计口径仍待核实。') }}</p>
                <p>{{ tx('预后需要医生结合病情、检查结果及治疗路径评估。') }}</p>
              </div>
            </AccordionPanel>
          </div>
        </template>
      </section>

      <section class="result-panel" data-report-section="cost-details" data-figma-node="5249:396">
        <header><h3>{{ tx('费用明细') }}</h3><p>{{ tx('按医疗、生活及配套服务列出预估明细。') }}</p></header>
        <div v-if="verifiedQuote" class="result-table-wrap" tabindex="0" role="region" :aria-label="tx('费用明细')">
          <table class="result-table result-table--cost">
            <thead><tr><th scope="col">{{ tx('费用项目') }}</th><th scope="col">{{ tx('预计费用') }}</th><th scope="col">{{ tx('说明') }}</th></tr></thead>
            <tbody>
              <tr v-for="(item, index) in verifiedQuote.items" :key="index">
                <th scope="row">{{ item.label }}</th>
                <td>{{ formatReportQuote(locale, verifiedQuote.currency, item.min, item.max) }}</td>
                <td>{{ tx(budgetGroups[item.group]) }}</td>
              </tr>
              <tr class="result-row--selected">
                <th scope="row">{{ tx('参考总预算') }}</th>
                <td>{{ formatReportQuote(locale, verifiedQuote.currency, verifiedQuote.min, verifiedQuote.max) }}</td>
                <td>{{ verifiedQuote.scope }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="result-table-wrap" tabindex="0" role="region" :aria-label="tx('费用明细')">
          <table class="result-table result-table--cost" data-figma-node="5249:401">
            <thead><tr><th scope="col">{{ tx('费用项目') }}</th><th scope="col">{{ tx('预计费用') }}</th><th scope="col">{{ tx('说明') }}</th></tr></thead>
            <tbody v-for="group in groups" :key="group.title">
              <tr class="result-row--selected"><th scope="rowgroup">{{ tx(group.title) }}</th><td>{{ amount(group.subtotal) }}</td><td>{{ tx(group.tip) }}</td></tr>
              <tr v-for="(line, index) in group.items" :key="index"><th scope="row">{{ tx(line.item) }}</th><td>{{ amount(line.cost) }}</td><td>{{ tx(line.note) }}</td></tr>
            </tbody>
            <tbody v-if="!groups.length">
              <tr v-for="(line, index) in report.plan.breakdown" :key="index"><th scope="row">{{ tx(line.item) }}</th><td>{{ amount(line.cost) }}</td><td></td></tr>
            </tbody>
          </table>
        </div>
        <p v-if="verifiedQuote" class="result-muted">{{ tx('数据来源与说明') }} · {{ sourceLabel(verifiedQuote.sourceId) }}</p>
        <p v-else-if="report.plan.costBreakdown?.currencyNote" class="result-muted">{{ tx(report.plan.costBreakdown.currencyNote) }}</p>
        <RouterLink class="result-button" :to="upgrade">{{ tx('升级到专业版') }} <img class="result-button-icon" src="/images/figma/free-report-2026-12-08/arrow.svg" width="16" height="16" alt="" /></RouterLink>
      </section>

      <div class="result-group" data-report-section="care-heading" data-figma-node="5249:485">
        <span aria-hidden="true">2</span><h2>{{ tx('治疗认知') }}</h2><p>{{ tx('去哪家治、怎么治、要多久？') }}</p>
      </div>
      <section class="result-panel" data-report-section="hospitals" data-figma-node="5249:490">
        <header><h3>{{ tx('为你匹配的医院') }}</h3><p>{{ tx('候选机构供预审参考，正式接诊由医院确认。') }}</p></header>
        <div v-if="hospitals.length" class="result-grid result-grid--three" data-figma-node="5249:494">
          <article v-for="(hospital, index) in hospitals" :key="index" class="result-tile result-hospital" :class="{ 'result-tile--orange': index === 0 }">
            <h4>
              <button v-if="hospital.detailItems?.length || hospital.preparation" type="button" :aria-expanded="openHospital === index" :aria-controls="'free-hospital-'+index" @click="selectHospital(index)">
                {{ valueText(hospital.name) }}<span aria-hidden="true">{{ openHospital === index ? '−' : '+' }}</span>
              </button>
              <template v-else>{{ valueText(hospital.name) }}</template>
            </h4>
            <p v-if="hospital.city || hospital.department">{{ [hospital.city, hospital.department].filter(Boolean).map(value => tx(value)).join(' · ') }}</p>
            <p>{{ valueText(hospital.reason) }}</p>
            <AccordionPanel :open="openHospital === index">
              <dl :id="'free-hospital-'+index" class="result-hospital__details">
                <template v-for="(detail, n) in hospital.detailItems" :key="n"><dt>{{ tx(detail.label) }}</dt><dd>{{ valueText(detail.value) }}</dd></template>
                <template v-if="hospital.preparation && !hospital.detailItems?.length"><dt>{{ tx('需准备资料') }}</dt><dd>{{ valueText(hospital.preparation) }}</dd></template>
              </dl>
            </AccordionPanel>
          </article>
        </div>
        <p v-else>{{ tx(pending) }}</p>
        <div class="result-notice"><p>{{ tx('医院推荐以实际病情和资料复核结果为准。') }}</p><RouterLink class="result-link" :to="upgrade">{{ tx('升级到专业版') }} →</RouterLink></div>
      </section>

      <section v-if="report.careTeams" class="result-panel" data-report-section="care-team">
        <header><h3>{{ tx('诊疗团队') }}</h3><p>{{ tx('候选机构供预审参考，正式接诊由医院确认。') }}</p></header>
        <template v-if="report.careTeams.length">
          <div v-for="team in report.careTeams" :key="team.id" class="result-team">
            <h4>{{ team.hospital }}</h4>
            <div class="result-table-wrap" tabindex="0" role="region" :aria-label="team.hospital">
              <table class="result-table result-table--wide">
                <thead><tr><th scope="col">{{ tx('诊疗环节') }}</th><th scope="col">{{ tx('科室') }}</th><th scope="col">{{ tx('角色与职责') }}</th><th scope="col">{{ tx('候选医生') }}</th><th scope="col">{{ tx('接诊状态') }}</th></tr></thead>
                <tbody>
                  <tr v-for="(role, index) in team.roles" :key="index">
                    <th scope="row">{{ role.step }}</th><td>{{ role.department }}</td>
                    <td><strong>{{ role.role }}</strong><small class="result-reference-note">{{ role.responsibility }}</small></td>
                    <td>{{ role.clinician || tx('待匹配') }}<small class="result-reference-note">{{ sourceLabel(role.sourceId) }}</small></td>
                    <td>{{ tx(acceptanceLabel[team.acceptanceStatus] || '待确认') }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>
        <p v-else>{{ tx(pending) }}</p>
      </section>

      <section class="result-panel" data-report-section="timeline" data-figma-node="5249:538">
        <header><h3>{{ tx('你的就医路径与时间线') }}</h3><p>{{ valueText(report.plan.direction) }}</p></header>
        <ol v-if="timeline.length" class="result-timeline" data-figma-node="5249:542">
          <li v-for="(step, index) in timeline" :key="index"><span aria-hidden="true">{{ index + 1 }}</span><div><h4>{{ tx(step.title) }}<small v-if="step.time"> · {{ tx(step.time) }}</small></h4><p v-if="step.description">{{ tx(step.description) }}</p></div></li>
        </ol>
        <p v-else>{{ tx('具体时间以医院排期和面诊结果为准。') }}</p>
        <details v-if="report.concerns.length" class="result-notice">
          <summary>{{ tx('主要风险与应对方式') }}</summary>
          <dl v-for="(item, index) in report.concerns" :key="index"><dt>{{ tx(item.concern) }}</dt><dd>{{ tx(item.solution) }}</dd></dl>
        </details>
      </section>

      <div class="result-group" data-report-section="review-heading" data-figma-node="5249:574"><span aria-hidden="true">3</span><h2>{{ tx('谁审核了这份报告？') }}</h2></div>
      <section class="result-panel" data-report-section="review" data-figma-node="5249:578">
        <header><h3>{{ tx('专家审核状态') }}</h3></header>
        <div class="result-tile result-tile--blue" data-figma-node="5249:582"><h4>{{ tx('待专家复核') }}</h4><p>{{ tx('可提交已有资料，咨询专家如何继续评估。') }}</p></div>
      </section>

      <section class="result-panel" data-report-section="preparation" data-figma-node="5249:591">
        <header><h3>{{ tx('出发前优先准备的资料与检查') }}</h3><p>{{ tx('请与接诊医生确认需要复用或补做的检查。') }}</p></header>
        <ol v-if="preparation.length" class="result-timeline" data-figma-node="5249:595">
          <li v-for="(item, index) in preparation" :key="index"><span aria-hidden="true">{{ index + 1 }}</span><div><h4>{{ tx(item.title) }}</h4><p v-if="item.description">{{ tx(item.description) }}</p></div></li>
        </ol>
        <p v-else>{{ tx(pending) }}</p>
        <details v-if="records?.summary" class="result-notice">
          <summary>{{ tx('上传资料解读') }}</summary>
          <p>{{ tx(records.summary) }}</p>
          <p v-for="(block, index) in records.blocks.filter(item => item.description)" :key="index">{{ tx(block.description) }}</p>
        </details>
        <details v-if="report.paymentAndInsurance?.length" class="result-notice">
          <summary>{{ tx('支付与保险准备') }}</summary>
          <ul><li v-for="(note, i) in report.paymentAndInsurance" :key="i">{{ tx(note) }}</li></ul>
        </details>
      </section>

      <section class="result-panel" data-report-section="faq" data-figma-node="5249:623">
        <header><h3>{{ tx('你可能想问的') }}</h3></header>
        <div class="result-faq" data-figma-node="5249:627">
          <div v-for="(question, index) in questions" :key="question[0]" class="result-disclosure">
            <button type="button" :aria-expanded="openFaq === index" :aria-controls="'free-faq-'+index" @click="selectFaq(index)">{{ tx(question[0]) }} <span aria-hidden="true">{{ openFaq === index ? '−' : '+' }}</span></button>
            <AccordionPanel :open="openFaq === index"><p :id="'free-faq-'+index" class="result-disclosure__body">{{ tx(question[1]) }}</p></AccordionPanel>
          </div>
        </div>
      </section>

      <div class="result-group" data-report-section="upgrade-heading" data-figma-node="5249:664"><span aria-hidden="true">4</span><h2>{{ tx('升级你的报告') }}</h2><p>{{ tx('比较免费评估和专业版的内容') }}</p></div>
      <section class="result-panel" data-report-section="plan-comparison" data-figma-node="5249:669">
        <header><h3>{{ tx('免费评估和专业版报告的区别') }}</h3></header>
        <div class="result-table-wrap" tabindex="0" role="region" :aria-label="tx('免费评估和专业版报告的区别')">
          <table class="result-table result-table--wide" data-figma-node="5249:674">
            <thead><tr><th scope="col">{{ tx('报告内容') }}</th><th scope="col">{{ tx('免费评估') }}</th><th scope="col">{{ tx('专业版报告') }}</th></tr></thead>
            <tbody><tr v-for="row in comparisons" :key="row[0]"><th scope="row">{{ tx(row[0]) }}</th><td>{{ tx(row[1]) }}</td><td>{{ tx(row[2]) }}</td></tr></tbody>
          </table>
        </div>
      </section>

      <section class="result-panel" data-report-section="technology" data-figma-node="5249:729">
        <header><h3>{{ tx('新药和新技术预览') }}</h3><p>{{ tx('由专家结合你的检查结果、适应条件及可及性进一步核对。') }}</p></header>
        <ol v-if="technologies.length" class="result-timeline" data-figma-node="5249:733">
          <li v-for="(item, index) in technologies" :key="index"><span aria-hidden="true">{{ index + 1 }}</span><div><h4>{{ tx(item.name) }}</h4><p>{{ valueText(item.summary) }}</p></div></li>
        </ol>
        <p v-else>{{ tx(pending) }}</p>
        <div class="result-actions"><RouterLink class="result-button result-button--primary" :to="upgrade">{{ tx('解锁完整分析') }}</RouterLink><button class="result-button" type="button" @click="emit('sample')">{{ tx('查看专业版报告示例') }}</button></div>
      </section>

      <section class="result-panel" data-report-section="packages" data-figma-node="5249:763">
        <header><h3>{{ tx('选择适合你的服务') }}</h3><p>{{ tx('价格和服务范围以正式报价为准。') }}</p></header>
        <div class="result-grid result-grid--three result-package-grid" data-figma-node="5249:767">
          <article v-for="(tier, index) in packageTiers" :key="tier.icon" class="result-tile result-package" :class="{ 'result-tile--orange': index === 1 }">
            <template v-for="offer in [report.freeAssessmentVersion === 1 ? report.packages.find(p => p.icon === tier.icon) : undefined]" :key="tier.icon">
              <h4>{{ tx(tier.name) }}</h4>
              <strong>{{ offer?.price || tx('咨询报价') }}</strong>
              <p v-if="offer?.subtitle">{{ tx(offer.subtitle) }}</p>
              <ul v-if="offer?.featureDetails?.length"><li v-for="feature in offer.featureDetails" :key="feature.label"><span aria-hidden="true">{{ feature.status === 'excluded' ? '−' : '✓' }}</span> {{ tx(feature.label) }}</li></ul>
              <RouterLink class="result-button" :class="{ 'result-button--primary': index === 1 }" :to="upgrade">{{ tx('查看套餐') }} →</RouterLink>
            </template>
          </article>
        </div>
        <div class="result-actions result-actions--center"><button type="button" class="result-link" @click="emit('consultation')">{{ tx('联系客服') }}</button><span aria-hidden="true">|</span><a class="result-link" :href="publicContacts.emailHref">{{ tx('邮件咨询') }}</a></div>
      </section>

      <section class="result-panel result-mdt" data-report-section="mdt" data-figma-node="5249:942">
        <header><h3>{{ tx('病情复杂？听取多位专家意见') }}</h3><p>{{ tx('多学科会诊由不同专科的专家共同评估复杂病例。') }}</p></header>
        <div class="result-grid result-grid--two"><div class="result-tile"><h4>{{ tx('什么情况下建议做MDT？') }}</h4><p>{{ tx('涉及多个专科、治疗方案有取舍，或希望获得第二意见时，可咨询是否适合会诊。') }}</p></div><div class="result-tile"><h4>{{ tx('会诊包含什么？') }}</h4><p>{{ tx('由服务团队根据病情确认参与专科、会诊形式和费用。') }}</p></div></div>
        <div class="result-actions result-actions--center"><RouterLink class="result-button result-button--primary" :to="upgrade">{{ tx('预约MDT视频会诊') }} →</RouterLink><button class="result-button" type="button" @click="emit('consultation')">{{ tx('先咨询阿宁帮助你预约') }} →</button></div>
      </section>

      <section class="result-panel result-family" data-report-section="family" data-figma-node="5249:964">
        <header><h3>{{ tx('给家属的话') }}</h3></header>
        <div class="result-family__notes"><div v-for="note in familyNotes" :key="note[0]"><h4>{{ tx(note[0]) }}</h4><p>{{ tx(note[1]) }}</p></div></div>
      </section>
      <footer class="result-legal" data-report-section="disclaimer" data-figma-node="5249:983">
        <p>{{ tx('寰宇云医 Univadoc 提供的报告为就医信息参考，医疗决定由你和接诊医生共同作出。') }}</p>
        <p>{{ tx('若你选择使用平台的付费服务，寰宇云医将收取相应服务费。') }}</p>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.result-page { background:#f8fafc; color:#13202a; font:14px/1.55 "PingFang SC",Helvetica,Arial,sans-serif; overflow-wrap:anywhere; }
.result-shell { display:grid; gap:24px; max-width:1120px; width:calc(100% - 48px); margin:auto; padding:24px 0; }
.result-breadcrumb,.result-actions,.result-group,.result-metadata,.result-metadata>div { display:flex; align-items:center; flex-wrap:wrap; gap:8px; }
.result-breadcrumb { gap:12px; color:#6b7280; }
.result-breadcrumb button { display:flex; align-items:center; min-height:24px; gap:8px; color:#6f7786; }
.result-breadcrumb span:last-child { color:#a65316; }
.result-back-icon,.result-button-icon { flex:none; }
.result-button--primary .result-button-icon { filter:brightness(0) invert(1); }
.result-panel { display:grid; gap:16px; min-width:0; padding:32px; border:1px solid #e6ecf2; border-radius:24px; background:#fff; }
.result-panel header { display:grid; gap:12px; }
.result-panel h3 { font-size:20px; font-weight:600; line-height:1.25; }
.result-panel h4,.result-group h2,.result-score h2 { font-size:16px; font-weight:600; line-height:1.5; }
.result-panel p,.result-muted { color:#6b7280; }
.result-summary { border-color:#ffedd5; padding:32px; gap:20px; background:linear-gradient(180deg,#fff,#fdf9f7); }
.result-summary__identity { display:grid; justify-items:start; gap:12px; }
.result-pill { display:inline-block; padding:6px 10px; border-radius:999px; background:#dd6b201a; color:#9a4a1e; font-size:12px; }
.result-summary h1 { font-size:24px; font-weight:700; line-height:1.25; }
.result-metadata { gap:4px 14px; color:#6b7280; }
.result-metadata dt::after { content:" ·"; }
.result-metadata dd { margin:0; }
.result-score { display:grid; grid-template-columns:minmax(95px,auto) 1px minmax(0,1fr); gap:40px; align-items:center; padding:24px; border:1px solid #dd6b201a; border-radius:16px; background:#dd6b2008; }
.result-score::before { content:""; grid-column:2; grid-row:1; align-self:stretch; background:#e5eaef; }
.result-score__value { display:grid; grid-column:1; grid-row:1; gap:12px; }
.result-score__value > span { color:#6b7280; line-height:14px; }
.result-score strong,.result-tile dd,.result-package strong { display:block; margin:0; font-weight:600; font-size:24px; line-height:1.25; }
.result-score strong:has(b) { font-size:16px; font-weight:400; line-height:40px; }
.result-score strong b { font-size:40px; font-weight:600; color:#dd6b20; }
.result-score>div:last-child { display:grid; gap:16px; }
.result-grid { display:grid; gap:16px; grid-template-columns:minmax(0,1fr); }
.result-grid--two { grid-template-columns:repeat(2,minmax(0,1fr)); }
.result-grid--three { grid-template-columns:repeat(3,minmax(0,1fr)); }
.result-tile { min-width:0; display:grid; gap:12px; align-content:start; padding:24px; border:1px solid #e5eaef; border-radius:16px; background:#fff; }
.result-tile dt { color:#6b7280; }
.result-summary .result-tile dd { grid-row:1; }
.result-reference dd,.result-tile--blue dd { color:#2563eb; }
.result-tile--orange dd { color:#b95616; }
.result-tile--orange,.result-notice { border-color:#dd6b201a; background:#dd6b2008; }
.result-tile--blue { border-color:#2563eb1a; background:#2563eb08; }
.result-actions { gap:12px; }
.result-actions--center { justify-content:center; }
.result-button { display:inline-flex; align-items:center; justify-content:center; gap:8px; justify-self:start; min-height:42px; max-width:100%; padding:9px 15px; border:1px solid #13202a; border-radius:12px; background:#fff; color:#13202a; cursor:pointer; font-weight:600; text-align:center; }
.result-button--primary { color:#fff; background:#bc5018; border-color:#bc5018; }
.result-button:hover { box-shadow:0 4px 10px #13202a20; }
.result-link { color:#9a4a1e; text-decoration:underline; text-underline-offset:3px; cursor:pointer; }
.result-group p { font-size:12px; color:#6b7280; }
.result-group>span,.result-timeline li>span { display:grid; place-items:center; flex:none; width:26px; height:26px; background:#dd6b20; color:white; border-radius:8px; font-size:14px; }
.result-table-wrap { min-width:0; width:100%; overflow-x:auto; border:1px solid #e5eaef; border-radius:14px; }
.result-table { width:100%; border-collapse:collapse; text-align:start; }
.result-table--wide { min-width:680px; }
.result-table--cost { min-width:450px; }
.result-table :is(th,td) { padding:14px 15px; text-align:start; border-block-end:1px solid #e5eaef; vertical-align:top; }
.result-table thead,.result-row--selected { background:#fff7ed; }
.result-table th { font-weight:600; }
.result-team { display:grid; gap:8px; min-width:0; }
.result-reference-note { display:block; font-weight:400; font-size:12px; color:#49576a; overflow-wrap:anywhere; }
.result-notice { display:grid; gap:8px; padding:16px; border:1px solid #dd6b201a; border-radius:16px; }
.result-notice summary { cursor:pointer; }
.result-notice dl { margin-top:8px; }
.result-notice dt { font-weight:600; }
.result-risk { border-color:#fecaca; background:#fef2f2; color:#991b1b; }
.result-risk p { color:inherit; }
.result-notice ul { margin-top:8px; padding-inline-start:20px; list-style:disc; }
.result-hospital { padding:20px; }
.result-hospital button,.result-disclosure button { display:flex; width:100%; gap:16px; align-items:center; justify-content:space-between; text-align:start; cursor:pointer; }
.result-hospital button span,.result-disclosure button span { flex:none; font-size:20px; }
.result-hospital__details { padding-block:4px; }
.result-hospital__details dt { font-weight:600; }
.result-hospital__details dd { margin:0 0 8px; color:#4b5563; }
.result-timeline { display:grid; gap:16px; max-width:856px; }
.result-timeline li { display:flex; align-items:flex-start; gap:12px; }
.result-timeline li>span { position:relative; width:24px; height:24px; border-radius:50%; }
.result-timeline li:not(:last-child)>span::before { content:""; position:absolute; width:1px; top:24px; bottom:-14px; background:#dd6b204d; }
.result-timeline small { font-size:inherit; color:#64748b; font-weight:400; }
.result-timeline li p { margin-block-start:4px; }
.result-faq { display:grid; gap:12px; }
.result-disclosure { border:1px solid #e5eaef; border-radius:12px; overflow:hidden; }
.result-disclosure button { min-height:62px; padding:16px 22px; font-weight:600; }
.result-disclosure__body { padding:0 22px 16px; color:#4b5563; }
.result-package-grid { gap:24px; }
.result-package { grid-template-rows:auto auto auto 1fr auto; }
.result-package ul { display:grid; gap:8px; }
.result-package .result-button { align-self:end; }
.result-package li span { color:#9a4a1e; }
.result-mdt { background:#13202a url('/images/figma/free-report-2026-12-08/mdt-5249-942.webp') center / cover no-repeat; color:white; border:0; }
.result-mdt p { color:#e2e8f0; }
.result-mdt .result-tile { padding:24px; border:0; border-radius:10px; background:#ffffff1a; }
.result-family { border-color:#ffedd5; background:#fffcf5; }
.result-family__notes>div { display:grid; gap:6px; padding:15px 0; border-block-end:1px solid #ffedd5; }
.result-legal { padding-block:4px; color:#677280; }
.result-page :is(button,a,[tabindex]):focus-visible { outline:2px solid #2563eb; outline-offset:-2px; }
@media(max-width:760px) {
  .result-shell { width:calc(100% - 32px); gap:16px; padding-block:16px 24px; }
  .result-panel { padding:18px; border-radius:16px; }
  .result-grid--two,.result-grid--three,.result-score { grid-template-columns:minmax(0,1fr); }
  .result-score { gap:12px; padding:16px; }
  .result-score::before { display:none; }
  .result-score>div:last-child { gap:8px; padding-block-start:12px; border-block-start:1px solid #e5eaef; }
}
@media print {
  .result-shell { width:100%; }
  .result-panel { break-inside:auto; }
  .result-tile,.result-table tr { break-inside:avoid; }
  .result-breadcrumb,.result-actions,.result-button { display:none!important; }
  .result-table :is(th,td) { padding:6px; overflow-wrap:anywhere; }
  .result-table { min-width:0; }
  .result-table-wrap { overflow:visible; }
  .result-mdt,.result-mdt p { color:#13202a; background:white; }
}
</style>
