<script setup lang="ts">
import { computed, ref } from 'vue'
import ReportRail from './ReportRail.vue'
import type { RouteLocationRaw } from 'vue-router'
import type { GeneratedReport } from '@/services/reportSubmissions'
import { comparisons, questions, familyNotes } from '@/data/freeReportCopy'
import { useSiteCopy } from '@/i18n/siteCopy'
import { comparison } from '@/utils/reportComparison'
import { amount, mid, sum, type Range } from '@/utils/aning'
import { useWhatsAppContact } from '@/composables/useWhatsAppContact'
import ReportCoverage from './ReportCoverage.vue'
const { entryHref } = useWhatsAppContact('report-result')
const props = defineProps<{
  report: GeneratedReport
  patientName: string
  patientRegion: string
  upgrade: RouteLocationRaw
}>()
const emit = defineEmits<{
  back: []
  consultation: []
  sample: []
}>()
const { tx, locale } = useSiteCopy()
const data = computed(() => props.report.aning!)
const b = computed(() => data.value.budget)
const t = computed(() => data.value.team)
const w = computed(() => data.value.world)
const pending = computed(() => tx('待进一步核实'))
// Older snapshots mix patient notes, extra estimates and the audit trail.
const reminders = computed(() => {
  const source =
    b.value.patientReminders ??
    b.value.reminders.filter((s) => !/https?:|www\.| · |核对资料|^可行性评分|^Model feasibility/i.test(s))
  return source.filter((s) => !/https?:|www\./i.test(s)).slice(0, 3)
})
const risk = computed(
  () =>
    data.value.alert ||
    props.report.layoutSections?.find((s) => s.key === 'outcome')?.blocks.find((x) => x.tone === 'danger')
      ?.description,
)
const issueDate = computed(() =>
  props.report.generatedAt
    ? new Date(props.report.generatedAt).toLocaleDateString(locale.value)
    : props.report.date,
)
const medical = computed(() => sum(b.value.medical))
const living = computed(() => sum(b.value.living))
const standardPrice = computed(
  () => amount(medical.value) || props.report.plan.costBreakdown?.coreMedical.subtotal || pending.value,
)
const usd = (r: Range) =>
  r ? amount([r[0] / data.value.rate, r[1] / data.value.rate], 'USD') : pending.value
