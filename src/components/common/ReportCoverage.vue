<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSiteCopy } from '@/i18n/siteCopy'
import type { AningReport } from '@/services/aning'
import { matchingSamples, studyMethod, type StudyGroup } from '@/services/reportSamples'
const props = defineProps<{ routes: AningReport['world']['routes']; samples?: StudyGroup[] }>()
const { tx } = useSiteCopy()
// Missing clinical evidence must never be interpreted as zero, or filled
// from prices, volumes or waiting times. Plot scenario bounds in that case.
const planning = computed(() => props.routes.some((r) => r.scores.some((v) => v == null)))
const axes = computed(() =>
  planning.value
    ? [tx('预算下限'), tx('预算上限'), tx('预算跨度'), tx('最早开治'), tx('最晚开治')]
    : [tx('费用划算'), tx('技术实力'), tx('看病速度'), tx('疗效数据'), tx('就医体验')],
)
const figures = computed(() =>
  props.routes.map((r) =>
    planning.value
      ? [
          r.usd?.[0] ?? null,
          r.usd?.[1] ?? null,
          r.usd ? r.usd[1] - r.usd[0] : null,
          r.days?.[0] ?? null,
          r.days?.[1] ?? null,
        ]
      : r.scores,
  ),
)
const series = computed(() =>
  figures.value.map((row) => ({
    scores: row.map((n, j) => {
      if (!planning.value || n == null) return n
      const max = Math.max(...figures.value.map((r) => r[j] ?? 0))
      return max ? (10 * n) / max : 0
    }),
  })),
)
function display(i: number, j: number) {
  const n = figures.value[i]?.[j]
  if (n == null) return tx('需单独确认')
  return planning.value ? (j < 3 ? '$' + n.toLocaleString('en-US') : n + ' ' + tx('天')) : String(n)
}
const colors = ['#ee7916', '#c0382f', '#297757']
const studies = computed(() => props.routes.map((r) => matchingSamples(props.samples, r.country, r.method)))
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
  <p v-if="planning" class="chart-key">
    {{ tx('按各维度最大值绘制，越外表示预算越高或等待越长。金额为美元估算，不代表疗效排名。') }}
  </p>
  <p v-else class="chart-key">
    {{ tx('模型参考分，满分 10 分。缺少依据的维度留空，不连接成面。分数不代表医院排名或个人疗效。') }}
  </p>
  <div class="comparison-chart">
    <svg viewBox="0 0 460 380" role="img" :aria-label="axes.join(' · ')">
      <g fill="none" stroke="#dce4eb">
        <polygon v-for="n in [2, 4, 6, 8, 10]" :key="n" :points="shape(Array(5).fill(n))" />
        <line v-for="(_, j) in axes" :key="j" x1="230" y1="199" :x2="point(j, 10)[0]" :y2="point(j, 10)[1]" />
      </g>
      <g v-for="(r, i) in series" v-show="!hidden.includes(i)" :key="i" :stroke="colors[i]" :fill="colors[i]">
        <polygon
          v-if="r.scores.every((n) => n != null)"
          :points="shape(r.scores)"
          fill-opacity=".14"
          stroke-width="2"
          :stroke-dasharray="i ? '6 4' : undefined"
        />
        <template v-for="(n, j) in r.scores" :key="j">
          <polyline
            v-if="n != null && r.scores[(j + 1) % 5] != null"
            :points="point(j, n).join(',') + ' ' + point((j + 1) % 5, r.scores[(j + 1) % 5]!).join(',')"
            fill="none"
            stroke-width="2"
            :stroke-dasharray="i ? '6 4' : undefined"
          />
          <circle v-if="n != null" :cx="point(j, n)[0]" :cy="point(j, n)[1]" r="3" />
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
      <text
        v-if="!series.some((r) => r.scores.some((n) => n != null))"
        x="230"
        y="200"
        font-size="15"
        text-anchor="middle"
        fill="#133d6b"
      >
        {{ tx('待进一步核实') }}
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
  <div class="comparison-values">
    <div class="scroll">
      <table>
        <thead>
          <tr>
            <th>{{ tx('维度') }}</th>
            <th v-for="(r, i) in routes" :key="i" :title="r.method">
              {{ r.country }} {{ studyMethod(r.method) }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(name, j) in axes" :key="j">
            <th>{{ name }}</th>
            <template v-for="(r, i) in routes" :key="i">
              <td v-if="planning && !r.days && j === 3" rowspan="2" class="schedule-note">
                {{ r.wait || tx('需单独确认') }}
              </td>
              <td v-else-if="!planning || r.days || j !== 4">{{ display(i, j) }}</td>
            </template>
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
