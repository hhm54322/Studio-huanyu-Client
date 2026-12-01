<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import HomeSourceNode, { type HomeSourceAction, type HomeSourceNodeData } from './HomeSourceNode.vue'
import { adaptHomeRevisionToMobile } from '@/utils/adaptHomeRevisionToMobile'
import { useSiteCopy } from '@/i18n/siteCopy'
import { scheduleHomeSourceMount } from '@/utils/homeSourceMount'

const props = defineProps<{
  source?: HomeSourceNodeData
  load?: () => Promise<{ default: { root: HomeSourceNodeData } }>
  height: number
  hero?: boolean
  actions: Record<string, HomeSourceAction>
  attributes?: Record<string, Record<string, string | boolean>>
  tags?: Record<string, 'h1' | 'h2' | 'h3' | 'h4'>
  texts?: Record<string, string>
  hidden?: string[]
  fixedRoots?: string[]
}>()
const emit = defineEmits<{ activate: [action: string, event: MouseEvent] }>()
const { tx } = useSiteCopy()
const section = ref<HTMLElement | null>(null)
const desktop = shallowRef(props.source)
const width = ref(typeof window === 'undefined' ? 1440 : window.innerWidth)
const mobile = computed(() => width.value <= 900)
const scale = computed(() => Math.min(1, width.value / 1440))
const translatedHeight = ref(0)
const failed = ref(false)
const mobileAssetStyles = computed(() => mobile.value && desktop.value?.id === '4930:4983' ? {
  '4930:5000':`transform:scale(${Math.max(0,width.value - 40) / 1216})!important;transform-origin:top left!important;`,
} : undefined)
let observer: IntersectionObserver | undefined
let cancelMount: (() => void) | undefined
let disposed = false
let loading = false

