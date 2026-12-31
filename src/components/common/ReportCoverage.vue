<script setup lang="ts">
import { computed, ref } from 'vue'
import { translateSiteCopy } from '@/i18n/siteCopy'
import type { Locale } from '@/i18n/languages'
import type { AningReport } from '@/services/aning'
import { distinctAxis } from '@/services/reportComparisonRows'
import { matchingSamples, studyMethod, type StudyGroup } from '@/services/reportSamples'
const props = defineProps<{ reportLocale: Locale; showChart: boolean; access?: boolean; assessment?: { contents: string; result: string }; routes: AningReport['world']['routes']; samples?: StudyGroup[] }>()
const tx = <T,>(value: T) => translateSiteCopy(value, props.reportLocale)
const planning = computed(() => !props.showChart)
const studies = computed(() => props.access ? [] : props.routes.map((r) => matchingSamples(props.samples, r.country, r.method)))
const axes = computed(() =>
  props.access ? [tx('怎样预约'), tx('行前准备')] : planning.value
    ? [tx('自费预算'), props.assessment?.contents ?? tx('技术特点'), tx('就诊安排'), props.assessment?.result ?? tx('预期效果与局限'), tx('就医体验')]
    : [tx('费用划算'), tx('技术实力'), tx('看病速度'), tx('疗效数据'), tx('就医体验')],
)
const details = computed(() => props.routes.map(r => props.access ?
  [r.accessExample?.arrangement, r.accessExample?.preparation] : [
  r.usd ? '$' + [...new Set(r.usd)].map(n=>n.toLocaleString('en-US')).join(' – ') : '',
  r.tech, r.wait, r.outcome, r.experience,
]))
function visibleAxis(index: number) {
  if (!planning.value) return true
  return distinctAxis(details.value.map(row => row[index]))
}
function display(i:number,j:number) {
  const v = planning.value ? details.value[i]?.[j] : props.routes[i]?.scores[j]
  return v == null || v === '' ? '—' : String(v)
}
const colors = ['#ee7916', '#c0382f', '#297757', '#4f46e5', '#087d99', '#704219', '#863679']
const hidden = ref<number[]>([])
function point(i: number, n: number) {
  const theta = (i * 2 * Math.PI) / 5
  return [230 + 15 * n * Math.sin(theta), 199 - 15 * n * Math.cos(theta)]
}
const shape = (scores: (number | null)[]) => scores.map((n, i) => point(i, n ?? 0).join(',')).join(' ')
function toggle(i: number) {
  hidden.value = hidden.value.includes(i) ? hidden.value.filter((x) => x !== i) : [...hidden.value, i]
}
</script>
<template>
  <p v-if="!planning" class="chart-key">
    {{ tx('各项满分 10 分，资料不足的项目留空。评分仅供比较，不代表医院排名或个人疗效。') }}
  </p>
  <div v-if="!planning" class="comparison-chart">
    <svg viewBox="0 0 460 380" role="img" :aria-label="axes.join(' · ')">
      <g fill="none" stroke="#dce4eb">
        <polygon v-for="n in [2, 4, 6, 8, 10]" :key="n" :points="shape(Array(5).fill(n))" />
        <line v-for="(_, j) in axes" :key="j" x1="230" y1="199" :x2="point(j, 10)[0]" :y2="point(j, 10)[1]" />
      </g>
      <g v-for="(r, i) in routes" v-show="!hidden.includes(i)" :key="i" :stroke="colors[i]" :fill="colors[i]">
        <polygon
          :points="shape(r.scores)"
          fill-opacity=".14"
          stroke-width="2"
          :stroke-dasharray="i ? '6 4' : undefined"
        />
        <template v-for="(n, j) in r.scores" :key="j">
          <circle v-if="n != null" :cx="point(j, n)[0]" :cy="point(j, n)[1]" r="4" />
        </template>
      </g>
      <text
        v-for="(label, j) in axes"
        :key="j"
        :x="point(j, 11.9)[0]"
        :y="point(j, 11.9)[1]"
        fill="#103c66"
        text-anchor="middle"
        font-size="13"
        font-weight="700"
        :textLength="label.length > 10 ? 100 : undefined"
        lengthAdjust="spacingAndGlyphs"
      >
        {{ label }}
      </text>
    </svg>
    <div class="legend">
      <button
        v-for="(r, i) in routes"
        :key="i"
        type="button"
        :aria-pressed="!hidden.includes(i)"
        @click="toggle(i)"
      >
        <span class="legend-swatch" :style="{ background: colors[i] }"></span> {{ r.country }} ·
        {{ studyMethod(r.method) || r.method }}
      </button>
    </div>
  </div>
  <div class="comparison-values" :class="{ unscored: planning }">
    <div class="scroll">
      <table :class="{ pair: planning && routes.length === 2 }">
        <thead>
          <tr>
            <th>{{ tx('维度') }}</th>
            <th v-for="(r, i) in routes" :key="i" :title="access ? r.accessExample?.site : r.method">
              {{ r.country }}<small>{{ access ? r.accessExample?.site : r.visitQuote?.facility || studyMethod(r.method) || r.method }}</small>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(name, j) in axes" :key="j" v-show="visibleAxis(j)">
            <th scope="row">{{ name }}</th>
            <td v-for="(_, i) in routes" :key="i">{{ display(i, j) }}</td>
          </tr>
          <tr v-if="studies.some((group) => group.length)" class="sample-count">
            <th scope="row">{{ tx('研究病例数') }}</th>
            <td v-for="(r, i) in routes" :key="i">
              <a
                v-for="s in studies[i]"
                :key="s.url + s.method"
                :href="s.url"
                :title="
                  s.method +
                  ' · ' +
                  s.period +
                  ' · ' +
                  tx(
                    '人数按研究分组列出，点击查看原文。不同年份和治疗方式的样本不代表全国收治量，也不能用于疗效排名。',
                  )
                "
                target="_blank"
                rel="noopener noreferrer"
              >
                <b>{{ s.count.toLocaleString('en-US') }}</b>
                <small>{{ s.period }} ↗</small>
              </a>
              <span v-if="!studies[i]?.length">—</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <slot />
  </div>
</template>
