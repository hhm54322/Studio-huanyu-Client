<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import HomeSourceNode, { type HomeSourceAction, type HomeSourceNodeData } from './HomeSourceNode.vue'
import { adaptHomeRevisionToMobile } from '@/utils/adaptHomeRevisionToMobile'
import { useSiteCopy } from '@/i18n/siteCopy'
import { scheduleHomeSourceMount } from '@/utils/homeSourceMount'

const props = defineProps<{
  source?: HomeSourceNodeData
  load?: () => Promise<{ default: { root: HomeSourceNodeData } }>
  autoLayoutDefaults?: boolean
  height: number
  hero?: boolean
  actions: Record<string, HomeSourceAction>
  attributes?: Record<string, Record<string, string | boolean>>
  tags?: Record<string, 'h1' | 'h2' | 'h3' | 'h4'>
  texts?: Record<string, string>
  hidden?: string[]
  fixedRoots?: string[]
  styles?: Record<string, string>
}>()
const emit = defineEmits<{ activate: [action: string, event: MouseEvent] }>()
const { tx, localized } = useSiteCopy()
const section = ref<HTMLElement | null>(null)
const desktop = shallowRef(props.source)
watch(() => props.source, source => { if (source) { desktop.value=source;translatedHeight.value=0 } })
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
        layoutCss: 'position:relative;display:grid;grid-template-columns:minmax(0,1fr);width:100%;height:auto;overflow:hidden;',
        children: [
          { ...backdrop, layoutCss: 'position:absolute;inset:0;width:100%;height:100%;overflow:hidden;', children: backdrop.children.map(image => ({
            ...image, layoutCss: `${image.css};position:absolute;inset:0;width:100%;height:100%;`,
          })) },
          { ...adaptHomeRevisionToMobile(block), layoutCss: 'position:relative;display:flex;flex-direction:column;justify-content:center;gap:18px;width:100%;min-width:0;min-height:390px;padding:36px 22px 64px;' },
        ],
      }
    }
  }
  const adapted = adaptHomeRevisionToMobile(desktop.value, new Set(props.fixedRoots), false, props.autoLayoutDefaults)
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
// Corresponding content tracks in the desktop grids. Synchronise only
// the rows above the action, never the detail panels or the image crops.
const tracks: Record<string, number[][]> = {
  '5112:504': [[515,525,535,545]],
  '4930:2979': [[2994,3007,3020,3033]],
  '4930:4439': [[4457,4464,4471]],
  '4930:4629': [[4640,4650,4660,4670],[4644,4654,4664,4674]],
  '4930:4720': [[4730,4761,4793,4825],[4737,4769,4801,4832],
                [4743,4775,4807,4838],[4753,4785,4817,4848]],
}
const heightGroups = computed(() => {
  if (!desktop.value || mobile.value) return
  const prefix = desktop.value.id.split(':')[0]
  return tracks[desktop.value.id]?.map(row => row.map(id => prefix + ':' + id))
})
const sourceStyles = computed(() => {
  const styles: Record<string, string> = { ...mobileAssetStyles.value, ...props.styles }
  if (localized.value && !mobile.value) {
    // The Chinese heading hugs two short lines. Reuse the full left column
    // for translations and keep the adjacent preview in its original track.
    if (desktop.value?.id === '4930:3610') {
      for (const id of [3613, 3614, 3615, 3616, 3617]) styles[`4930:${id}`] = 'width:100%;text-align:left;'
      for (const id of [3623, 3628, 3633]) styles[`4930:${id}`] = 'width:calc(100% - 27px);'
    }
    // The outlined link also needs room for the border and trailing icon.
    if (desktop.value?.id === '4930:4250') styles['4930:4343'] = 'width:172px;'
    if (desktop.value?.id === '4930:4397') {
      // Timeline inset 40 each side, dot gutter 32, year 75 + gap 20.
      styles['4930:4408'] = 'width:calc(100% - 80px);'
      for (let row = 4409; row <= 4434; row += 5) {
        styles[`4930:${row}`] = 'width:100%;'
        styles[`4930:${row + 1}`] = 'width:calc(100% - 64px);'
        styles[`4930:${row + 3}`] = 'width:calc(100% - 95px);'
      }
    }
  }
  if (!props.hero || width.value <= 1440 || !desktop.value) return styles
  const extra = width.value - 1440
  const root = desktop.value
  const shell = root.children[0]
  const scene = shell?.children[0]
  const [backdrop, copy] = scene?.children ?? []
  for (const layer of [root, shell, scene, backdrop, ...(backdrop?.children ?? [])]) {
    if (!layer) continue
    styles[layer.id] = `width:${layer.width * width.value / 1440}px;${styles[layer.id] ?? ''}`
  }
  styles[root.id] += `transform:translateX(${-extra / 2}px);`
  if (copy) styles[copy.id] = `left:${copy.x + extra / 2}px;${styles[copy.id] ?? ''}`
  return styles
})
const background = computed(() => desktop.value?.css.match(/(?:^|;)background:(#[\da-f]+);/i)?.[1] || '#fff')
const reservedHeight = computed(() => {
  if (mobile.value) return !node.value ? Math.round(props.height * .65) + 'px' : undefined
  return (props.hero ? props.height : Math.max(props.height, translatedHeight.value)) * scale.value + 'px'
})
</script>

<template>
  <section ref="section" class="home-revision-section" :class="{ 'is-mobile': mobile, 'is-hero': hero }"
    :style="{ height: reservedHeight, background, '--source-mosaic-height': Math.max(0,width - 40) * 387 / 1216 + 'px' }" :aria-busy="!node && !failed">
    <div v-if="node" class="section-canvas" :style="mobile ? undefined : { transform: `translateX(-50%) scale(${scale})` }">
      <HomeSourceNode :node="node" :actions="actions" :tags="tags" :attributes="attributes" :styles="sourceStyles" :height-groups="heightGroups" :texts="texts" :hidden="hidden" :fixed-roots="fixedRoots"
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
.is-hero.is-mobile .section-canvas { display:grid; grid-template-columns:minmax(0,1fr); height:100%; }
.section-retry { position:absolute;top:40%;left:50%;transform:translateX(-50%);color:#2563eb;text-decoration:underline; }
.section-canvas :deep([data-home-certificate]) { display:flex;width:max-content!important;max-width:100%;align-items:center;gap:4px; }
.section-canvas :deep([data-home-certificate] > [data-figma-node]),
.section-canvas :deep([data-home-certificate] [data-figma-node="4930:3663"]) { position:relative!important;inset:auto!important; }
.section-canvas :deep([data-home-certificate] > [data-figma-node="4930:3664"]) { flex:none; }
.section-canvas :deep([data-home-certificate] [data-figma-node="4930:3662"]),
.section-canvas :deep([data-home-certificate] [data-figma-node="4930:3663"]) { width:auto!important;height:auto!important; }
.section-canvas :deep([data-home-certificate]:is(:hover,:focus-visible)) { text-decoration:underline!important; }
.is-mobile :deep([data-figma-node="4930:2946"]) { padding:0!important;row-gap:12px!important; }
.is-mobile :deep([data-figma-node="4930:2947"]) { text-wrap:balance; }
.is-hero.is-mobile :deep([data-figma-node="4930:2940"]) { min-height:390px;justify-content:center; }
.is-hero.is-mobile :deep([data-figma-node="4930:2946"]) { max-width:44rem; }
.is-mobile :deep([data-figma-node="4930:2950"]) { flex-direction:row!important;flex-wrap:wrap; }
.is-mobile :deep([data-figma-node="4930:2950"] > *) { margin:0!important; }
.is-mobile :deep([data-figma-node="4930:2938"] > *) { position:absolute!important;width:100%!important;height:100%!important; }
.is-hero.is-mobile :deep([data-figma-name="Image"]::after) { content:""; position:absolute; inset:0; background:linear-gradient(90deg,rgba(245,249,255,.9),rgba(245,249,255,.68)); pointer-events:none; }
.is-hero.is-mobile :deep([data-figma-name="Image"] > *) { background-size:cover!important; background-position:65% center!important; }
.is-hero.is-mobile :deep([data-figma-node="4930:2939"]) { background-size:100% 100%,cover,100% 100%!important; background-position:center,65% center,center!important; }
.is-hero.is-mobile :deep(:is([data-figma-node="4930:2941"],[data-figma-node="5278:1098"],[data-figma-node="5278:1133"],[data-figma-node="5278:1166"],[data-figma-node="5278:1106"])) { width:fit-content; }
.is-hero.is-mobile :deep(:is([data-figma-node="4930:2941"],[data-figma-node="5278:1099"],[data-figma-node="5278:1133"],[data-figma-node="5278:1166"])) { flex-direction:row!important; align-items:center!important; gap:4px!important; }
.is-hero.is-mobile :deep(:is([data-figma-node="4930:2942"],[data-figma-node="5278:1100"],[data-figma-node="5278:1134"],[data-figma-node="5278:1167"])) { flex:0 0 14px; width:14px!important; height:14px!important; }
.is-hero.is-mobile :deep([data-figma-node="5278:1196"]) { font-size:clamp(24px,6.4vw,36px)!important; line-height:1.18!important; }
.is-hero.is-mobile :deep([data-figma-node="5278:1197"]) { gap:14px!important; width:100%!important; top:auto!important; }
.is-hero.is-mobile :deep([data-figma-node="5278:1194"]) { top:auto!important; }
.is-hero.is-mobile :deep(:is([data-figma-node="5278:1205"],[data-figma-node="5278:1212"],[data-figma-node="5278:1219"])) { top:auto!important; }
.is-hero.is-mobile :deep(:is([data-figma-node="5278:1199"],[data-figma-node="5278:1206"],[data-figma-node="5278:1213"],[data-figma-node="5278:1220"])) { width:100%!important; }
.is-hero.is-mobile :deep(:is([data-figma-node="5278:1203"],[data-figma-node="5278:1210"],[data-figma-node="5278:1217"],[data-figma-node="5278:1224"])) { font-size:16px!important; }
.is-hero.is-mobile :deep(:is([data-figma-node="5278:1204"],[data-figma-node="5278:1211"],[data-figma-node="5278:1218"],[data-figma-node="5278:1225"])) { font-size:14px!important; line-height:1.4!important; }
.is-mobile :deep([data-home-card-copy]) { padding:18px!important; }
.is-mobile :deep([data-home-card-cta]) { justify-content:flex-start;height:auto!important;min-height:20px; }
.is-mobile :deep([data-home-card-cta] .home-source-node--text) { white-space:normal;overflow-wrap:normal!important; }
.is-mobile :deep([data-figma-name="Icon"] img:not([src])) { visibility:hidden; }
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
/* Keep leading checks, timeline dots and years beside their copy. */
.is-mobile:not(:lang(zh)) :deep([data-figma-node="4930:3617"]) { text-align:left!important; }
.is-mobile:not(:lang(zh)) :deep([data-figma-node="4930:3618"] > *) {
  display:grid!important;grid-template-columns:17px minmax(0,1fr);gap:10px!important;
}
.is-mobile:not(:lang(zh)) :deep([data-figma-node="4930:3618"] > * > :first-child) { padding:0!important; }
.is-mobile:not(:lang(zh)) :deep(:is([data-figma-node="4930:4337"],[data-figma-node="4930:4714"])) {
  flex-flow:row wrap!important;justify-content:center;align-items:stretch!important;gap:12px!important;
}
.is-mobile:not(:lang(zh)) :deep([data-figma-node="4930:4405"]) {
  flex-direction:row!important;align-items:center!important;justify-content:space-between;gap:12px!important;
}
.is-mobile:not(:lang(zh)) :deep([data-figma-node="4930:4408"] > *) { padding:0 0 20px 22px!important; }
.is-mobile:not(:lang(zh)) :deep([data-figma-node="4930:4408"] > :last-child) { padding-bottom:0!important; }
.is-mobile:not(:lang(zh)) :deep([data-figma-node="4930:4408"] > :not(:last-child)::before) {
  content:'';position:absolute;left:5px;top:14px;height:100%;width:1px;background:#ffffff59;
}
.is-mobile:not(:lang(zh)) :deep([data-figma-node="4930:4408"] > * > :first-child) { gap:4px!important; }
.is-mobile:not(:lang(zh)) :deep([data-figma-node="4930:4408"] > * > :last-child) {
  position:absolute!important;left:0!important;top:9px!important;width:11px!important;height:11px!important;
}
/* Keep card text at its reading size on landscape phones and small tablets. */
@media (701px <= width <= 900px) {
  .is-mobile :deep(:is(
    [data-figma-node="4930:2988"], [data-figma-node="4930:3048"],
    [data-figma-node="4930:3650"], [data-figma-node="4930:4111"],
    [data-figma-node="4930:4257"], [data-figma-node="4930:4455"],
    [data-figma-node="4930:4484"], [data-figma-node="4930:4636"],
    [data-figma-node="4930:4685"], [data-figma-node="4930:4728"]
  )) { display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:16px!important; }
  .is-mobile :deep(:is([data-figma-node="4930:4636"],[data-figma-node="4930:4685"],[data-figma-node="4930:4728"]) > *) {
    grid-area:auto!important;
  }
  .is-mobile :deep([data-home-card-cta]) { padding-inline:0!important; }
}
/* In the two-column tablet layout, the summary absorbs spare height. */
.is-mobile :deep([data-figma-node="4930:3048"] > [data-figma-name="Article"] > :first-child),
.is-mobile :deep([data-home-card-copy]),
.is-mobile :deep([data-home-card-copy] > :first-child) { flex: 1 0 auto !important; }
.is-mobile :deep([data-home-card-copy] [data-home-card-cta]) { margin-top: auto !important; }

/* Tablet grids form two independent rows. Let each card's own
   description take the free space before its action. */
.is-mobile :deep([data-figma-node="4930:2988"] > * > [data-home-card-cta]),
.is-mobile :deep([data-figma-node="4930:4728"] [data-home-card-cta]),
.is-mobile :deep([data-home-media] [data-home-card-cta]) { margin-top: auto !important; }
.is-mobile :deep([data-figma-node="4930:4728"] > * > :last-child),
.is-mobile :deep([data-figma-node="4930:4728"] > * > :last-child > :last-child),
.is-mobile :deep([data-home-media] > :first-child),
.is-mobile :deep([data-home-media] > :first-child > :last-child) { flex: 1 0 auto !important; }
/* Photo cards share the row height. Keep the extra space above the action. */
.home-revision-section:not(.is-mobile):not(:lang(zh)) :deep(
  [data-figma-name="Article"]:has([data-home-card-copy]) > :first-child
) { height: 100% !important; }
.home-revision-section:not(.is-mobile):not(:lang(zh)) :deep(
  [data-figma-name="Article"]:has([data-home-card-copy]) > :first-child > :nth-child(2)
) { height: auto !important; bottom: 0 !important; }
.home-revision-section:not(.is-mobile):not(:lang(zh)) :deep(
  [data-home-card-copy] :has(> [data-home-card-cta])
) { height: auto !important; bottom: 28px !important; }
.home-revision-section:not(.is-mobile):not(:lang(zh)) :deep([data-home-card-copy] [data-home-card-cta]) {
  top: auto !important;
  bottom: 0 !important;
}
</style>
