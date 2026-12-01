<script setup lang="ts">
import { computed, ref } from 'vue'
import HomeRevisionSection from './HomeRevisionSection.vue'
import HomeSourceNode from './HomeSourceNode.vue'
import { useSiteCopy } from '@/i18n/siteCopy'
import { sourceAtOrigin } from '@/utils/sourceAtOrigin'
import data from '../../../docs/figma-source/home/revision-2026-11-30/4930-4983.json'
import otherStrength1 from '../../../docs/figma-source/home/strength-02/source-tree-2026-10-19.json'
import otherStrength2 from '../../../docs/figma-source/home/strength-03/source-tree-2026-10-19.json'
import type { HomeSourceNodeData } from './HomeSourceNode.vue'
const { tx } = useSiteCopy()
const active = ref(1)
const indicators = ['4930:4997','4930:4998','4930:4999']
const stateFor = [
  { title:'来华就医的最后一公里解决方案', description:'让每一位来华患者，从落地那一刻起就被照顾', source: otherStrength1.root as HomeSourceNodeData },
  { title:'八千多个海外患者的生命与健康托付', description:'来自全球80+国家和地区的患者选择信赖我们' },
  { title:'从诊断到康复，全程可见可控', description:'数字化平台让您随时掌握治疗进度与费用明细', source: otherStrength2.root as HomeSourceNodeData },
]
const mosaic = computed(() => {
  const state = stateFor[active.value]
  if (!state?.source) return
  const base = state.source.children[0]?.children.find(node => node.width >= 1200 && node.height >= 300)
  return base ? sourceAtOrigin(base) : undefined
})
const copy = computed(() => ({ '4930:4992':stateFor[active.value]!.title, '4930:4995':stateFor[active.value]!.description }))
function select(index: number) { active.value = (index + indicators.length) % indicators.length }
</script>
<template>
  <div class="home-revision-strength" tabindex="0" :data-strength-state="active + 1"
    :aria-label="tx('我们的实力，使用左右方向键切换')" @keydown.left.prevent="select(active - 1)" @keydown.right.prevent="select(active + 1)">
    <HomeRevisionSection :source="data.root" :height="831" :actions="{}" :texts="copy"
      :tags="{'4930:4987':'h2','4930:4992':'h3'}" :fixed-roots="['4930:5000']">
      <template #after="{ node }">
        <div v-if="mosaic && node.id === '4930:5000'" class="strength-mosaic-overlay" aria-hidden="true"><HomeSourceNode :node="mosaic" root defer-images /></div>
      </template>
    </HomeRevisionSection>
    <div class="strength-controls" data-figma-node="4930:4996">
      <button v-for="(id,index) in indicators" :key="id" type="button" :data-figma-node="id"
        :aria-label="tx(`我们的实力，第${index + 1}项`)" :aria-pressed="active === index" @click="select(index)">
        <span aria-hidden="true"></span>
      </button>
    </div>
  </div>
</template>
<style scoped>
.home-revision-strength { position:relative;scroll-margin-top:64px; }
.strength-mosaic-overlay { position:absolute;inset:0;background:#fff; }
.strength-controls { position:absolute;bottom:28px;left:50%;display:flex;align-items:center;gap:4px;transform:translateX(-50%); }
.strength-controls button { display:grid;place-items:center;min-width:28px;min-height:44px;padding:0 4px;cursor:pointer; }
.strength-controls button span { width:10px;height:10px;border-radius:999px;background:rgba(0,0,0,.1); }
.strength-controls button[aria-pressed="true"] span { width:32px;background:#dd6b20; }
.strength-controls button:focus-visible { outline:2px solid #2563eb;border-radius:6px; }
@media (min-width:901px) {
  .strength-controls:not(:focus-within) { clip-path:inset(50%); }
}
@media (max-width:900px) {
  .strength-controls { bottom:0; }
}
</style>
