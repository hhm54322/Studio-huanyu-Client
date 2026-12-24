<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useSiteCopy } from '@/i18n/siteCopy'
import { formatReportQuote } from '@/data/reportComparison'
import type { GeneratedReport, ReportComparisonAxis, ReportTreatmentComparison } from '@/services/reportSubmissions'

const props = defineProps<{ report: GeneratedReport }>()
const ReportRadarChart = defineAsyncComponent(() => import('./ReportRadarChart.vue'))
const { tx, locale } = useSiteCopy()
const pending = '待进一步核实'
const options = computed(() => props.report.treatmentComparisons || [])
const sourceMap = computed(() => new Map(props.report.comparisonSources?.map(source => [source.id, source])))
const axes: Array<{ id: ReportComparisonAxis; label: string }> = [
  { id: 'cost', label: '费用' },
  { id: 'technology', label: '医疗技术' },
  { id: 'wait', label: '诊疗效率' },
  { id: 'outcome', label: '疗效数据' },
  { id: 'experience', label: '就医体验' },
]
const ratingRows = computed(() => (props.report.radarComparison?.series || []).flatMap((series) => {
  const option = options.value.find(entry => entry.id === series.optionId)
  return option ? [{ ...series, name: `${option.region} · ${option.treatment}` }] : []
}))
const readyToPlot = computed(() => ratingRows.value.length >= 2 && ratingRows.value.every(
  row => axes.every(axis => typeof row.scores[axis.id]?.value === 'number'),
))
const plotSeries = computed(() => readyToPlot.value ? ratingRows.value.map(row => ({
  name: row.name,
  values: axes.map(axis => row.scores[axis.id]!.value!),
})) : [])
const fromEvent = { records_received: '收到完整资料', preassessment_approved: '预审通过' } as const
const toEvent = { first_consultation: '首次会诊', treatment_start: '开始治疗' } as const
const waitUnit = { calendar_days: '自然日', business_days: '工作日' } as const

function sourceLabel(id: string) {
  const source = sourceMap.value.get(id)
  return source ? `${source.title} · ${source.verifiedOn}` : tx(pending)
}

function waitDuration(wait: NonNullable<ReportTreatmentComparison['wait']>) {
  const range = wait.min === wait.max ? wait.min : `${wait.min} - ${wait.max}`
  return `${range} ${tx(waitUnit[wait.unit])}`
}
</script>