const summaryPrice = computed(() => {
  const range = medical.value
  if (!range || locale.value !== 'zh' || range[0] < 10000) return standardPrice.value
  const [low, high] = range
  return '¥' + Math.floor(low / 1000) / 10 + '万' + ' – ' + Math.ceil(high / 1000) / 10 + '万'
})
function timeMetric(title: string, copy: string, preferLast = false) {
  const times = Array.from(
    (copy || '').matchAll(
      /(?:约|大约|至少|最多|about |around |up to |aproximadamente |cerca de |sekitar |kira-kira )?\d+(?:[.,]\d+)?(?:\s*(?:至|到|[-–—~～]|to|a|hingga)\s*\d+(?:[.,]\d+)?)?\s*(?:个?月|周|天|日|星期|days?|weeks?|months?|dias?|semanas?|meses|hari|minggu|bulan)/gi,
    ),
  )
  const time = preferLast ? times[times.length - 1]?.[0] : times[0]?.[0]
  return time ? [title, time, copy.trim() === time ? '' : copy] : [title, copy || pending.value]
}
const values = computed(() => [
  [tx('来华治疗总预算'), standardPrice.value, tx('仅计医疗，生活费用另列')],
  timeMetric(tx('在华停留时间'), b.value.stay),
  timeMetric(tx('抵达后多久见到医生'), b.value.firstVisit),
  timeMetric(tx('主要治疗完整周期'), b.value.course, true),
])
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
  return b.value.medical.map((row, i) => {
    const size = mid(medical.value) ? (mid(row.cny) / mid(medical.value)) * 100 : 0
    const start = offset
    offset += size
    return { ...row, start, size, color: colors[i % colors.length] }
  })
})
const radar = computed(() =>
  w.value.routes.filter((r, i, rows) => rows.findIndex((x) => x.country === r.country) === i).slice(0, 3),
)
// Compare standard routes across countries. Never substitute another method's amount.
const bars = computed(() =>
  [...new Set([radar.value[0], w.value.routes[1], ...radar.value.slice(1).reverse()])].filter(
    (r): r is (typeof w.value.routes)[number] => !!r?.usd,
  ),
)
const peak = computed(() => Math.max(1, ...bars.value.map((x) => mid(x.usd))))
const chartStep = computed(() => {
  const step = peak.value / 7
  const unit = 10 ** Math.floor(Math.log10(step) - 1)
  return Math.ceil(step / unit) * unit
})
const waits = computed(() =>
  w.value.routes
    .filter((r, i, a) => a.findIndex((x) => x.country === r.country) === i)
    .sort((a, b) => (a.days ? mid(a.days) : Infinity) - (b.days ? mid(b.days) : Infinity)),
)
const longest = computed(() => Math.max(1, ...waits.value.map((x) => mid(x.days))))
const oldRows = computed(() =>
  props.report.plan.costBreakdown &&
  w.value.routes.every((r) => !r.currency && !r.method && !r.local && !r.usd)
    ? comparison(props.report).rows
    : [],
)
const qa = computed(() => [
  questions[0]!,
  [tx('这份报告里的费用准不准？'), tx('这里只是初步预算，需按检查结果和医院书面报价核对。')],
  questions[2]!,
  questions[4]!,
  [
    t.value.advancedQuestion || tx('更贵的技术一定更好吗？'),
    t.value.advancedAnswer || tx('请医生结合适应条件、风险和预期获益评估。'),
  ],
  questions[3]!,
  [tx('大概要在中国待多久？'), b.value.stay || pending.value],
])
const open = ref(0)
const scoreLabel = computed(() => (b.value.scoreBasis ? tx('就医准备度') : tx('来华就医可行性评分')))
const checkpoints = computed(() => {
  const c = b.value.scoreBasis?.checks
  if (!c) return []
  return [
    [tx('专科机构'), c.site, 20],
    [tx('国内研究'), c.domesticStudy, 15],
    [tx('公开收费项目'), c.tariff, 15],
    [tx('另一独立收费来源'), c.secondIssuer, 5],
    [tx('其他公开资料'), c.publication, 10],
    [tx('沟通语言'), c.language, 10],
    [tx('期望就诊时间'), c.timing, 10],
    [tx('就医诉求'), c.request, 5],
    [tx('已解析资料'), c.records, 10],
  ] as const
})
const scoreDetail = computed(() => {
  const f = b.value.factors
  if (!f || f.access + f.pathway + f.logistics + f.readiness !== b.value.score) return ''
  return [
    scoreLabel.value,
    tx('专科与技术可及性') + ' ' + f.access + '/35',
    tx('诊疗路径') + ' ' + f.pathway + '/30',
    tx('行程与随访') + ' ' + f.logistics + '/20',
    tx('材料准备度') + ' ' + f.readiness + '/15',
  ].join(' · ')
})
const labels = ['书面评估基础包', '标准面诊包', '深度面诊包']
const axes = ['病理与病情', '治疗路径与方案', '费用明细', '医院与专家', '新药与新技术', '检查清单']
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
const contents = [
  ['budget', '治疗预算'],
  ['world', '各国费用'],
  ['compare', '方案对比'],
  ['hospitals', '候选医院'],
  ['specialists', '专科团队'],
  ['pathway', '就医流程'],
  ['upgrade', '报告升级'],
  ['services', '服务包'],
  ['faq', '常见问题'],
] as const
// Older reports may contain a whole case history in the disease field.
const shortName = computed(() => {
  const name = (b.value.disease || props.report.disease).split(/[，；（(]/)[0]!.trim()
  return name.length <= 20 && !/^(你|患者)|[。；：\n]/.test(name) ? name : ''
})
const expertIndex = ref(0)
const expert = computed(() => props.report.expertPreviews?.[expertIndex.value])
const centre = computed(() => {
  const i = expert.value?.hospitalIndex
  if (i != null) return t.value.hospitals[i]
  const candidates = t.value.hospitals.filter((h) =>
    h.doctors.some((d) => d.department === expert.value?.department),
  )
  return candidates.length === 1 ? candidates[0] : undefined
})
const highlights = computed(() => {
  const h = centre.value
  return h ? [h.profile, h.tech, h.mdt, h.international, h.reason].filter(Boolean) : []
})
const heading = (text: string) =>
  tx(text).replace(/^(?:[一二三四五六七八九十]+、|(?:[IVX]+|\d+)[.)、]\s*)/u, '')
