<script setup lang="ts">
import { useSiteCopy } from '@/i18n/siteCopy'
const { tx } = useSiteCopy()

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { HomeSourceNodeData as SourceNode } from './HomeSourceNode.vue'
import { dentalPhysicianCases, type DentalPhysician } from '@/data/dentalPhysicianData'
import DentalCaseGrid from './DentalCaseGrid.vue'

const props = defineProps<{ doctor: DentalPhysician; mode: 'profile' | 'cases' | 'reviews'; source: SourceNode }>()
const emit = defineEmits<{ height: [value: number] }>()
const element = ref<HTMLElement>()
const cases = computed(() => dentalPhysicianCases(props.doctor))
const all = (node: SourceNode): SourceNode[] => [node, ...node.children.flatMap(all)]
const sourceNode = (text: string) => all(props.source).find(node => node.text === text)
const sourceId = (id: string) => all(props.source).find(node => node.id === id)
const style = (node?: SourceNode) => `${node?.layoutCss || ''};position:relative;left:0;top:0;width:auto;height:auto;min-height:0;white-space:normal;overflow-wrap:anywhere;`
const sections = computed(() => [
  { title: '专业资质', rows: props.doctor.credentials },
  { title: '专业领域', rows: props.doctor.professionalFields },
  { title: '履历与任职', rows: props.doctor.originalCredentials },
  ...(props.doctor.originalSpecialty.length ? [{ title: '专业擅长', rows: props.doctor.originalSpecialty }] : []),
])
let observer: ResizeObserver | undefined
function measure() { if (element.value) emit('height', element.value.offsetHeight) }
onMounted(async () => { observer = new ResizeObserver(measure); observer.observe(element.value!); await document.fonts.ready; measure() })
watch(() => [props.doctor.id, props.mode], async () => { await nextTick(); measure() })
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="element" class="dental-doctor-content" :class="`dental-doctor-content--${mode}`" :data-doctor-content="doctor.id">
    <template v-if="mode === 'profile'">
      <p :style="style(sourceId('3421:2624'))" data-figma-source-node="3421:2624">{{ tx(doctor.bio) }}</p>
      <section v-for="section in sections.filter(section => section.rows.length)" :key="section.title" class="dental-doctor-content__section">
        <h3 :style="style(sourceNode('专业资质'))" data-figma-source-node="3421:2627">{{ tx(section.title) }}</h3>
        <ul><li v-for="(row,index) in section.rows" :key="index"><img src="/images/figma/dental-pages-20261103/node-3421-2631.svg" alt="" /><span>{{ tx(row) }}</span></li></ul>
      </section>
    </template>
    <DentalCaseGrid v-else-if="mode === 'cases'" :cases="cases" />
    <template v-else>
      <article v-for="(review,index) in doctor.reviews" :key="index" class="dental-doctor-review" :style="style(sourceId('3421:3470'))" data-figma-source-node="3421:3470">
        <h3 :style="style(sourceId('3421:3476'))" data-figma-source-node="3421:3476">{{ tx(review.service) }}</h3>
        <p :style="style(sourceId('3421:3477'))" data-figma-source-node="3421:3477">{{ tx(review.content) }}</p>
        <small :style="style(sourceId('3421:3483'))" data-figma-source-node="3421:3483">{{ tx(review.source) }}</small>
      </article>
      <p v-if="!doctor.reviews.length">{{ tx("暂无已公开患者评价") }}</p>
    </template>
  </div>
</template>

<style scoped>
.dental-doctor-content { width:824px; font:400 16px/24px 'PingFang SC',sans-serif; color:#4b5563; }
.dental-doctor-content p,.dental-doctor-content h3 { margin:0; }
.dental-doctor-content__section { margin-top:24px; }
.dental-doctor-content ul { display:flex; flex-direction:column; gap:12px; list-style:none; padding:0; margin:16px 0 0; }
.dental-doctor-content li { display:flex; gap:8px; align-items:flex-start; }
.dental-doctor-content li img { width:16px; height:16px; flex:none; margin-top:4px; }
.dental-doctor-review { padding:24px; border-radius:24px; background:#f3f4f6; }
.dental-doctor-review + .dental-doctor-review { margin-top:16px; }
.dental-doctor-review small { display:block; }
</style>
