<script setup lang="ts">
import { useSiteCopy } from '@/i18n/siteCopy'
const { tx } = useSiteCopy()

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import HomeSourceNode, { type HomeSourceNodeData, type HomeSourceAction } from './HomeSourceNode.vue'
import { homeDesktopNodes as desktop, homeMobileNodes as mobile } from '@/data/homeSourceRegistry'
import { scheduleHomeSourceMount } from '@/utils/homeSourceMount'

const props = withDefaults(defineProps<{ desktopId: string; mobileId?: string; mobileMaxWidth?: number; label: string; actions?:Record<string, HomeSourceAction>; texts?:Record<string,string>; styles?:Record<string,string>; hidden?:string[]; attributes?:Record<string,Record<string,string|number|boolean>>; fixedMobile?:boolean; flowRoots?:string[]; contentHeightId?:string; baselineNodes?:string[]; deferImages?:boolean; deferRender?:boolean }>(), { deferImages: true, mobileMaxWidth: 700 })
const emit = defineEmits<{ activate: [action: string, event: MouseEvent] }>()
const width = ref(typeof window === 'undefined' ? 1440 : window.innerWidth)
const canvas = ref<HTMLElement | null>(null)
const contentDelta = ref(0)
const localizedHeight = ref(0)
const section = ref<HTMLElement | null>(null)
const rendered = ref(!props.deferRender || width.value <= props.mobileMaxWidth || Boolean(props.contentHeightId))
let cancelMount: (() => void) | undefined
let renderObserver: IntersectionObserver | undefined
onMounted(() => {
  if (rendered.value) return
  const mount = () => { rendered.value = true; cancelMount?.(); renderObserver?.disconnect() }
  cancelMount = scheduleHomeSourceMount(mount)
  renderObserver = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) mount() }, { rootMargin: '1200px 0px' })
  if (section.value) renderObserver.observe(section.value)
})
onBeforeUnmount(() => { cancelMount?.(); renderObserver?.disconnect() })
let heightObserver: ResizeObserver | undefined
function resize() { width.value = window.innerWidth }
onMounted(() => window.addEventListener('resize', resize, { passive:true }))
onBeforeUnmount(() => { window.removeEventListener('resize', resize); heightObserver?.disconnect() })
const isMobile = computed(() => width.value <= props.mobileMaxWidth && props.mobileId)
const node = computed(() => (isMobile.value ? mobile.get(props.mobileId!) : desktop.get(props.desktopId))!)
const scale = computed(() => isMobile.value ? 1 : Math.min(1, width.value / 1440))
const contentHeight = computed(() => node.value.height + contentDelta.value)
// The FAQ is an actual flow layout measured by ResizeObserver; the source
// reflow predicts the same text again and must not add a second empty tail.
const renderHeight = computed(() => props.contentHeightId ? contentHeight.value : Math.max(contentHeight.value,localizedHeight.value))
watch([canvas, () => props.contentHeightId, node], async () => {
  heightObserver?.disconnect()
  contentDelta.value = 0
  await nextTick()
  if (!props.contentHeightId || !canvas.value) return
  const child = canvas.value.querySelector<HTMLElement>(`[data-figma-node="${props.contentHeightId}"]`)
  const original = desktop.get(props.contentHeightId) || mobile.get(props.contentHeightId)
  if (!child || !original) return
  heightObserver = new ResizeObserver(() => { contentDelta.value = child.offsetHeight - original.height })
  heightObserver.observe(child)
}, { flush:'post' })
const sourceStyles = computed(() => props.contentHeightId ? { ...props.styles, [node.value.id]:`${props.styles?.[node.value.id] || ''}height:${contentHeight.value}px;` } : props.styles)
const sectionStyle = computed(() => ({
  ...(!isMobile.value || props.fixedMobile ? { height:`${renderHeight.value * scale.value}px` } : {}),
  background: node.value.css.match(/(?:^|\n)background:\s*([^;]+);/)?.[1] || '#fff',
}))
</script>

<template>
  <section ref="section" class="home-figma-section" :class="{ 'home-figma-section--mobile': isMobile, 'home-figma-section--deferred': !isMobile && !contentHeightId }" :aria-label="tx(label)" :style="sectionStyle" :data-source-render="rendered ? 'ready' : 'queued'">
    <div v-if="rendered || isMobile" ref="canvas" class="home-figma-section__canvas" :style="isMobile ? undefined : { width: `${node.width}px`, height: `${renderHeight}px`, transform: `translateX(-50%) scale(${scale})` }">
      <HomeSourceNode :node="node" :fluid="Boolean(isMobile) && !fixedMobile" :flow-roots="flowRoots" :baseline-nodes="baselineNodes" :preserve-text-lines="Boolean(isMobile) && width === node.width" :actions="actions" :texts="texts" :styles="sourceStyles" :hidden="hidden" :attributes="attributes" root :defer-images="deferImages" @layout="localizedHeight=$event" @activate="(action, event) => emit('activate', action, event)">
        <template #radar="slotProps"><slot name="radar" v-bind="slotProps" /></template>
        <template #cost="slotProps"><slot name="cost" v-bind="slotProps" /></template>
        <template #after="slotProps"><slot name="after" v-bind="slotProps" /></template>
      </HomeSourceNode>
    </div>
  </section>