const flow = ['线下付款', '上传病历', '获取专业报告', '沟通下一步']
const steps = [
  '通过 WhatsApp 确认费用和付款方式。',
  '确认到账后，在网站上传病历资料。',
  '查看个性化评估与匹配的专家。',
  '与协调员确认就诊安排。',
]
const hasVolume = (value: string) => /\d/.test(value) && !/暂无|未核实|unknown|unverified/i.test(value)
const val = (s?: string) => (s ? tx(s) : pending.value)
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
  <div class="aning" data-free-report-result>
    <ReportRail :sections="contents" @select="goToSection" />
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
        <div class="overview">
          <div class="summary">
            <small>{{ tx('已生成') }} · {{ issueDate }}</small>
            <h1>
              {{ tx('你好') }}{{ locale === 'zh' ? '，' : ', ' }}{{ patientName }}<br />{{
                locale === 'zh' && shortName
                  ? '你的' + shortName + '来华就医评估报告已经准备好了'
                  : tx('你的来华就医评估报告已经准备好了')
              }}
            </h1>
            <p>
              {{
                tx(
                  '我们把“能不能来、要花多少钱、去哪家医院、看哪位医生、大概要多久”这五件事，一次性给你讲清楚。你可以慢慢看，有任何一处看不明白，随时问我们。',
                )
              }}
            </p>
            <div class="metadata">
              <span
                ><img src="/images/figma/report-1222/2995.svg" alt="" />{{ tx('病例') }} ·
                {{ report.disease }}</span
              >
              <span
                ><img src="/images/figma/report-1222/3000.svg" alt="" />{{ tx('患者代号') }} ·
                {{ patientName }}</span
              >
              <span
                ><img src="/images/figma/report-1222/3004.svg" alt="" />{{ tx('报告编号') }} ·
                {{ report.id }}</span
              >
              <span><img src="/images/figma/report-1222/3010.svg" alt="" />1 USD ≈ {{ data.rate }} CNY</span>
            </div>
          </div>
          <aside data-figma-node="5522:3014">
            <strong>{{ b.score ?? '—' }}</strong> / 100
            <details v-if="scoreDetail" class="score-detail">
              <summary>{{ scoreLabel }}</summary>
              <p>{{ scoreDetail }}</p>
              <template v-if="checkpoints.length">
                <ul>
                  <li v-for="[label, met, points] in checkpoints" :key="label">
                    <span>{{ label }}</span
                    ><span>{{ met ? points : 0 }}/{{ points }}</span>
                  </li>
                </ul>
                <p>{{ tx('仅反映已核实的信息和准备进度，不代表疗效或能否接诊。') }}</p>
              </template>
            </details>
            <p v-else>{{ tx('来华就医可行性评分') }}</p>
            <div class="score-track"><i :style="{ width: b.score + '%' }" /></div>
          </aside>
        </div>
        <a
          class="primary"
          :href="entryHref('report-result-top')"
          data-contact-entry="report-result-top"
          target="_blank"
          rel="noopener noreferrer"
          >{{ tx('看完想算准自己的费用？把病历发给我们')
          }}<img src="/images/figma/report-1222/3033.svg" alt=""
        /></a>
        <p v-if="risk" class="note" role="alert">{{ risk }}</p>
        <div class="intro" data-figma-node="5522:3036">
          <h3>{{ tx('阿宁对你说') }}</h3>
          <p class="message">{{ b.message }}</p>
          <div>
            {{ b.next }}
            <a href="#materials" @click.prevent="goToSection('materials')"
              >{{ tx('看看要准备哪些资料') }}<img src="/images/figma/report-1222/3046.svg" alt=""
            /></a>
          </div>
          <p>{{ b.uncertainty }}</p>
        </div>
        <div class="grid metrics">
          <div v-for="(v, i) in values" :key="i" class="metric">
            <small>{{ v[0] }}</small>
            <h3 :class="{ detail: i > 0 && (v[1]?.length ?? 0) > 14 }">
              {{ i === 0 ? summaryPrice : v[1] || pending }}
            </h3>
            <small v-if="v[2]">{{ v[2] }}</small>
          </div>
        </div>
      </header>
      <section id="budget">
        <h2 data-figma-node="5522:3069">
          <em>1</em>{{ heading('一、来华治疗要花多少钱')
          }}<small>{{ tx('你最关心的问题，放在最前面') }}</small>
        </h2>
        <div class="panel" data-figma-node="5522:3074">
          <p class="info">
            {{
              b.planComparison ||
              tx('以下为模型估算，供规划使用。治疗方案需经医生评估，最终金额以医院账单为准。')
            }}
          </p>
          <div v-if="b.standardDescription || b.alternativeDescription" class="info">
            <b>{{ tx('方案对比') }}</b>
            <p v-if="b.standardDescription">{{ b.standard }} · {{ b.standardDescription }}</p>
            <p v-if="b.alternativeDescription">{{ b.alternative }} · {{ b.alternativeDescription }}</p>
          </div>
          <div class="grid plans">
            <div v-for="(name, i) in [b.standard, b.alternative]" :key="i" class="card">
              <b> {{ i ? tx('备选方案') : tx('常规方案') }} · {{ val(name) }}</b>
              <h3>
                {{
                  (i ? amount(b.alternativeCny) || tx('需单独询价') : standardPrice)
                    .replace(/^CNY /, '¥')
                    .replace(' – ', ' – ¥')
                }}
              </h3>
              <small v-if="i ? b.alternativeCny : medical">{{ usd(i ? b.alternativeCny : medical) }}</small>
              <p>{{ i ? b.alternativeNote : b.standardNote }}</p>
            </div>
          </div>
          <p v-if="b.planComparison" class="info">
            {{ tx('以下为模型估算，供规划使用。治疗方案需经医生评估，最终金额以医院账单为准。') }}
          </p>
        </div>
        <div class="panel ringPanel" data-figma-node="5522:3104">
          <div class="ringArea card" data-figma-node="5522:3105" :class="{ partial: !medical }">
            <div v-if="!medical">{{ standardPrice }}</div>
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
                :textLength="tx('预计总花费').length > 16 ? 104 : undefined"
                lengthAdjust="spacingAndGlyphs"
              >
                {{ tx('预计总花费') }}
              </text>
            </svg>
            <div class="parts">
              <h3>{{ tx('医疗费用构成') }}</h3>
              <p v-for="(r, i) in slices" :key="i">
                <span class="swatch" :style="{ background: r.color }" />
                <span>{{ r.chartLabel || r.item }}</span>
                <strong>{{ amount(r.cny) || pending }}</strong>
                <b v-if="medical">{{ Math.round(r.size) }}%</b>
              </p>
              <p>
                {{ tx('在华生活') }} ·
                {{ amount(living) || report.plan.costBreakdown?.living.subtotal || pending }}
                · {{ tx('另计') }}
              </p>
              <p class="note">{{ b.costAdvice }}</p>
            </div>
          </div>
        </div>
        <div class="panel" data-figma-node="5522:3160" v-if="bars.length">
          <h3>{{ tx('同一个病，不同选择，差多少钱') }}</h3>
          <div class="bars">
            <span class="scale" aria-hidden="true">
              <span v-for="n in 8" :key="n"
                >${{ Math.round((8 - n) * chartStep).toLocaleString('en-US') }}</span
              >
            </span>
            <div
              v-for="(r, i) in bars"
              :key="i"
              :style="{ order: -i, '--bar-height': (mid(r.usd) / (7 * chartStep)) * 280 + 'px' }"
            >
              <strong>{{ r.country }} · {{ r.method }}</strong
              ><i
                :style="{
                  height: 'var(--bar-height)',
                  '--amount': (mid(r.usd) / peak) * 100 + '%',
                  background: i === 0 ? '#dd6b20' : ['#12395e', '#64748b', '#94a3b8'][bars.length - i - 1],
                }"
              /><b>{{ amount(r.usd, 'USD') || pending }}</b>
            </div>
          </div>
          <p>
            {{ tx('费用图按区间中点绘制。没有报价的项目留空，生活费不计入治疗费。') }}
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
              <tbody v-for="(group, i) in [b.medical, b.living]" :key="i">
                <tr v-for="(l, j) in group" :key="j">
                  <th v-if="j === 0" scope="rowgroup" :rowspan="group.length">
                    {{ i ? tx('在华生活') : tx('治疗本身') }}
                  </th>
                  <td>{{ l.item }}</td>
                  <td>{{ amount(l.cny) || pending }}</td>
                  <td>{{ usd(l.cny) }}</td>
                  <td>{{ l.note.replace(/https?:\/\/\S+/gi, '') }}</td>
                </tr>
                <tr class="sum">
                  <th colspan="2">
                    {{ i ? tx('生活费用另计') : tx('治疗费用合计') }}
                  </th>
                  <td>
                    {{
                      i
                        ? amount(living) || report.plan.costBreakdown?.living.subtotal || pending
                        : standardPrice
                    }}
                  </td>
                  <td colspan="2">{{ usd(i ? living : medical) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="info">
            <b>{{ tx('关于价格的提醒') }}</b>
            <p v-for="(line, i) in reminders" :key="i">{{ i + 1 }}. {{ line }}</p>
          </div>
        </div>
      </section>

      <section id="world">
        <h2 data-figma-node="5522:3358">
          <em>2</em>{{ heading('二、在世界各地治，分别要多少钱')
          }}<small>{{ tx('费用 · 技术 · 等待时间 · 疗效') }}</small>
        </h2>
        <div class="panel" data-figma-node="5522:3363">
          <p class="info">
            {{ tx('按国家与治疗方式比较自费医疗预算，不含机票和住宿。各地收治条件和统计范围可能不同。') }}
          </p>
          <div class="scroll">
            <table>
              <thead>
                <tr>
                  <th
                    v-for="x in ['国家', '治疗方式', '费用', '技术特点', '多久能开始治', '疗效数据']"
                    :key="x"
                  >
                    {{ tx(x) }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(r, i) in w.routes" :key="i">
                  <th>{{ r.country }}</th>
                  <td>{{ val(r.method) }}</td>
                  <td>
                    <b>{{
                      amount(r.local, r.currency) ||
                      amount(r.usd, 'USD') ||
                      oldRows[i]?.fee ||
                      tx('需单独询价')
                    }}</b
                    ><small v-if="r.currency !== 'USD' && r.local && r.usd">{{ amount(r.usd, 'USD') }}</small>
                  </td>
                  <td>{{ r.tech }}</td>
                  <td>{{ r.wait }}</td>
                  <td>{{ val(r.outcome) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-if="w.warning" class="note">
            {{ b.scoreBasis && locale === 'zh' ? w.warning.replace(/评分仅供方案比较。/, '') : w.warning }}
          </p>
        </div>
        <div class="panel" data-figma-node="5522:3475">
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
              <span>{{ r.days ? r.days.join('–') + ' ' + tx('天') : r.wait || pending }}</span>
            </div>
          </div>
          <p v-if="w.waitSummary" class="wait-caption">{{ w.waitSummary }}</p>
        </div>
      </section>
      <section id="compare">
        <h2 data-figma-node="5522:3533">
          <em>3</em>{{ heading('三、一张图看懂各国差别') }}<small>{{ tx('方案对比') }}</small>
        </h2>
        <div class="panel" data-figma-node="5522:3538">
          <div class="coverage">
            <ReportCoverage :routes="radar" :samples="data.pricing?.studySamples">
              <div v-if="w.interpretation.length" class="info">
                <b>{{
                  w.interpretation.length === 3 ? tx('这图怎么看，我帮你总结成三句') : tx('方案对比')
                }}</b>
                <p v-for="(x, i) in w.interpretation" :key="i">{{ i + 1 }}. {{ x }}</p>
              </div>
            </ReportCoverage>
          </div>
        </div>
      </section>

      <section id="hospitals">
        <h2 data-figma-node="5522:3623"><em>4</em>{{ heading('四、建议去的医院') }}</h2>
        <div class="panel" data-figma-node="5522:3628">
          <div v-for="(h, i) in t.hospitals" :key="i" class="hospital card">
            <h3>
              {{ h.name }} <small>{{ [h.level, h.serviceLabel].filter(Boolean).join(' · ') }}</small>
            </h3>
            <b v-if="h.highlight">{{ h.highlight }}</b>
            <div class="grid">
              <div
                v-for="(x, j) in [
                  hasVolume(h.volume) ? h.volume : h.level || h.serviceLabel,
                  h.wait,
                  h.fee,
                  h.city,
                ]"
                :key="j"
                class="metric"
              >
                <small>{{
                  tx(
                    [
                      hasVolume(h.volume) ? h.volumeLabel || '病例量或机构定位' : '机构定位',
                      '从接诊到开始治疗',
                      h.feeLabel || '费用或转诊',
                      '所在城市',
                    ][j]!,
                  )
                }}</small
                ><b>{{ val(x) }}</b>
              </div>
            </div>
            <p v-for="(x, j) in [h.profile, h.tech, h.mdt, h.international, h.fit]" :key="j">
              <b>{{ tx(['医院情况', '治疗技术', '会诊方式', '国际患者服务', '最适合'][j]!) }} · </b
              >{{ val(x) }}
            </p>
            <p v-if="h.reason" class="note">{{ tx('为什么推荐它') }} · {{ h.reason }}</p>
            <div class="chips">
              <b>{{ tx('会帮你对接') }}</b
              ><span
                v-for="d in h.contacts?.length ? h.contacts : h.doctors.map((d) => d.role || d.department)"
                :key="d"
                >{{ d }}</span
              >
            </div>
          </div>
          <template v-for="h in t.hospitals" :key="h.name"
            ><p v-if="h.choiceSummary">{{ h.choiceSummary }}</p></template
          >
          <p v-if="t.selection" class="info">{{ t.selection }}</p>
        </div>
      </section>

      <section id="specialists">
        <h2 data-figma-node="5522:3871"><em>5</em>{{ tx('将由哪些医生为你治疗') }}</h2>
        <div class="panel" data-figma-node="5522:3876">
          <h3 v-if="t.teamCaption || t.teamOverview">{{ t.teamCaption || t.teamOverview }}</h3>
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
            {{ t.teamCaption && t.teamOverview ? t.teamOverview : '' }}
            {{ tx('升级后查看匹配的医生、专长及可核实的病例和论文资料。') }}
          </p>
          <div v-if="expert" class="locked-team" data-figma-node="5522:3908">
            <div class="locked-entry">
              <div class="specialist">
                <div v-if="expert.portrait" class="anonymous">
                  <img :src="expert.portrait" alt="" width="72" height="72" />
                </div>
                <div class="expert-role">
                  <h3>{{ expert.role }}</h3>
                  {{ expert.department }}
                </div>
                <div class="fit" v-if="centre">
                  <b>{{ tx('适配环节') }}</b>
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
                    >{{ expertIndex + 1 }}<small> / {{ report.expertPreviews!.length }}</small></strong
                  >
                </div>
                <div class="position-track">
                  <i :style="{ width: ((expertIndex + 1) / report.expertPreviews!.length) * 100 + '%' }" />
                </div>
                <b
                  ><img src="/images/figma/report-1222/3991.svg" alt="" /> {{ tx('解锁后可见的专属信息') }}</b
                >
                <div class="locked-fields">
                  <p v-for="label in [tx('个人主诊'), tx('指南执笔'), tx('国际会诊安排')]" :key="label">
                    {{ label }}<img src="/images/figma/report-1222/4003.svg" alt="" />
                  </p>
                </div>
                <RouterLink :to="upgrade"
                  ><img src="/images/figma/report-1222/4027.svg" alt="" />
                  {{ tx('升级专业报告') }}</RouterLink
                >
                <small>{{ tx('具体医生和时间由医院确认。') }}</small>
              </div>
            </div>
            <div class="dots" v-if="report.expertPreviews!.length > 1">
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
          <em>6</em>{{ tx('从现在到治疗，一共分四步') }}<small>{{ t.duration }}</small>
        </h2>
        <div class="panel" data-figma-node="5522:4045">
          <div class="path-intro">
            <h3>{{ tx('你的就医路径与时间线') }}</h3>
            <p>{{ tx('来华几次、每次多久、每一步做什么——出发前心里就有数') }}</p>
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
            <p>
              <b>{{ tx('必交') }}</b> ·
              {{
                [t.requiredRecords, t.requiredTests].filter(Boolean).join(' · ') ||
                t.preparation
                  .filter((x) => !/既往|以往|之前/.test(x.title))
                  .map((x) => x.title)
                  .join(' · ')
              }}
            </p>
            <p>
              <b>{{ tx('有就交') }}</b> · {{ val(t.optional) }}
            </p>
            <p>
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
                  <th>{{ tx(axes[i]!) }}</th>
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
              <p v-for="(label, j) in ['费用', '方案', '医院', '预后']" :key="j">
                {{ tx(label) }} ·
                {{
                  tx(
                    (i
                      ? ['按病历和医院报价核实', '结合检查结果比较方案', '核对接诊与排期', '结合分期解读证据']
                      : ['初步区间', '治疗方向', '候选名单', '群体资料参考'])[j]!,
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
          <p class="service-intro">{{ tx('服务范围和费用以书面确认为准。') }}</p>
          <div class="packages" data-figma-node="5522:4263">
            <div
              v-for="(pack, i) in report.packages.slice(0, 3)"
              :key="i"
              class="card offer"
              :class="{ featured: pack.highlight }"
            >
              <b>{{ tx(labels[i]!) }}</b>
              <h3 :class="{ unpriced: !pack.price }">{{ pack.price || tx('费用请与协调员确认。') }}</h3>
              <p>{{ val(pack.subtitle) }}</p>
              <p v-for="x in pack.features" :key="x">
                <img
                  :src="
                    /^不含/.test(x)
                      ? '/images/figma/report-1222/4327.svg'
                      : '/images/figma/report-1222/4278.svg'
                  "
                  alt=""
                />
                {{ tx(x) }}
              </p>
              <RouterLink :to="upgrade">{{ tx('查看套餐') }} →</RouterLink>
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
          <div v-for="(r, i) in familyNotes" :key="i" class="card">
            <b>{{ tx(r[0]) }}</b>
            <p>{{ i === 1 && t.family ? t.family : tx(r[1]) }}</p>
          </div>
        </div>
      </section>
      <p class="disclosure" data-figma-node="5522:4546">
        {{ tx('本报告为免费初步评估，仅供就医方向参考。治疗决定请和接诊医生共同作出。') }}
      </p>
    </article>
  </div>
</template>
<style src="./aning.css"></style>
