<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import type { EChartsType } from 'echarts/core'
import { init } from '@/utils/homeCharts'

const props = defineProps<{
  axes: string[]
  series: Array<{ name: string; values: number[] }>
}>()
const canvas = ref<HTMLElement | null>(null)
const palette = ['#ad471b', '#1e6b9e', '#157454', '#77458b', '#8a6c12', '#ba435d', '#3e596b', '#71533d']
let chart: EChartsType | undefined
let observer: ResizeObserver | undefined

function draw() {
  chart?.setOption({
    animation: false,
    color: palette,
    radar: {
      indicator: props.axes.map(name => ({ name, max: 10 })),
      radius: '54%',
      splitNumber: 5,
      axisName: { color: '#223747' },
    },
    series: [{
      type: 'radar',
      symbolSize: 5,
      areaStyle: { opacity: 0.06 },
      data: props.series.map(({ name, values }) => ({ name, value: values })),
    }],
  }, { notMerge: true })
}

onMounted(() => {
  if (!canvas.value) return
  chart = init(canvas.value, undefined, { renderer: 'canvas' })
  draw()
  observer = new ResizeObserver(() => chart?.resize())
  observer.observe(canvas.value)
})

watch(() => [props.axes, props.series], draw)
onBeforeUnmount(() => {
  observer?.disconnect()
  chart?.dispose()
})
</script>

<template>
  <div class="report-radar" aria-hidden="true">
    <div ref="canvas" class="report-radar__canvas"></div>
    <ul class="report-radar__legend">
      <li v-for="(entry, index) in series" :key="index">
        <span :style="{ borderColor: palette[index % palette.length] }"></span>{{ entry.name }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.report-radar { width: 100%; min-width: 0; }
.report-radar__canvas { width: 100%; height: 300px; max-width: 620px; margin-inline: auto; }
.report-radar__legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 18px; padding: 4px 0 12px; font-size: 13px; }
.report-radar__legend li { display: flex; align-items: center; gap: 6px; }
.report-radar__legend span { width: 16px; border-block-start: 3px solid; }
@media (max-width: 600px) { .report-radar__canvas { height: 230px; } }
@media print {
  .report-radar { break-inside: avoid; print-color-adjust: exact; }
  .report-radar__canvas { height: 230px; }
}
</style>