function resize() { width.value = window.innerWidth }
async function loadSource() {
  if (desktop.value || loading || !props.load || disposed) return
  failed.value = false
  loading = true
  try {
    const module = await props.load()
    if (disposed) return
    desktop.value = module.default.root
    observer?.disconnect()
  } catch {
    failed.value = true
  } finally {
    loading = false
  }
}
onMounted(() => {
  window.addEventListener('resize', resize, { passive: true })
  if (desktop.value || !section.value) return
  observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) void loadSource()
  }, { rootMargin: '1000px 0px' })
  observer.observe(section.value)
  cancelMount = scheduleHomeSourceMount(() => { void loadSource() })
})
onBeforeUnmount(() => {
  disposed = true
  observer?.disconnect()
  cancelMount?.()
  window.removeEventListener('resize', resize)
})
const node = computed(() => {
  if (!desktop.value || !mobile.value) return desktop.value
  if (props.hero) {
    const backdrop = desktop.value.children[0]?.children[0]?.children[0]
    const block = desktop.value.children[0]?.children[0]?.children[1]
    if (backdrop && block) {
      return {
        ...desktop.value,
        layoutCss: 'position:relative;width:100%;height:auto;overflow:hidden;',
        children: [
          { ...backdrop, layoutCss: 'position:absolute;inset:0;width:100%;height:100%;overflow:hidden;', children: backdrop.children.map(image => ({
            ...image, layoutCss: `${image.css};position:absolute;inset:0;width:100%;height:100%;`,
          })) },
          { ...adaptHomeRevisionToMobile(block), layoutCss: 'position:relative;display:flex;flex-direction:column;gap:18px;width:100%;height:auto;padding:68px 22px 38px;' },
        ],
      }
    }
  }
  const adapted = adaptHomeRevisionToMobile(desktop.value, new Set(props.fixedRoots))
  return { ...adapted, layoutCss: `${adapted.layoutCss};position:relative;width:100%;height:auto;padding:44px 20px;` }
})
const baselineNodes = computed(() => {
  const ids: string[] = []
  function collect(layer: HomeSourceNodeData) {
    if (layer.textLines?.length) ids.push(layer.id)
    layer.children.forEach(collect)
  }
  if (desktop.value && !mobile.value) collect(desktop.value)
  return ids
})
const styles = computed(() => {
  if (mobileAssetStyles.value) return mobileAssetStyles.value
  if (!props.hero || width.value <= 1440) return
  const extra = width.value - 1440
  return {
    '4930:2935': `width:${width.value}px;transform:translateX(${-extra / 2}px);`,
    '4930:2936': `width:${width.value}px;`,
    '4930:2937': `width:${width.value}px;`,
    '4930:2938': `width:${width.value}px;`,
    '4930:2939': `width:${width.value}px;`,
    '4930:2940': `left:${80 + extra / 2}px;`,
  }
})
const background = computed(() => desktop.value?.css.match(/(?:^|;)background:(#[\da-f]+);/i)?.[1] || '#fff')
const reservedHeight = computed(() => {
  if (mobile.value) return !node.value ? Math.round(props.height * .65) + 'px' : undefined
  return Math.max(props.height, translatedHeight.value) * scale.value + 'px'
})
</script>

<template>
  <section ref="section" class="home-revision-section" :class="{ 'is-mobile': mobile, 'is-hero': hero }"
    :style="{ height: reservedHeight, background, '--source-mosaic-height': Math.max(0,width - 40) * 387 / 1216 + 'px' }" :aria-busy="!node && !failed">
    <div v-if="node" class="section-canvas" :style="mobile ? undefined : { transform: `translateX(-50%) scale(${scale})` }">
      <HomeSourceNode :node="node" :actions="actions" :tags="tags" :attributes="attributes" :styles="styles" :texts="texts" :hidden="hidden" :fixed-roots="fixedRoots"
        root :fluid="mobile" :baseline-nodes="baselineNodes" :defer-images="!hero" @layout="translatedHeight = $event" @activate="(action, event) => emit('activate', action, event)">
        <template #after="slotProps"><slot name="after" v-bind="slotProps" /></template>
      </HomeSourceNode>
    </div>
    <button v-else-if="failed" type="button" class="section-retry" @click="loadSource">{{ tx('重新加载') }}</button>
  </section>
</template>

<style scoped>
.home-revision-section { position:relative;width:100%;min-width:0;overflow:clip;scroll-margin-top:64px; }
.section-canvas { position:absolute;left:50%;top:0;width:1440px;transform-origin:top center;-webkit-font-smoothing:antialiased; }
.is-mobile .section-canvas { position:relative;left:0;width:100%; }
.section-retry { position:absolute;top:40%;left:50%;transform:translateX(-50%);color:#2563eb;text-decoration:underline; }
.section-canvas :deep([data-home-outline]) { isolation:isolate; }
.section-canvas :deep(:is(a,button)[data-home-outline]) { cursor:pointer; }
.section-canvas :deep([data-home-outline]::after) { content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px transparent;pointer-events:none;z-index:1;transition:box-shadow .18s ease; }
.section-canvas :deep([data-home-outline]:is(:hover,:focus-visible,:has(:focus-visible))::after) { box-shadow:inset 0 0 0 1px #2563eb; }
.section-canvas :deep([data-home-hover-more]) { opacity:0;transition:opacity .18s ease; }
.section-canvas :deep([data-home-outline]:is(:hover,:focus-visible,:has(:focus-visible)) [data-home-hover-more]) { opacity:1; }
.section-canvas :deep([data-home-media]:focus-within) { outline:2px solid currentColor;outline-offset:2px; }
.section-canvas :deep([data-home-certificate]) { display:flex;width:max-content!important;max-width:100%;align-items:center;gap:4px; }
.section-canvas :deep([data-home-certificate] > [data-figma-node]),
.section-canvas :deep([data-home-certificate] [data-figma-node="4930:3663"]) { position:relative!important;inset:auto!important; }
.section-canvas :deep([data-home-certificate] > [data-figma-node="4930:3664"]) { flex:none; }
.section-canvas :deep([data-home-certificate] [data-figma-node="4930:3662"]),
.section-canvas :deep([data-home-certificate] [data-figma-node="4930:3663"]) { width:auto!important;height:auto!important; }
.section-canvas :deep([data-home-certificate]:is(:hover,:focus-visible)) { text-decoration:underline!important; }
.is-mobile :deep([data-figma-node="4930:2939"]) { background-size:100% 100%,cover,100% 100%!important;background-position:center,65% center,center!important; }
.is-mobile :deep([data-figma-node="4930:2938"]::after) { content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(245,249,255,.88),rgba(245,249,255,.60));pointer-events:none; }
.is-mobile :deep([data-figma-node="4930:2946"]) { padding:0!important;row-gap:12px!important; }
.is-mobile :deep([data-figma-node="4930:2947"]) { text-wrap:balance; }
.is-hero.is-mobile :deep([data-figma-node="4930:2940"]) { min-height:390px;justify-content:center; }
.is-hero.is-mobile :deep([data-figma-node="4930:2946"]) { max-width:44rem; }
.is-mobile :deep([data-figma-node="4930:2950"]) { flex-direction:row!important;flex-wrap:wrap; }
.is-mobile :deep([data-figma-node="4930:2950"] > *) { margin:0!important; }
.is-mobile :deep([data-figma-node="4930:2938"] > *) { position:absolute!important;width:100%!important;height:100%!important; }
.is-mobile :deep([data-home-outline][data-figma-name="Article"]) { overflow:hidden; }
.is-mobile :deep([data-home-card-copy]) { padding:18px!important; }
.is-mobile :deep([data-home-card-cta]) { justify-content:flex-start;height:auto!important;min-height:20px; }
.is-mobile :deep([data-home-card-cta] .home-source-node--text) { white-space:normal;overflow-wrap:normal!important; }
.is-mobile :deep([data-figma-name="Icon"] img:not([src])) { visibility:hidden; }
.is-mobile :deep([data-home-media]) { overflow:hidden; }
.section-canvas :deep([data-home-report-preview]) {
  height:500px!important; overflow:hidden auto!important; scrollbar-width:none; background:#fff;
}
.section-canvas :deep([data-home-report-preview]:focus-visible) {
  outline:2px solid #2563eb; outline-offset:3px;
}
.is-mobile :deep([data-home-report-preview]) {
  width:100%!important; height:auto!important; max-height:calc(100dvh - 120px);
  aspect-ratio:596 / 500; contain:size;
}
.is-mobile :deep([data-figma-node="4930:4208"] [data-figma-name="Link"]),
.is-mobile :deep([data-figma-node="4930:4229"] [data-figma-name="Link"]) { min-height:44px;align-self:flex-start; }
.is-mobile :deep(:is([data-figma-node="4930:4217"],[data-figma-node="4930:4238"])) { width:min(150px,100%)!important; }
.is-mobile :deep([data-figma-node="4930:5163"]) { background-size:cover!important; }
.is-mobile :deep([data-figma-node="4930:5184"]) { flex-wrap:wrap;gap:8px 16px!important;margin-top:16px!important; }
.is-mobile :deep([data-figma-node="4930:5184"] > *) { width:auto!important;height:auto!important;gap:4px; }
.is-mobile :deep([data-figma-node="4930:4984"]) { row-gap:20px!important; }
.is-mobile :deep([data-figma-node="4930:5000"]) { position:relative!important;inset:auto!important;margin-bottom:calc(var(--source-mosaic-height) - 387px)!important;order:1;pointer-events:none; }
.is-mobile :deep([data-figma-node="4930:4990"]) { order:2;text-align:center; }
/* Keep card text at its reading size on landscape phones and small tablets. */
@media (701px <= width <= 900px) {
  .is-mobile :deep(:is(
    [data-figma-node="4930:2988"], [data-figma-node="4930:3048"],
    [data-figma-node="4930:3650"], [data-figma-node="4930:4111"],
    [data-figma-node="4930:4257"], [data-figma-node="4930:4455"],
    [data-figma-node="4930:4484"], [data-figma-node="4930:4636"],
    [data-figma-node="4930:4685"], [data-figma-node="4930:4728"]
  )) { display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px!important; }
  .is-mobile :deep([data-home-card-cta]) { padding-inline:0!important; }
}
@media (hover:none) { .section-canvas :deep([data-home-hover-more]) { opacity:1; } }
@media (prefers-reduced-motion:reduce) { .section-canvas :deep([data-home-outline]::after),.section-canvas :deep([data-home-hover-more]) { transition:none; } }
</style>