</template>

<style scoped>
.home-figma-section { position:relative; width:100%; overflow:clip; background:#fff; }
/* These desktop sections have an explicit authored outer height. The browser
   may skip offscreen descendants without changing scroll geometry. Sections
   whose height follows an accordion remain fully laid out. */
.home-figma-section--deferred { content-visibility:auto; }
.home-figma-section__canvas { position:absolute; top:0; left:50%; transform-origin:top center; font-family:'PingFang SC',sans-serif; -webkit-font-smoothing:antialiased; }
.home-figma-section--mobile .home-figma-section__canvas { position:relative; left:0; width:100%; transform:none; }
.home-figma-section--mobile :deep(.home-source-node--root) { width:100%!important; }
/* Source containers use Hug height. Translated text must push the CTA down
   rather than overflow the copied Chinese height. */
.home-figma-section--mobile:not(:lang(zh)) :deep([data-figma-node="1528:134"]),
.home-figma-section--mobile:not(:lang(zh)) :deep([data-figma-node="1528:135"]),
.home-figma-section--mobile:not(:lang(zh)) :deep([data-figma-node="1528:136"]) { height:auto!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep([data-figma-node="1528:134"]) { width:100%!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep([data-figma-node="1528:135"]) { width:calc(100% - 48px)!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep([data-figma-node="1528:149"]) { width:100%!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep([data-figma-node="1528:152"]) { align-items:flex-start!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep(:is([data-figma-node="1528:153"],[data-figma-node="1528:160"],[data-figma-node="1528:167"],[data-figma-node="1528:174"])) { flex:1 1 0!important; width:0!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep(:is([data-figma-node="1528:157"],[data-figma-node="1528:164"],[data-figma-node="1528:171"],[data-figma-node="1528:178"])) { width:100%!important; }
/* These source badges and their inner rows both use Hug width. */
.home-figma-section--mobile:not(:lang(zh)) :deep(:is([data-figma-node="1528:186"],[data-figma-node="1528:187"],[data-figma-node="1528:225"],[data-figma-node="1528:226"],[data-figma-node="1528:254"],[data-figma-node="1528:255"],[data-figma-node="1528:318"],[data-figma-node="1528:319"])) { width:max-content!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep(:is([data-figma-node="1528:188"],[data-figma-node="1528:227"],[data-figma-node="1528:256"],[data-figma-node="1528:320"])) { white-space:pre!important; }
.home-figma-section--mobile :deep([data-figma-node="1528:181"]),
.home-figma-section--mobile :deep([data-figma-node="1528:182"]),
.home-figma-section--mobile :deep([data-figma-node="1528:183"]) { width:calc((100% - 61px)/3 - 46px)!important; }
.home-figma-section--mobile :deep([data-figma-node="1528:182"]) { left:calc(54px + (100% - 61px)/3)!important; }
.home-figma-section--mobile :deep([data-figma-node="1528:183"]) { left:calc(54px + (100% - 61px)*2/3)!important; }
/* These masks are horizontal reading viewports in the mobile Figma, not
   scaled-down desktop grids. Keep authored card sizes and expose the rest
   through native touch/keyboard scrolling. */
.home-figma-section--mobile :deep([data-figma-node="1528:191"]),
.home-figma-section--mobile :deep([data-figma-node="1528:323"]),
.home-figma-section--mobile :deep([data-figma-node="1528:395"]),
.home-figma-section--mobile :deep([data-figma-node="1528:416"]),
.home-figma-section--mobile :deep([data-figma-node="1528:625"]),
.home-figma-section--mobile :deep([data-figma-node="1528:660"]) {
  width:100%!important; max-width:100%; overflow-x:auto!important; overflow-y:hidden!important;
  overscroll-behavior-x:contain; scroll-snap-type:x proximity; scroll-padding-inline:16px; scrollbar-width:none;
}
.home-figma-section--mobile :deep([data-figma-node="1528:193"]),
.home-figma-section--mobile :deep([data-figma-node="1528:325"]),
.home-figma-section--mobile :deep([data-figma-node="1528:397"]),
.home-figma-section--mobile :deep([data-figma-node="1528:627"]),
.home-figma-section--mobile :deep([data-figma-node="1528:662"]) {
  position:relative!important; top:0!important; left:0!important; display:flex!important;
  width:max-content!important; height:100%!important; padding:0!important; gap:12px!important;
}
.home-figma-section--mobile :deep([data-figma-node="1528:193"]),
.home-figma-section--mobile :deep([data-figma-node="1528:325"]),
.home-figma-section--mobile :deep([data-figma-node="1528:397"]),
.home-figma-section--mobile :deep([data-figma-node="1528:662"]) { padding:0 16px!important; }
.home-figma-section--mobile :deep([data-figma-node="1528:625"]) { width:calc(100% + 32px)!important; max-width:none; }
.home-figma-section--mobile :deep([data-figma-node="1528:627"]) { top:-1px!important; height:238px!important; }
.home-figma-section--mobile :deep([data-figma-node="1528:662"]) { top:-.09961px!important; }
/* The translated expert cards are taller than the Chinese source mask. Let
   the horizontal track grow with its cards instead of clipping their tops,
   biographies and detail links in a fixed 262px window. */
.home-figma-section--mobile:not(:lang(zh)) :deep([data-figma-node="1528:660"]) { height:auto!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep([data-figma-node="1528:662"]) { top:0!important; width:max-content!important; max-width:none!important; height:auto!important; align-items:stretch!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep(:is([data-figma-node="1528:663"],[data-figma-node="1528:695"])) { height:auto!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep([data-figma-node="1528:667"]) { flex:1 1 auto!important; width:auto!important; min-width:0!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep(:is([data-figma-node="1528:676"],[data-figma-node="1528:685"],[data-figma-node="1528:708"],[data-figma-node="1528:717"])) { flex:1 1 auto!important; width:auto!important; min-width:0!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep(:is([data-figma-node="1528:670"],[data-figma-node="1528:702"])) { flex:1 1 auto!important; gap:24px!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep(:is([data-figma-node="1528:687"],[data-figma-node="1528:719"])) { margin-top:auto!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep(:is([data-figma-node="1528:688"],[data-figma-node="1528:720"])) { display:-webkit-box!important; -webkit-box-orient:vertical; -webkit-line-clamp:3; height:auto!important; max-height:66px!important; overflow:hidden!important; text-align:left!important; }
.home-figma-section--mobile:not(:lang(zh)) :deep(:is([data-figma-node="1528:690"],[data-figma-node="1528:722"])) { width:auto!important; }
.home-figma-section--mobile :deep([data-figma-node="1528:193"] > *),
.home-figma-section--mobile :deep([data-figma-node="1528:325"] > *),
.home-figma-section--mobile :deep([data-figma-node="1528:397"] > *),
.home-figma-section--mobile :deep([data-figma-node="1528:627"] > *),
.home-figma-section--mobile :deep([data-figma-node="1528:662"] > *) { scroll-snap-align:start; }
.home-figma-section--mobile :deep([data-figma-node="1528:419"]),
.home-figma-section--mobile :deep([data-figma-node="1528:424"]) { scroll-snap-align:start; }
.home-figma-section--mobile :deep([data-figma-node="1528:240"]) { width:100%!important; overflow-y:auto!important; overscroll-behavior-y:contain; }
.home-figma-section--mobile :deep([data-figma-node="1528:251"]) { display:none!important; }
.home-figma-section--mobile :deep([data-figma-node="1528:239"])::after {
  content:""; position:absolute; inset:0; z-index:1; pointer-events:none;
  border:6px solid #e4ebfa; border-radius:24px;
}
@media (max-width:374px) {
  /* Below the authored 375px width, keep readable text instead of clipping the
     source's single-line boxes. Horizontal card tracks keep their card widths. */
  .home-figma-section--mobile :deep(.home-source-node--text) { max-width:100%!important; white-space:pre-wrap!important; overflow-wrap:anywhere; height:auto!important; }
  .home-figma-section--mobile :deep([data-figma-node="1528:134"]) { width:100%!important; }
  .home-figma-section--mobile :deep([data-figma-node="1528:135"]) { width:calc(100% - 48px)!important; }
  .home-figma-section--mobile :deep([data-figma-node="1528:136"]) { width:100%!important; }
  .home-figma-section--mobile :deep([data-figma-node="1528:138"]) { width:calc(100% - 36px)!important; }
  .home-figma-section--mobile :deep([data-figma-node="1528:141"]) { width:100%!important; text-align:center; }
  .home-figma-section--mobile :deep([data-figma-node="1528:150"]),
  .home-figma-section--mobile :deep([data-figma-node="1528:151"]) { width:max-content!important; }
}
</style>
