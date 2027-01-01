<script setup lang="ts">
import { computed, ref } from 'vue'
import ReportRail from './ReportRail.vue'
import type { RouteLocationRaw } from 'vue-router'
import type { GeneratedReport } from '@/services/reportSubmissions'
import { comparisons } from '@/data/freeReportCopy'
import { translateSiteCopy } from '@/i18n/siteCopy'
import type { Locale } from '@/i18n/languages'
import { amount, chargeLines, listedAmount, medicalShares, mid, planAmount, sum, type Range } from '@/utils/aning'
import { useWhatsAppContact } from '@/composables/useWhatsAppContact'
import { planning } from '@/services/reportPlanning'
import { accessRows, comparisonRows, hasDifferences, hospitalDetails, marketPrice, pricedRoutes } from '@/services/reportComparisonRows'
import ReportCoverage from './ReportCoverage.vue'
const props = defineProps<{
  reportLocale: Locale
  report: GeneratedReport
  patientName: string
  patientRegion: string
  upgrade: RouteLocationRaw
  myService?: RouteLocationRaw
}>()
const emit = defineEmits<{
  back: []
  consultation: []
  sample: []
}>()
const locale = computed(() => props.reportLocale)
const local = (zh:string,en:string)=>locale.value==='zh'?zh:en
const { entryHref } = useWhatsAppContact('report-result', locale)
const tx = <T,>(value: T) => translateSiteCopy(value, locale.value)
const data = computed(() => props.report.aning!)
const exchangeLabel = computed(() => {
  const amount = new Intl.NumberFormat(locale.value, { maximumFractionDigits: 4 }).format(data.value.rate)
  const label = locale.value === 'zh' ? '1 美元 ≈ ' + amount + ' 元' : '1 USD ≈ ' + amount + ' CNY'
  const day = data.value.rateDate
  if (!day) return label
  const age = Date.parse(props.report.generatedAt || props.report.date) - Date.parse(day)
  return !Number.isFinite(age) || age < 0 || age > 7 * 86400000 ? label + ' · ' + day : label
})
const b = computed(() => data.value.budget)
const planDisclaimer = computed(() => tx('以下费用供你规划来华预算，实际费用以医院账单为准。'))
const t = computed(() => data.value.team)
// Do not turn missing directory fields into a recommendation. Keep the
// underlying hospital indices intact for linked expert previews.
function populated(value?:string) {
  return !!value?.trim() && !/^(?:[—–-]|待(?:进一步|院方)?核实(?:服务)?|样稿未单列|待确认|待定|pending(?: verification| confirmation)?|to (?:be )?(?:confirm(?:ed)?|verified)|a confirmar|por confirmar|pendente|perlu (?:konfirmasi|disahkan)|belum (?:disahkan|dikonfirmasi)|TBD|N\/A)[.。]?$/i.test(value.trim())
}
const candidates = computed(() => t.value.hospitals.filter(h => populated(h.name?.split(' · ').pop())))
const siteDetails = computed(() => hospitalDetails(candidates.value))
const detailLabels = ['医院情况', '诊疗重点', '会诊方式', '国际患者服务', '适合的情况'] as const
const grouping = computed(() => comparisonRows(data.value))
// Both new and reopened reports arrive with the same sections.
// An absent price comparison does not invalidate the other decision points.
const w = computed(() => data.value.world)
const options = computed(() => b.value.singlePlan ? [b.value.standard] : [b.value.standard, b.value.alternative])
const offers = computed(() => pricedRoutes(data.value))
const markets = computed(() => new Set(offers.value.map(r => r.country)).size)
const chinaOnly = computed(() => markets.value === 1 && offers.value[0]?.currency === 'CNY')
// A treatment question may yield only a priced assessment or an alternative.
// Keep the report's overall stage, but label this table by what it contains.
const pricedMain = computed(() => offers.value.includes(w.value.routes[0]))
const serviceColumns = computed(() => plan.value.review || !pricedMain.value)
const hasExamples = computed(() => offers.value.some(r => r.visitQuote))
const priceHeading = computed(() => {
  if (!offers.value.length) return tx('这次就诊，哪些项目影响费用')
  if (chinaOnly.value) return tx('在中国，这次就诊要花多少钱')
  if (hasExamples.value) return tx('去各地看专科，初诊要花多少钱')
  if (!pricedMain.value) return tx('各地有哪些就诊项目，分别要多少钱')
  return plan.value.review ? plan.value.labels.world : heading('二、在世界各地治，分别要多少钱')
})
const priceIntro = computed(() => {
  if (chinaOnly.value) return tx('以下是本次在中国的自费医疗预算，机票和食宿另算。')
  if (hasExamples.value) return tx('以下是各家医院或诊所的自费示例。看看诊费包括什么，再加上可能需要的检查、机票和食宿。')
  return tx('按就诊项目看各地的自费预算，机票和食宿另算。')
})
const reminders = computed(() => (b.value.patientReminders ?? [])
  .filter(s => !/https?:|www\./i.test(s)).slice(0, 3))
const risk = computed(
  () =>
    data.value.alert ||
    props.report.layoutSections?.find((s) => s.key === 'outcome')?.blocks.find((x) => x.tone === 'danger')
      ?.description,
)
const issueDate = computed(() =>
  props.report.generatedAt
    ? new Date(props.report.generatedAt).toLocaleDateString(locale.value === 'zh' ? 'en-CA' : locale.value)
    : props.report.date,
)
const charges = computed(() => ({
  medical: chargeLines(b.value.medical),
  living: chargeLines(b.value.living),
  extras: chargeLines(b.value.extras ?? []),
}))
const listItems = (items: string[]) => items.join(locale.value === 'zh' ? '、' : ', ')
const medical = computed(() => sum(b.value.medical))
// A subtotal is never sent to the chart, the total field or the country
// ranking. Both currencies and the headline use the very same item set.
const priced = computed(() => sum(charges.value.medical.priced))
const separateLabel = computed(() => priced.value ? tx('小计未含') : tx('单独报价项目'))
const priceLabel = computed(() => priced.value ? tx('已列医疗费小计') : tx('单独报价项目'))
const baseAmount = computed(() => amount(priced.value) || tx('费用组成见下方'))
const perDay = computed(() => !!b.value.schedule?.dailyLiving)
const living = computed(() => sum(perDay.value ? b.value.living.slice(0, 3) : b.value.living))
const livingLabel = computed(() => perDay.value ? tx('一晚住宿及一天餐饮交通') : tx('在华生活'))
const subtotalPrefix = computed(() => !medical.value && priced.value ? priceLabel.value + ' · ' : '')
const planPrices = computed(() => [
  priced.value ? subtotalPrefix.value + planAmount(priced.value) : baseAmount.value,
  planAmount(b.value.alternativeCny) ||
    (b.value.alternativeBasis === 'variable' ? tx('按实际加做项目另计') : tx('按方案单独报价')),
])
const usd = (r: Range) =>
  r ? amount([r[0] / data.value.rate, r[1] / data.value.rate], 'USD') : ''