<template>
  <div class="comparison-details">
    <div class="evidence-table-wrap" tabindex="0" role="region" :aria-label="tx('地区与疗法对比')">
      <table class="evidence-table evidence-table--options">
        <thead><tr>
          <th scope="col">{{ tx('国家/地区') }}</th>
          <th scope="col">{{ tx('治疗方式') }}</th>
          <th scope="col">{{ tx('预计费用') }}</th>
          <th scope="col">{{ tx('医疗技术') }}</th>
          <th scope="col">{{ tx('等待时间') }}</th>
          <th scope="col">{{ tx('疗效数据') }}</th>
        </tr></thead>
        <tbody v-for="option in options" :key="option.id">
          <tr>
            <th scope="row">{{ option.region }}<small v-if="option.hospital">{{ [option.city, option.hospital].filter(Boolean).join(' · ') }}</small></th>
            <td>{{ option.treatment }}<small>{{ option.population }}</small><small>{{ sourceLabel(option.sourceId) }}</small></td>
            <td v-if="option.quote">
              {{ formatReportQuote(locale, option.quote.currency, option.quote.min, option.quote.max) }}
              <small>{{ option.quote.scope }}</small><small>{{ sourceLabel(option.quote.sourceId) }}</small>
            </td>
            <td v-else>{{ tx(pending) }}</td>
            <td>{{ option.technologySummary || tx(pending) }}</td>
            <td v-if="option.wait">
              {{ waitDuration(option.wait) }}
              <small>{{ tx(fromEvent[option.wait.from]) }} → {{ tx(toEvent[option.wait.to]) }}</small>
              <small>{{ sourceLabel(option.wait.sourceId) }}</small>
            </td>
            <td v-else>{{ tx(pending) }}</td>
            <td v-if="option.outcome">
              {{ option.outcome.metric }} · {{ option.outcome.value }}
              <small>{{ option.outcome.horizonMonths }} {{ tx('个月') }}</small>
              <small>{{ sourceLabel(option.outcome.sourceId) }}</small>
            </td>
            <td v-else>{{ tx(pending) }}</td>
          </tr>
          <tr v-if="option.assessment" class="assessment">
            <td colspan="6">
              <strong>{{ tx('初步评估') }}</strong> · {{ option.assessment.reason }}
              <small v-if="option.assessment.missingInformation?.length">
                {{ tx('需准备资料') }} · {{ option.assessment.missingInformation.join(' · ') }}
              </small>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <section class="comparison-radar">
      <h4>{{ tx('综合对比雷达图') }}</h4>
      <ReportRadarChart v-if="readyToPlot" :axes="axes.map(axis => tx(axis.label))" :series="plotSeries" />
      <p v-else>{{ tx('取得可比的费用、技术、诊疗效率和预后数据后可进行图表对比。') }}</p>
      <div v-if="ratingRows.length" class="evidence-table-wrap" tabindex="0" role="region" :aria-label="tx('对比评分')">
        <table class="evidence-table evidence-table--scores">
          <thead><tr><th scope="col">{{ tx('治疗方式') }}</th><th v-for="axis in axes" :key="axis.id" scope="col">{{ tx(axis.label) }}</th></tr></thead>
          <tbody>
            <tr v-for="row in ratingRows" :key="row.optionId">
              <th scope="row">{{ row.name }}</th>
              <td v-for="axis in axes" :key="axis.id">
                <template v-if="row.scores[axis.id]?.value != null">
                  {{ row.scores[axis.id].value }} / 10
                  <small v-for="sourceId in row.scores[axis.id].sourceIds" :key="sourceId">{{ sourceLabel(sourceId) }}</small>
                </template>
                <template v-else>{{ tx(pending) }}</template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="report.radarComparison">
        {{ tx('评分规则') }} · {{ report.radarComparison.rubricVersion }}
        <br />{{ tx('费用与等待按可比区间中点计算相对分值。技术和体验按已核验条件的满足比例计分，疗效采用独立复核的评分。') }}
      </p>
    </section>

    <section v-if="report.comparisonSources?.length" class="comparison-sources">
      <h4>{{ tx('数据来源与说明') }}</h4>
      <ul>
        <li v-for="source in report.comparisonSources" :key="source.id">
          <a v-if="source.url" :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.title }}</a>
          <span v-else>{{ source.title }}</span> · {{ source.verifiedOn }}
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.comparison-details, .comparison-radar, .comparison-sources { display: grid; gap: 12px; min-width: 0; }
.comparison-sources { color: #49576a; font-size: 13px; }
.comparison-sources a { color: #8d4013; text-decoration: underline; }
.evidence-table-wrap { min-width: 0; overflow-x: auto; border: 1px solid #e5eaf0; border-radius: 12px; }
.evidence-table { width: 100%; min-width: 640px; border-collapse: collapse; text-align: start; }
.evidence-table--scores { min-width: 590px; }
.evidence-table :is(th, td) { padding: 10px 12px; border-block-end: 1px solid #e5eaf0; vertical-align: top; text-align: start; }
.evidence-table th { font-weight: 600; }
.evidence-table thead, .assessment { background: #fff7ed; }
.evidence-table small { display: block; margin-block-start: 4px; color: #49576a; overflow-wrap: anywhere; }
@media print {
  .evidence-table-wrap { overflow: visible; }
  .evidence-table { min-width: 0; table-layout: fixed; }
  .evidence-table :is(th,td) { padding: 6px; overflow-wrap: anywhere; }
  .evidence-table tr { break-inside: avoid; }
}
</style>
