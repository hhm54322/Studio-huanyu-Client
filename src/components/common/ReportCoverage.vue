<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSiteCopy } from '@/i18n/siteCopy'
import type { AningReport } from '@/services/aning'
import { countrySamples, type StudyGroup } from '@/services/reportSamples'
const props = defineProps<{ routes: AningReport['world']['routes']; samples?: StudyGroup[] }>()
const { tx } = useSiteCopy()
const axes = computed(() => [
  tx('费用划算'),
  tx('技术实力'),
  tx('看病速度'),
  tx('疗效数据'),
  tx('就医体验'),
])
const colors = ['#ee7916', '#c0382f', '#297757']
const hidden = ref<number[]>([])
function point(i: number, n: number) {
  const theta = (i * 2 * Math.PI) / 5
  return [230 + 15 * n * Math.sin(theta), 199 - 15 * n * Math.cos(theta)]
}
const shape = (scores: (number | null)[]) =>
  scores.map((n, i) => point(i, n ?? 0).join(',')).join(' ')
function toggle(i: number) {
  hidden.value = hidden.value.includes(i)
    ? hidden.value.filter((x) => x !== i)
    : [...hidden.value, i]
}
</script>
<template>
  <svg
    viewBox="0 0 460 380"
    role="img"
    :aria-label="axes.join(' · ')"
    style="width: min(100%, 560px); margin: auto; display: block"
  >
    <g fill="none" stroke="#dce4eb">
      <polygon
        v-for="n in [2, 4, 6, 8, 10]"
        :key="n"
        :points="shape(Array(5).fill(n))"
      />
      <line
        v-for="(_, j) in axes"
        :key="j"
        x1="230"
        y1="199"
        :x2="point(j, 10)[0]"
        :y2="point(j, 10)[1]"
      />
    </g>
    <g
      v-for="(r, i) in props.routes"
      v-show="!hidden.includes(i)"
      :key="i"
      :stroke="colors[i]"
      :fill="colors[i]"
    >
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
          :points="
            point(j, n).join(',') +
            ' ' +
            point((j + 1) % 5, r.scores[(j + 1) % 5]!).join(',')
          "
          fill="none"
          stroke-width="2"
          :stroke-dasharray="i ? '6 4' : undefined"
        />
        <circle
          v-if="n != null"
          :cx="point(j, n)[0]"
          :cy="point(j, n)[1]"
          r="3"
        />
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
      v-if="!routes.some((r) => r.scores.some((n) => n != null))"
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
      <span :style="{ color: colors[i] }">●</span> {{ r.country }} ·
      {{ r.method }}
    </button>
  </div>
  <div class="scroll">
    <table>
      <thead>
        <tr>
          <th>{{ tx('维度') }}</th>
          <th v-for="(r, i) in routes" :key="i">
            {{ r.country }} · {{ r.method }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(name, j) in axes" :key="j">
          <th>{{ name }}</th>
          <td v-for="(r, i) in routes" :key="i">{{ r.scores[j] ?? '—' }}</td>
        </tr>
        <tr class="sample-count">
          <th scope="row">{{ tx('研究病例数') }}</th>
          <td v-for="(r,i) in routes" :key="i">
            <a v-for="s in countrySamples(samples,r.country)" :key="s.url+s.method"
              :href="s.url" target="_blank" rel="noopener noreferrer">
              <b>{{ s.count.toLocaleString('en-US') }}</b> · {{ s.method }}
              <small>{{ s.period }} ↗</small>
            </a>
            <span v-if="!countrySamples(samples,r.country).length">—</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <p v-if="samples?.length" class="note">{{ tx('人数按研究分组列出，点击查看原文。不同年份和治疗方式的样本不代表全国收治量，也不能用于疗效排名。') }}</p>
  <p>
    {{
      tx(
        '模型参考分，满分 10 分。缺少依据的维度留空，不连接成面。分数不代表医院排名或个人疗效。',
      )
    }}
  </p>
</template>