const summaryPrice = computed(() => {
  const range = priced.value
  if (!range) return baseAmount.value
  if (locale.value !== 'zh') return baseAmount.value.replace(' – ', '–')
  // Compact units must preserve the exact itemised subtotal.
  if (range[0] < 10000 || range.some(n => n % 100 !== 0))
    return baseAmount.value.replace(/^CNY /, '¥').replace(' – ', '–')
  return '¥' + [...new Set(range.map(n => n / 10000 + '万'))].join(' – ')
})
function duration(range: [number, number] | null, weeks = false) {
  if (!range) return ''
  const [low, high] = range
  const useWeeks = weeks && low >= 7 && low % 7 === 0 && high % 7 === 0
  const scale = useWeeks ? 7 : 1
  const unit = new Intl.NumberFormat(locale.value, {
    style: 'unit', unit: useWeeks ? 'week' : 'day', unitDisplay: 'long',
  })
  return (low === high ? '' : low / scale + '-') + unit.format(high / scale)
}
const plan = computed(() => planning(data.value, locale.value))
const values = computed(() => {
  const { guide, schedule, stay, course } = b.value
  const reference = schedule?.reference
  const { labels, first, stay: stayRange, tests, review, conflict } = plan.value
  const period = reference && (reference.range[0] === reference.range[1] ? '' : reference.range[0] + ' – ') + new Intl.NumberFormat(locale.value, {
    style: 'unit', unit: reference.unit, unitDisplay: 'long',
  }).format(reference.range[1])
  const days = schedule?.trips.length && schedule.trips.reduce<[number, number]>(
    ([lo, hi], [a, z]) => [lo + a, hi + z], [0, 0],
  )
  return [
    [!medical.value ? priceLabel.value : b.value.firstMonthIncluded ? local('评估及首月药费预算','Assessment and first month of medication') : review || plan.value.planningOnly ? labels.fee : tx('来华医疗费估算'),
      summaryPrice.value,
      b.value.firstMonthIncluded ? local('后续用药按实际疗程另计','Later medication depends on the treatment course') : review || plan.value.planningOnly ? labels.scope : guide?.captions[0]],
    !days && stayRange
      ? [tx('初诊在华停留参考'), duration(stayRange), labels.centre]
      : [tx('在华停留时间'), days ? duration(days) : review ? labels.stay : stay, review && !days ? labels.stayNote : guide?.captions[1]],
    !schedule?.arrival && first
      ? [tx('抵达后多久见到医生'), duration(first), labels.clinic]
      : [tx('抵达后多久见到医生'), schedule?.arrival ? duration(schedule.arrival) : labels.visitDate, guide?.captions[2]],
    tests
      ? [labels.tests, duration(tests), !days && stayRange ? labels.included : labels.optional]
      : conflict
        ? [labels.course, labels.decision, labels.condition]
        : [guide?.courseTitle ?? tx('主要治疗完整周期'), period || (schedule?.treatmentDays ? duration(schedule.treatmentDays, true) : course), guide?.captions[3]],
  ]
})
const colors = [
  '#f07c1a',
  '#ffae71',
  '#0f2e4e',
  '#a7bdcf',
  '#6ead96',
  '#dcad57',
  '#527a9a',
  '#875c45',
  '#e9c8ae',
]
const slices = computed(() => {
  let offset = 0
  const shares = medicalShares(b.value.medical, locale.value)
  return charges.value.medical.priced.map((row, i) => {
    const size = mid(medical.value) ? (mid(row.cny) / mid(medical.value)) * 100 : 0
    const start = offset
    offset += size
    return { ...row, start, size, share: shares[i], color: colors[i % colors.length] }
  })
})
const access = computed(() => grouping.value.comparable ? [] : accessRows(data.value))
const showAccess = computed(() => access.value.length > 1)
const primary = computed(() => showAccess.value ? access.value : grouping.value.table)
const radar = computed(() => plan.value.conflict ? [] : primary.value)
const comparable = computed(() => radar.value.length > 1 && (showAccess.value || hasDifferences(radar.value)))
const showChart = computed(() => grouping.value.comparable && comparable.value && radar.value.every(r =>
  r.scores.length === 5 && r.scores.every(v => v != null && Number.isFinite(v) && v >= 0 && v <= 10)))
const bars = computed(() => grouping.value.comparable ? radar.value.filter(r => r.usd && !r.visitQuote?.from) : [])
const peak = computed(() => Math.max(1, ...bars.value.map(x => x.usd![1])))
const chartStep = computed(() => {
  const step = Math.max(1, peak.value / 7)
  const unit = 10 ** Math.floor(Math.log10(step) - 1)
  return Math.ceil(step / unit) * unit
})
const waits = computed(() => grouping.value.comparable ?
  radar.value.filter(r => r.days).sort((a, b) => mid(a.days) - mid(b.days)) : [])
const longest = computed(() => Math.max(1, ...waits.value.map((x) => mid(x.days))))
const qa = computed(() => b.value.guide?.faq ?? [])
const open = ref(0)
const separator = computed(() => (locale.value === 'zh' ? '：' : ': '))
const narrative = b
const hospitalType = computed(() => {
  const first = candidates.value[0]?.level
  return candidates.value.length > 1 && populated(first) && candidates.value.every((h) => h.level === first) ? first : ''
})
const hospitalHeadings = computed(() => candidates.value.map(h => {
  const level = hasVolume(h.volume) && !hospitalType.value ? h.level : ''
  const distinct = (field: 'highlight' | 'tech' | 'fit') =>
    populated(h[field]) && candidates.value.every(other => other === h || other[field]?.trim() !== h[field]?.trim())
  const short = (s?: string) => !!s && s.length <= (locale.value === 'zh' ? 16 : 42)
  const highlight = distinct('highlight') ? h.highlight!.trim() : ''
  const badge = short(highlight) ? highlight :
    distinct('tech') && short(h.tech) ? h.tech.trim() : distinct('fit') && short(h.fit) ? h.fit.trim() : ''
  const tags = [...new Set([level, h.serviceLabel, badge]
    .filter((s): s is string => populated(s) && s !== h.name && s !== hospitalType.value)
    .map(s => s.trim()))]
  const description = !short(highlight) && !tags.includes(highlight) ? highlight : ''
  const summary = h.choiceSummary?.trim() || ''
  const choice = summary.startsWith(h.name + ' · ') ? summary.slice(h.name.length + 3).trim() : summary
  const fit = populated(choice) && ![h.fit, h.reason, highlight, ...tags].includes(choice) ? choice : ''
  return { tags, description, fit }
}))
function goToSection(key: string) {
  const el = document.getElementById(key)
  if (!el) return
  el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
  el.scrollIntoView({
    block: 'start',
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}
const contents = computed(() => [
  ['budget', plan.value.review ? '评估预算' : '治疗预算'],
  ['world', markets.value > 1 ? '各国费用' : '就诊费用'],
  ['compare', '方案对比'],
  ['hospitals', '候选医院'],
  ['specialists', '专科团队'],
  ['pathway', '就医流程'],
  ['upgrade', '报告升级'],
  ['services', '服务包'],
  ['faq', '常见问题'],
] as const)
// Older reports may contain a whole case history in the disease field.
const shortName = computed(() => {
  const subject = props.report.disease || b.value.disease
  if (!subject || /自述|疑似|可能|待(?:确诊|排|查|明确|评估)|考虑|未确诊|不能排除|尚不|症状|咨询|体检|无明确|检查结果/.test(subject)) return ''
  const name = subject.split(/[，；（(]/)[0]!.trim()
  return name.length <= 20 && !/^(你|患者|希望|想|已|根据)|[。；：\n]/.test(name) ? name : ''
})
const expertIndex = ref(0)
const previews = computed(() => props.report.expertPreviews?.map(expert => {
  const i = expert.hospitalIndex
  if (i != null) return { expert, centre: t.value.hospitals[i] }
  const candidates = t.value.hospitals.filter((h) =>
    h.doctors.some((d) => d.department === expert.department),
  )
  return { expert, centre: candidates.length === 1 ? candidates[0] : undefined }
}) ?? [])
const highlights = computed(() => {
  // Describe the team roles without attributing an institution's case volume to an individual.
  return t.value.roles.map(r => [r.title, r.description].filter(Boolean).join(separator.value))
})
const heading = (text: string) =>
  tx(text).replace(/^(?:[一二三四五六七八九十]+、|(?:[IVX]+|\d+)[.)、]\s*)/u, '')
const flow = ['线下付款', '上传病历', '获取专业报告', '沟通下一步']
const steps = [
  '先确认现有资料能否受理，再确认费用和付款方式。',
  '确认到账后，在网站上传病历资料。',
  '查看个性化评估与匹配的专家。',
  '与协调员确认就诊安排。',
]
const hasVolume = (value: string) => /\d/.test(value) && !/暂无|未核实|unknown|unverified/i.test(value)
const val = (s?: string) => (s ? tx(s) : '')
const article = ref<HTMLElement>()
const downloading = ref(false)
const downloadFailed = ref(false)
async function downloadPdf() {
  if (downloading.value) return
  downloading.value = true
  downloadFailed.value = false
  try {
    const { reportPdf } = await import('@/reportPdf/report')
    if (!article.value) throw new Error('Missing report')
    const blob = await reportPdf(article.value)
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'Univadoc-report.pdf'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 60000)
  } catch (error) {
    if (import.meta.env.DEV) console.error(error)
    downloadFailed.value = true
  } finally {
    downloading.value = false
  }
}
</script>

<template>
  <div class="aning" :lang="locale" translate="no" data-free-report-result>
    <ReportRail v-if="!plan.triage" :report-locale="locale" :sections="contents" @select="goToSection" />
    <article ref="article" data-figma-node="5522:2934">
      <nav class="tools" data-figma-node="5522:2935">
        <button type="button" @click="emit('back')">
          <img src="/images/figma/report-1222/2939.svg" alt="" />{{ tx('返回') }}
        </button>
        <span>{{ tx('可行性评估报告') }}</span>
        <button class="download" :disabled="downloading" :aria-busy="downloading" @click="downloadPdf">
          {{ tx('下载PDF发给家人或主治医生') }}
        </button>
      </nav>
      <p v-if="downloadFailed" class="note" role="alert">{{ tx('下载失败，请重试') }}</p>
      <header class="panel" data-figma-node="5522:2985">
        <p v-if="risk" class="note" role="alert">{{ risk }}</p>
        <div class="overview">
          <div class="summary">
            <small>{{ tx('已生成') }} · {{ issueDate }}</small>
            <h1 v-if="plan.triage">{{ report.subtitle || plan.labels.mismatch }}</h1>
            <h1 v-else>
              <template v-if="populated(patientName)">{{ tx('你好') }}{{ locale === 'zh' ? '，' : ', ' }}{{ patientName }}<br /></template>{{
                locale === 'zh' && shortName
                  ? '你的' + shortName + '来华就医评估报告已经准备好了'
                  : tx('你的来华就医评估报告已经准备好了')
              }}
            </h1>
            <p v-if="!plan.triage">
              {{
                tx(
                  '来中国看病，眼下能解决什么问题？大约要花多少钱、留多久？可以联系哪些医院、找哪类医生？这份报告帮你逐一了解。有疑问，随时问我们。',
                )
              }}
            </p>
            <div class="metadata">
              <span v-if="!plan.triage && populated(report.disease)"
                ><img src="/images/figma/report-1222/2995.svg" alt="" /><span
                  ><span class="field-label">{{ b.enquiryOnly ? tx('咨询主题') : tx('病例') }}{{ separator }}</span
                  >{{ report.disease }}</span
                ></span
              >
              <span v-if="populated(patientName)"
                ><img src="/images/figma/report-1222/3000.svg" alt="" /><span
                  ><span class="field-label">{{ tx('患者代号') }}{{ separator }}</span
                  >{{ patientName }}</span
                ></span
              >
              <span v-if="populated(report.id)"
                ><img src="/images/figma/report-1222/3004.svg" alt="" /><span
                  ><span class="field-label">{{ tx('报告编号') }}{{ separator }}</span
                  >{{ report.id }}</span
                ></span
              >
              <span v-if="!plan.triage"
                ><img src="/images/figma/report-1222/3010.svg" alt="" /><span
                  ><span class="field-label">{{ tx('汇率参考') }}{{ separator }}</span
                  ><span :title="data.rateDate">{{ exchangeLabel }}</span></span
                ></span
              >
            </div>
          </div>
          <aside v-if="b.score != null" data-figma-node="5522:3014" :aria-label="plan.scoreLabel">
            <strong data-figma-node="5522:3017">{{ b.score }}</strong><span class="score-unit" data-figma-node="5522:3018">{{ locale === 'zh' ? '/ 100分' : '/ 100' }}</span>
            <p data-figma-node="5522:3020">{{ plan.scoreLabel }}</p>
            <small class="score-note">{{ plan.scoreNote }}</small>
            <div class="score-track" data-figma-node="5522:3021" aria-hidden="true"><i :style="{ width: b.score + '%' }" /></div>
          </aside>
        </div>
        <a
          class="primary"
          :href="entryHref('report-result-top')"
          data-contact-entry="report-result-top"
          target="_blank"
          rel="noopener noreferrer"
          >{{ plan.triage ? tx('请帮我选合适的专科') : plan.labels.contact
          }}<img src="/images/figma/report-1222/3033.svg" alt=""
        /></a>
        <div class="intro" data-figma-node="5522:3036">
          <h3>{{ tx('阿宁对你说') }}</h3>
          <p class="message">{{ narrative.message }}</p>
          <p v-if="plan.triage && narrative.next">{{ narrative.next }}</p>
          <div v-if="!plan.triage">
            <b v-if="narrative.next">{{ tx('报告看完之后') }}{{ separator }}</b
            >{{ narrative.next }}
            <a href="#materials" @click.prevent="goToSection('materials')"
              >{{ tx('看看要准备哪些资料') }}<img src="/images/figma/report-1222/3046.svg" alt=""
            /></a>
          </div>
          <p v-if="!plan.triage && narrative.uncertainty">
            <b>{{ tx('最需要弄清的一点') }}{{ separator }}</b
            >{{ narrative.uncertainty }}
          </p>
        </div>
        <div v-if="!plan.triage" class="grid metrics">
          <div v-for="(v, i) in values" :key="i" class="metric">
            <small>{{ v[0] }}</small>
            <h3 :class="{
                detail: i > 0 && (v[1]?.length ?? 0) > 14,
                'long-price': i === 0 && (v[1]?.length ?? 0) > 14,
              }">
              {{ v[1] }}
            </h3>
            <small v-if="v[2]">{{ v[2] }}</small>
          </div>
        </div>
      </header>
      <template v-if="!plan.triage">
      <section id="budget">
        <h2 data-figma-node="5522:3069">
          <em>1</em>{{ plan.review ? plan.labels.budget : heading('一、来华治疗要花多少钱')
          }}<small>{{ tx('你最关心的问题，放在最前面') }}</small>
        </h2>
        <div class="panel" data-figma-node="5522:3074">
          <p class="info">
            {{ b.planComparison || planDisclaimer }}
          </p>
          <div v-if="b.standardDescription || (!b.singlePlan && b.alternativeDescription)" class="info">
            <b v-if="!b.singlePlan">{{ tx('方案对比') }}</b>
            <p v-if="b.standardDescription">
              <b class="method">{{ b.standard }}{{ separator }}</b
              >{{ b.standardDescription }}
            </p>
            <p v-if="!b.singlePlan && b.alternativeDescription">
              <b class="method">{{ b.alternative }}{{ separator }}</b
              >{{ b.alternativeDescription }}
            </p>
          </div>
          <div class="grid plans">
            <div v-for="(name, i) in options" :key="i" class="card" :style="b.singlePlan ? { gridColumn: '1 / -1' } : undefined">
              <b>{{ b.followingStage ? (i ? local('术后阶段','After surgery') : local('手术阶段','Surgery'))+' · ' : '' }}{{ val(name) }}</b>
              <template v-if="i && b.screeningOffers">
                <div v-for="offer in b.screeningOffers" :key="offer.label">
                  <h3>{{ offer.label }} · {{ listedAmount(offer.cny) }}</h3>
                  <small>{{ usd([offer.cny, offer.cny]) }}</small>
                </div>
              </template>
              <h3 v-else>{{ planPrices[i] }}</h3>
              <small v-if="i ? b.alternativeCny : priced">{{ usd(i ? b.alternativeCny : priced) }}</small>
              <p>{{ i ? b.alternativeNote : b.standardNote }}</p>
            </div>
          </div>
          <p v-if="b.planComparison" class="info">
            {{ planDisclaimer }}
          </p>
        </div>
        <div class="panel ringPanel" data-figma-node="5522:3104">
          <div class="ringArea card" data-figma-node="5522:3105" :class="{ partial: !medical }">
            <div v-if="!medical" class="partial-total" data-figma-node="5522:3106">
              <div class="partial-amount" data-figma-node="5522:3109">
                <strong>{{ baseAmount }}</strong>
                <span v-if="priced">{{ priceLabel }}</span>
              </div>
              <p v-if="charges.medical.separate.length" class="note" data-report-excluded>
                <b>{{ separateLabel }}{{ separator }}</b>
                {{ listItems(charges.medical.separate.flatMap(row => row.names)) }}
              </p>
            </div>
            <svg v-else viewBox="0 0 200 200" role="img" :aria-label="tx('医疗费用构成')">
              <circle
                v-for="(slice, i) in slices"
                :key="i"
                cx="100"
                cy="100"
                r="78"
                fill="none"
                :stroke="slice.color"
                stroke-width="39"
                pathLength="100"
                :stroke-dasharray="slice.size + ' 100'"
                :stroke-dashoffset="-slice.start"
                transform="rotate(-90 100 100)"
              />
              <text
                x="100"
                y="98"
                text-anchor="middle"
                fill="#123d63"
                font-size="14"
                font-weight="600"
                :textLength="summaryPrice.length > 12 ? 112 : undefined"
                lengthAdjust="spacingAndGlyphs"
              >
                {{ summaryPrice }}
              </text>
              <text
                x="100"
                y="119"
                text-anchor="middle"
                fill="#64748b"
                font-size="10"
                :textLength="tx('预计医疗费').length > 16 ? 104 : undefined"
                lengthAdjust="spacingAndGlyphs"
              >
                {{ tx('预计医疗费') }}
              </text>
            </svg>
            <div class="parts">
              <h3>{{ tx('医疗费用构成') }}</h3>
              <p v-for="(r, i) in slices" :key="i">
                <span class="swatch" :style="{ background: r.color }" />
                <span>{{ r.chartLabel || r.item }}</span>
                <strong>{{ amount(r.cny) }}</strong>
                <b v-if="r.share">{{ r.share }}</b>
              </p>
              <p v-if="living">
                {{ livingLabel }} ·
                {{ amount(living) }}
                · {{ tx('另计') }}
              </p>
              <p v-if="b.costAdvice" class="note">
                <b>{{ tx('阿宁解读') }}{{ separator }}</b
                >{{ b.costAdvice }}
              </p>
            </div>
          </div>
        </div>
        <div class="panel" data-figma-node="5522:3160" v-if="bars.length > 1">
          <h3>{{ plan.review ? plan.labels.world : tx('同一个病，不同选择，差多少钱') }}</h3>
          <div class="bars">
            <span class="scale" aria-hidden="true">
              <span v-for="n in 8" :key="n"
                >${{ Math.round((8 - n) * chartStep).toLocaleString('en-US') }}</span
              >
            </span>
            <div
              v-for="(r, i) in bars"
              :key="i"
              :style="{ '--bar-height': (r.usd![1] / (7 * chartStep)) * 280 + 'px' }"
            >
              <strong>{{ r.country }} · {{ r.visitQuote?.facility || r.method }}</strong
              ><i
                :style="{
                  height: 'var(--bar-height)',
                  '--amount': (r.usd![1] / peak) * 100 + '%',
                  background: i === 0 ? '#dd6b20' : colors[(i + 1) % colors.length],
                }"
              /><b>{{ amount(r.usd, 'USD') }}</b>
            </div>
          </div>
          <p>
            {{ tx('柱高按医疗费用上限绘制，食宿和交通另算。') }}
          </p>
        </div>
        <div class="panel" data-figma-node="5522:3257">
          <h3>{{ tx('这笔钱具体花在哪里') }}</h3>
          <div class="scroll">
            <table>
              <thead>
                <tr>
                  <th v-for="x in ['类别', '项目', '人民币', '美元', '说明']" :key="x">
                    {{ tx(x) }}
                  </th>
                </tr>
              </thead>
              <tbody v-for="(group, i) in [charges.medical, charges.living]" :key="i">
                <tr v-for="(l, j) in group.priced" :key="j">
                  <th v-if="j === 0" scope="rowgroup" :rowspan="group.priced.length">
                    {{ i ? tx('在华生活') : plan.review ? plan.labels.items : tx('治疗本身') }}
                  </th>
                  <td>{{ l.item }}<template v-if="i && perDay && !/(每晚|每天|每日|单次|一次性|per night|per day|once|por dia|por noite|sehari|semalam)/i.test(l.item)"> · {{ b.living.indexOf(l) === 0 ? tx('每晚') : b.living.indexOf(l) < 3 ? tx('每天') : tx('单次') }}</template></td>
                  <td>{{ amount(l.cny) }}</td>
                  <td>{{ usd(l.cny) }}</td>
                  <td>{{ l.note.replace(/https?:\/\/\S+/gi, '') }}</td>
                </tr>
                <tr v-if="i ? living : priced" class="sum">
                  <th colspan="2">
                    {{ i ? (perDay ? livingLabel : tx('生活费用另计')) : !medical ? priceLabel : plan.review ? plan.labels.total : tx('治疗费用合计') }}
                  </th>
                  <td>{{ i ? amount(living) : baseAmount }}</td>
                  <td colspan="2">{{ usd(i ? living : priced) }}</td>
                </tr>
                <tr v-if="group.separate.length" data-report-excluded>
                  <th scope="row">{{ i ? tx('生活费用另计') : separateLabel }}</th>
                  <td colspan="4">
                    <p v-for="(line, index) in group.separate" :key="index">
                      <b>{{ listItems(line.names) }}</b><template v-if="populated(line.note)">{{ separator }}{{ line.note }}</template>
                    </p>
                  </td>
                </tr>
              </tbody>
              <tbody v-if="charges.extras.priced.length" data-report-extras>
                <tr>
                  <th colspan="5">{{ tx('以下项目仅在需要时另收费。') }}</th>
                </tr>
                <tr v-for="(extra, index) in charges.extras.priced" :key="index">
                  <td>{{ tx('另计') }}</td>
                  <td>{{ extra.item }}</td>
                  <td>{{ amount(extra.cny) }}</td>
                  <td>{{ usd(extra.cny) }}</td>
                  <td>{{ extra.note }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="info">
            <b>{{ tx('关于价格的提醒') }}</b>
            <p v-for="(line, index) in charges.extras.separate" :key="'extra' + index" data-report-excluded>
              {{ tx('另计') }} · {{ listItems(line.names) }}<template v-if="populated(line.note)">{{ separator }}{{ line.note }}</template>
            </p>
            <p v-for="(line, i) in reminders" :key="i">{{ i + 1 }}. {{ line }}</p>
          </div>
        </div>
      </section>

      <section id="world">
        <h2 data-figma-node="5522:3358">
          <em>2</em>{{ priceHeading }}
          <small v-if="offers.length">{{ serviceColumns ? plan.labels.dimensions : tx('费用 · 技术 · 等待时间 · 疗效') }}</small>
        </h2>
        <p v-if="plan.conflict" class="panel">{{ plan.labels.conflict }}</p>
        <div v-else-if="!offers.length" class="panel">
          <p v-for="row in b.medical" :key="row.item"><b>{{ row.item }}</b> {{ amount(row.cny) }} {{ row.note }}</p>
          <p class="info">{{ b.costAdvice }}</p>
        </div>
        <div v-else class="panel" data-figma-node="5522:3363">
          <p class="info">{{ priceIntro }}</p>
          <div class="scroll">
            <table>
              <thead>
                <tr>
                  <th
                    v-for="x in serviceColumns
                      ? [tx('国家'), plan.labels.service, tx('费用'), plan.labels.contents, plan.labels.access, plan.labels.result]
                      : [tx('国家'), tx('治疗方式'), tx('费用'), tx('技术特点'), plan.labels.access, tx('预期效果与局限')]"
                    :key="x"
                  >
                    {{ tx(x) }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(r, i) in offers" :key="i">
                  <th>{{ r.country }}</th>
                  <td>
                    {{ val(r.method) }}
                    <small v-if="r.visitQuote && !r.method.includes(r.visitQuote.facility)">{{ r.visitQuote.facility }}</small>
                  </td>
                  <td class="market-price">
                    <template v-if="r === w.routes[1] && b.screeningOffers?.length">
                      <div v-for="offer in b.screeningOffers" :key="offer.label">
                        <b>{{ offer.label }} · {{ listedAmount(offer.cny, 'CNY ') }}</b>
                        <small>{{ usd([offer.cny, offer.cny]) }}</small>
                      </div>
                    </template>
                    <template v-else>
                      <b>{{ marketPrice(r) }}</b>
                      <small v-if="r.currency !== 'USD' && r.local && r.usd">≈ {{ marketPrice(r, true) }}</small>
                    </template>
                  </td>
                  <td>{{ r.tech }}</td>
                  <td>{{ r.wait }}</td>
                  <td>{{ populated(r.outcome) ? val(r.outcome) : '—' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-if="w.warning" class="note">
            {{ b.scoreBasis && locale === 'zh' ? w.warning.replace(/评分仅供方案比较。/, '') : w.warning }}
          </p>
        </div>
        <div v-if="waits.length" class="panel" data-figma-node="5522:3475">
          <h3>{{ tx('把等待时间单独拉出来看') }}</h3>
          <div class="wait-list">
            <div v-for="(r, i) in waits" :key="i" class="wait">
              <b>{{ r.country }} · {{ r.method }}</b>
              <div>
                <i
                  v-if="r.days"
                  :style="{
                    width: (mid(r.days) / longest) * 100 + '%',
                    background: colors[i % colors.length],
                  }"
                />
              </div>
              <span>{{ r.days ? r.days.join('–') + ' ' + tx('天') : r.wait }}</span>
            </div>
          </div>
          <p v-if="w.waitSummary" class="wait-caption">{{ w.waitSummary }}</p>
        </div>
      </section>
      <section id="compare">
        <h2 data-figma-node="5522:3533">
          <em>3</em>{{ !comparable && !plan.conflict ? tx('来华就诊，行前怎么准备') : showAccess ? tx('去各地看病，预约和准备有何不同') : showChart ? heading('三、一张图看懂各国差别') : plan.labels.table
          }}<small v-if="comparable">{{
            showAccess ? tx('国际患者就诊示例') : showChart ? tx('分数越高，对你越有利') : tx('方案对比')
          }}</small>
        </h2>
        <div class="panel" data-figma-node="5522:3538">
          <p v-if="!comparable" class="info">{{ plan.conflict ? plan.labels.conflict : w.interpretation.join(" ") }}</p>
          <div v-else class="coverage">
            <ReportCoverage :report-locale="locale" :show-chart="showChart" :access="showAccess" :assessment="plan.review ? plan.labels : undefined" :routes="radar" :samples="data.pricing?.studySamples">
              <div v-if="w.interpretation.length" class="info">
                <b>{{ plan.labels.takeaway }}</b>
                <p v-for="(x, i) in w.interpretation" :key="i">{{ i + 1 }}. {{ x }}</p>
              </div>
            </ReportCoverage>
          </div>
        </div>
      </section>

      <section id="hospitals">
        <h2 data-figma-node="5522:3623">
          <em>4</em>{{ heading('四、建议去的医院') }}<small v-if="hospitalType">{{ hospitalType }}</small>
        </h2>
        <div class="panel" data-figma-node="5522:3628">
          <div v-for="(h, i) in candidates" :key="i" class="hospital card">
            <h3>
              {{ h.name }}
              <small v-for="tag in hospitalHeadings[i]!.tags" :key="tag" :class="{ focus: tag === h.highlight }">{{ tag }}</small>
            </h3>
            <b v-if="hospitalHeadings[i]!.description">{{ hospitalHeadings[i]!.description }}</b>
            <p v-if="hospitalHeadings[i]!.fit">{{ hospitalHeadings[i]!.fit }}</p>
            <div class="grid">
              <div
                v-for="(x, j) in [
                  hasVolume(h.volume) ? h.volume : h.level || h.serviceLabel,
                  h.wait,
                  h.fee,
                  h.city,
                ]"
                :key="j"
                v-show="populated(x) && !(j === 2 && /待核实|unverified|未核价/i.test(x || ''))"
                class="metric"
              >
                <small>{{
                  tx(
                    [
                      hasVolume(h.volume) ? h.volumeLabel || '病例量' : h.levelLabel || '医院概况',
                      '就诊安排',
                      h.feeLabel || '费用或转诊',
                      '所在城市',
                    ][j]!,
                  )
                }}</small
                ><b>{{ val(x) }}</b>
              </div>
            </div>
            <p v-for="{ index, value } in siteDetails.rows[i]" :key="index" v-show="populated(value) && !hospitalHeadings[i]!.tags.includes(value.trim())">
              <b>{{ tx(detailLabels[index]!) }}{{ separator }}</b>{{ val(value) }}
            </p>
            <p v-if="populated(h.reason)" class="note">
              <b>{{ tx('为什么推荐它') }}{{ separator }}</b
              >{{ h.reason }}
            </p>
            <div class="chips">
              <b>{{ tx('会帮你对接') }}</b
              ><span
                v-for="d in h.contacts?.length ? h.contacts : h.doctors.map((d) => d.role || d.department)"
                :key="d"
                >{{ d }}</span
              >
            </div>
          </div>
          <p v-for="{ index, value } in siteDetails.shared" :key="index" v-show="populated(value)">
            <b>{{ tx(detailLabels[index]!) }}{{ separator }}</b>{{ val(value) }}
          </p>
          <p v-if="t.selection" class="info">{{ t.selection }}</p>
        </div>
      </section>

      <section id="specialists">
        <h2 data-figma-node="5522:3871">
          <em>5</em>{{ plan.review ? plan.labels.specialist : tx('哪些医生适合参与诊疗') }}<small v-if="t.teamCaption">{{ t.teamCaption }}</small>
        </h2>
        <div class="panel" data-figma-node="5522:3876">
          <h3 v-if="t.teamOverview">{{ t.teamOverview }}</h3>
          <div class="grid roles criteria" data-figma-node="5522:3880">
            <div
              v-for="(label, i) in [tx('病例量'), tx('学术地位'), tx('国际经验')]"
              :key="label"
              class="card"
            >
              <em>{{ i + 1 }}</em>
              <div>
                <b>{{ label }}</b>
                <p>
                  {{
                    [
                      tx('同类病例的接诊与治疗经验'),
                      tx('研究方向、论文与指南参与情况'),
                      tx('国际患者服务与沟通支持'),
                    ][i]
                  }}
                </p>
              </div>
            </div>
          </div>
          <p>
            {{ tx('升级后查看匹配的医生、专长及可核实的病例和论文资料。') }}
          </p>
          <div v-if="previews.length" class="locked-team" data-figma-node="5522:3908">
            <div
              v-for="({ expert, centre }, index) in previews"
              v-show="index === expertIndex"
              :key="index"
              class="locked-entry"
              data-report-preview
            >
              <div class="specialist">
                <div v-if="expert.portrait" class="anonymous">
                  <img :src="expert.portrait" alt="" width="72" height="72" />
                </div>
                <div class="expert-role">
                  <h3>{{ expert.role }}</h3>
                  {{ expert.department }}
                </div>
                <div class="fit" v-if="centre">
                  <b>{{ tx('适合的情况') }}</b>
                  <span>{{ centre.fit }}</span>
                  <small>{{ centre.city }} · {{ centre.level }}</small>
                </div>
                <ul v-if="centre">
                  <li v-for="line in highlights" :key="line">
                    <img src="/images/figma/report-1222/3947.svg" alt="" />{{ line }}
                  </li>
                </ul>
                <p v-else>
                  {{
                    tx('按专科匹配、同类病例经验、国际患者接诊、语言和排期筛选。具体医生和时间由医院确认。')
                  }}
                </p>
              </div>
              <div class="unlock">
                <div class="preview-count">
                  <b>{{ tx('专科团队') }}</b
                  ><strong
                    >{{ index + 1 }}<small> / {{ previews.length }}</small></strong
                  >
                </div>
                <div class="position-track">
                  <i :style="{ width: ((index + 1) / previews.length) * 100 + '%' }" />
                </div>
                <b
                  ><img src="/images/figma/report-1222/3991.svg" alt="" /> {{ tx('解锁后可见的专属信息') }}</b
                >
                <div class="locked-fields">
                  <p v-for="label in [tx('个人主诊'), tx('指南执笔'), tx('国际会诊安排')]" :key="label">
                    <span>{{ label }}<i class="locked-value" aria-hidden="true"></i></span>
                    <img src="/images/figma/report-1222/4003.svg" alt="" />
                  </p>
                </div>
                <RouterLink :to="upgrade"
                  ><img src="/images/figma/report-1222/4027.svg" alt="" />
                  {{ tx('升级专业报告') }}</RouterLink
                >
                <small>{{ tx('具体医生和时间由医院确认。') }}</small>
              </div>
            </div>
            <div class="dots" v-if="previews.length > 1">
              <button
                v-for="(entry, i) in report.expertPreviews"
                :key="i"
                :aria-label="entry.role + ' ' + (i + 1)"
                :aria-pressed="i === expertIndex"
                @click="expertIndex = i"
              ></button>
            </div>
          </div>
        </div>
      </section>

      <section id="pathway">
        <h2 data-figma-node="5522:4040">
          <em>6</em>{{ plan.review ? plan.labels.path : tx('从准备就医到回国随访') }}<small>{{ t.duration }}</small>
        </h2>
        <div class="panel" data-figma-node="5522:4045">
          <div class="path-intro">
            <h3>{{ tx('你的就医路径与时间线') }}</h3>
            <p>{{ plan.review ? plan.labels.itinerary : tx('哪些事能在出发前安排，哪些要等面诊后再决定') }}</p>
          </div>
          <div class="timeline-list">
            <div v-for="(s, i) in t.timeline" :key="i" class="timeline">
              <b
                ><em>{{ i + 1 }}</em
                >{{ s.time }} · {{ s.title }}</b
              >
              <p>{{ s.description }}</p>
            </div>
          </div>
        </div>
        <div class="panel" data-figma-node="5522:4075" id="materials">
          <h3>{{ tx('出发前，请尽量带上这些东西') }}</h3>
          <div class="materials-grid" data-figma-node="5522:4080">
            <div v-for="(m, i) in t.preparation" :key="i" class="metric left">
              <em>{{ i + 1 }}</em>
              <div>
                <b>{{ m.title }}</b>
                <p>{{ m.description }}</p>
              </div>
            </div>
          </div>
        </div>
        <div class="cover panel" data-figma-node="5522:4116">
          <div class="upgrade-badge">{{ tx('这份是免费初步评估 · 下一步') }}</div>
          <h2>{{ tx('把病历交给我们，换一份可以照着走的专业版报告') }}</h2>
          <p>{{ t.upgradeIntro || t.upgrade }}</p>
          <p v-if="t.costFactors">{{ t.costFactors }}</p>
          <div class="records">
            <p v-if="populated(t.requiredRecords)">
              <b>{{ tx('申请前先确认') }}</b> · {{ t.requiredRecords }}
            </p>
            <p v-if="populated(t.optional)">
              <b>{{ tx('有就交') }}</b> · {{ val(t.optional) }}
            </p>
            <p v-if="populated(t.background)">
              <b>{{ tx('说明一下') }}</b> · {{ val(t.background) }}
            </p>
          </div>
          <div class="grid">
            <div v-for="(x, i) in flow" :key="i" class="card">
              <b>{{ i + 1 }} · {{ tx(x) }}</b>
              <p>{{ tx(steps[i]!) }}</p>
            </div>
          </div>
          <div class="upgrade-actions">
            <RouterLink :to="myService || '/my-services'">
              {{ tx('我的服务') }}
            </RouterLink>
            <RouterLink :to="upgrade"
              >{{ tx('升级专业报告') }} <img src="/images/figma/report-1222/4166.svg" alt=""
            /></RouterLink>
            <a
              :href="entryHref('report-result-body')"
              data-contact-entry="report-result-body"
              target="_blank"
              rel="noopener noreferrer"
              >WhatsApp · {{ tx('人工咨询') }}</a
            >
            <button type="button" @click="emit('consultation')">{{ tx('问阿宁') }}</button>
          </div>
        </div>
      </section>
      <section id="upgrade">
        <h2 data-figma-node="5522:4176">
          <em>7</em
          >{{
            locale === 'zh'
              ? '免费初步评估 和 专业版报告，差在哪'
              : heading('七、免费初步评估和专业版报告，差在哪')
          }}<small>{{ tx('同一份病情，两种详细程度') }}</small>
        </h2>
        <div class="panel" data-figma-node="5522:4181">
          <p>{{ t.upgrade }}</p>
          <div class="scroll">
            <table>
              <thead>
                <tr>
                  <th>{{ tx('报告内容') }}</th>
                  <th>{{ tx('免费初步评估') }}</th>
                  <th>{{ tx('专业版报告') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(r, i) in comparisons" :key="i">
                  <th>{{ tx(r[0]) }}</th>
                  <td>{{ tx(r[1]) }}</td>
                  <td>{{ tx(r[2]) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <h3>{{ tx('一句话总结两者的差别') }}</h3>
          <div class="grid">
            <div v-for="(x, i) in [tx('免费初步评估'), tx('专业版报告')]" :key="i" class="card">
              <h3>{{ x }}</h3>
              <p v-for="(label, j) in ['费用', '方案', '医院', '后续安排']" :key="j">
                <b>{{ tx(label) }}{{ separator }}</b
                >{{
                  tx(
                    (i
                      ? ['结合个人方案核对项目和收费', '结合检查结果比较方案', '核对接诊与排期', '根据已有结果整理复查和随访问题']
                      : ['来华预算参考', '就诊方向', '候选名单', '提醒何时询问复查安排'])[j]!,
                  )
                }}
              </p>
            </div>
          </div>
          <div v-if="t.quoteNote || t.costFactors" class="note">
            <b>{{ tx('关于价格的提醒') }}</b>
            <p>{{ t.quoteNote || t.costFactors }}</p>
          </div>
        </div>
      </section>
      <section id="services">
        <h2 data-figma-node="5522:4254">
          <em>8</em>{{ heading('八、三种服务包')
          }}<small>{{ tx('价格和服务范围以正式报价为准。').replace(/。$/, '') }}</small>
        </h2>
        <div class="panel" data-figma-node="5522:4259">
          <p class="service-intro">{{ tx('先想清楚你需要书面意见、直接交流，还是让不同科室一起讨论。') }}</p>
          <div class="packages" data-figma-node="5522:4263">
            <div
              v-for="(pack, i) in report.packages.slice(0, 3)"
              :key="i"
              class="card offer"
              :class="{ featured: pack.highlight }"
            >
              <b>{{ pack.name }}</b>
              <h3 :class="{ unpriced: !pack.price }">{{ pack.price || tx('费用请与协调员确认。') }}</h3>
              <p>{{ b.guide?.serviceIntro[i] ?? val(pack.subtitle) }}</p>
              <p v-for="(x, j) in pack.features" :key="x">
                <img
                  :src="
                    pack.featureDetails?.[j]?.status === 'excluded'
                      ? '/images/figma/report-1222/4327.svg'
                      : '/images/figma/report-1222/4278.svg'
                  "
                  alt=""
                />
                {{ x }}
              </p>
            </div>
          </div>
          <p class="note">
            {{
              tx(
                '多学科会诊适合涉及多个专科、方案难以取舍或需要第二意见的情况。参与科室、形式和费用需事先确认。',
              )
            }}
          </p>
        </div>
      </section>
      <section id="faq">
        <h2 data-figma-node="5522:4470">
          <em>9</em>{{ heading('九、你可能想问的') }}<small>{{ tx('点开看你关心的问题') }}</small>
        </h2>
        <div class="panel" data-figma-node="5522:4475">
          <div class="question-list">
            <div v-for="(x, i) in qa" :key="i" class="question">
              <button :aria-expanded="open === i" @click="open = open === i ? -1 : i">
                {{ x[0] && tx(x[0]) }} <span>{{ open === i ? '−' : '+' }}</span>
              </button>
              <p v-show="open === i">{{ x[1] && tx(x[1]) }}</p>
            </div>
          </div>
        </div>
      </section>
      <section id="family" class="panel" data-figma-node="5522:4529">
        <div>
          <h3>💛 {{ heading('十、想对陪伴你的家人说几句') }}</h3>
          <p class="family-intro">{{ tx('面对治疗中的不确定性，家人可以从这几件事做起。') }}</p>
        </div>
        <div class="grid family" data-figma-node="5522:4533">
          <div v-for="(r, i) in (b.guide?.family ?? [])" :key="i" class="card">
            <b>{{ tx(r[0]) }}</b>
            <p>{{ r[1] }}</p>
          </div>
        </div>
      </section>
      </template>
      <p class="disclosure" data-figma-node="5522:4546">
        {{ tx('本报告为免费初步评估，仅供就医方向参考。治疗决定请和接诊医生共同作出。') }}
      </p>
    </article>
  </div>
</template>
<style src="./aning.css"></style>
