<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import HomeSourceNode, { type HomeSourceAction, type HomeSourceNodeData } from './HomeSourceNode.vue'
import { homeRevisionActions } from '@/data/homeRevision'
import { patientCases, homePatientStories, type PatientCase } from '@/data/patientCases'
import { useLoopingCards } from '@/composables/useLoopingCards'
import { useAutoplayCarousel } from '@/composables/useAutoplayCarousel'
import { sourceAtOrigin } from '@/utils/sourceAtOrigin'
import care from '@/data/homeCareDetails.json'
import full from '@/data/mobileHomeDetails.json'
import { useSiteCopy } from '@/i18n/siteCopy'
import { infoText } from '@/i18n/patientInfo'
import { mobileHomeLabels } from '@/i18n/mobileHomeLabels'
import source from '../../../docs/figma-source/home/mobile-1225/sections.json?raw'

import PatientCaseDialog from './PatientCaseDialog.vue'
const CertificatePreview = defineAsyncComponent(() => import('./CertificatePreview.vue'))
const emit = defineEmits<{ activate: [action: string, event: MouseEvent] }>()
const id = (key: number) => '5599:' + key
const sections = (JSON.parse(source) as HomeSourceNodeData[]).slice(1, -1)
const anchors: Record<string, string> = {
  9421: 'patient-story',
  9457: 'home-process',
  9522: 'home-why',
  9822: 'home-matching',
  9919: 'home-cost-planning',
  9995: 'home-care-contact',
  10070: 'home-assessment',
  10101: 'home-trust',
  10170: 'home-media',
  10366: 'care-section',
  10515: 'coordinators',
  10755: 'data-section',
  10799: 'home-cta',
}
const tags: Record<string, 'h1' | 'h2'> = { [id(9392)]: 'h1' }
const nodes = new Map<string, HomeSourceNodeData>()
function index(node: HomeSourceNodeData) {
  nodes.set(node.id, node)
  if (node.type === 'TEXT' && /font-size:20px/.test(node.css) && node.height >= 20) tags[node.id] = 'h2'
  node.children.forEach(index)
}
sections.forEach(index)
// Only the two summary tails were transposed in Design. Keep the heading
// styles and match each excerpt to the full text shown on tap.
const matching = nodes.get(id(9869))!
const pricing = nodes.get(id(9945))!
if (matching.textRuns?.[1] && pricing.textRuns?.[1]) {
  const tail = matching.textRuns[1].text
  matching.textRuns[1].text = pricing.textRuns[1].text
  pricing.textRuns[1].text = tail
  for (const item of [matching, pricing]) item.text = item.textRuns!.map((run) => run.text).join('')
}
const { tx, locale } = useSiteCopy()
const labels = computed(() => {
  const labels = mobileHomeLabels(locale.value)
  labels[id(9569)] = infoText(locale.value, 'languageSupport')
  // The raw phone export contains shortened excerpts, distinct from the
  // full paragraphs in the catalog. Keep the excerpts and their line lengths.
  if (locale.value === 'zh') {
    for (const node of nodes.values()) {
      if (node.type === 'TEXT' && node.text.includes('univadoc ')) {
        labels[node.id] = node.text.replace(/\bunivadoc /g, 'Univadoc ')
      }
    }
  }
  return labels
})
// Keep the original slots and align each short label with its own icon.
// Intrinsic CJK run widths do not describe the space available in a card.
const localizedStyles = computed(() => {
  const styles: Record<string, string> = {}
  if (locale.value === 'zh') return styles
  for (const n of nodes.values()) {
    if (n.type === 'TEXT' && n.css.includes('white-space:nowrap') && !n.css.includes('text-align:center')) {
      styles[n.id] = 'width:max-content;'
    }
  }
  for (const n of nodes.values()) {
    if (n.name !== 'Link' || n.children.length !== 2 || !n.children.some(child => child.type === 'TEXT')) continue
    styles[n.id] = 'display:flex;gap:4px;align-items:center;justify-content:center;'
    for (const child of n.children) styles[child.id] =
      'position:relative;inset:auto;flex:none;' + (child.type === 'TEXT' ? 'width:max-content;' : '')
  }
  return styles
})
const text = (key: number) => labels.value[id(key)] || tx(nodes.get(id(key))?.text ?? '')
const attributes: Record<string, Record<string, string | number>> = { [id(10097)]: { tabindex: 0, role: 'region', get 'aria-label'() { return text(10072) } } }
const actions: Record<string, HomeSourceAction> = {}
function link(keys: number[], href: string) {
  keys.forEach((key) => (actions[id(key)] = { href }))
}
function button(keys: number[], action: string) {
  keys.forEach((key) => (actions[id(key)] = { action }))
}
button([9395, 10088, 10805, 10813], 'consultation')
link([9400], '#home-process')
link([9470], '#home-why')
link([9483], '#home-assessment')
link([9496], '#home-trust')
link([9509], '#home-cta')
link([10092, 10809], '/report')
link([10146, 10587, 10594, 10601, 10608, 10615], '/hospitals')
link([10158], '/insurance')
link([10218, 10228, 10236, 10243, 10259, 10269], '/diseases-technologies')
link([10250], '/dental')
link([10274], '/cases')
actions[id(10175)] = homeRevisionActions['4930:4208']!
actions[id(10191)] = homeRevisionActions['4930:4229']!
;[9528, 9544, 9560, 9576, 9592, 9608].forEach((key, i) => button([key], 'why:' + i))
;[10628, 10660, 10692, 10724].forEach((key, i) => button([key], 'doctor:' + i))
const details: Record<string, () => { title: string; lines: string[] }> = {}
type DetailKey = keyof typeof full extends `${infer N extends number}` ? N : never
function more(key: number, title: number, ...items: DetailKey[]) {
  button([key], 'detail:' + key)
  details[key] = () => ({ title: text(title), lines: items.map((item) => full[String(item) as keyof typeof full]) })
}
more(9458, 9467, 9459)
more(9827, 9834, 9835)
more(9861, 9863, 9869, 9874, 9879, 9884)
more(9890, 9892, 9898, 9903, 9908, 9913)
more(9923, 9929, 9930)
more(9937, 9939, 9945, 9950, 9955, 9960)
more(9966, 9968, 9974, 9979, 9984, 9989)
more(9999, 10004, 10005)
more(10012, 10014, 10020, 10025, 10030, 10035)
more(10041, 10043, 10049, 10054, 10059, 10064)
more(10105, 10103, 10116, 10127, 10139, 10145, 10151, 10163)
more(10122, 10125, 10127)
more(10134, 10137, 10139)
more(10140, 10143, 10145)
more(10321, 10282, 10284)
more(10330, 10334, 10336)
more(10342, 10346, 10348)
more(10354, 10358, 10360)
more(10522, 10527, 10531)
more(10537, 10542, 10546)
more(10552, 10557, 10561)
more(10567, 10572, 10576)
;[10467, 10483, 10499].forEach((key, i) => {
  button([key], 'detail:' + key)
  details[key] = () => ({ title: text(key + 9), lines: care[i]!.paragraphs.map((p) => tx(p.label) + (locale.value === 'zh' ? '' : ' ') + tx(p.text)) })
})
const dialog = ref<HTMLDialogElement>()
const detailKey = ref<string>()
const detail = computed(() => detailKey.value ? details[detailKey.value]?.() : undefined)
const selected = shallowRef<PatientCase | null>(null)
const story = ref<HTMLElement | null>(null)
const strength = ref<HTMLElement | null>(null)
const props = defineProps<{ dialogOpen: boolean }>()
const paused = computed(() => props.dialogOpen || !!selected.value || !!detail.value)
const home = ref<HTMLElement>()
const loopRows = new Map<string, number>()
const replicas = new Map<string, { cards: HomeSourceNodeData[]; offset: number }>()
const replicaAttributes: Record<string, { tabindex: number }> = {}
for (const [viewport, track] of [
  [9526, 9527],
  [10370, 10370],
  [10519, 10521],
  [10586, 10586],
  [10625, 10627],
] as const) {
  const cards = nodes.get(id(track))!.children.filter((card) => card.visible)
  const step = cards[1]!.x - cards[0]!.x
  attributes[id(viewport)] = { 'data-loop-row': '' }
  loopRows.set(id(viewport), step * cards.length)
  replicas.set(id(track), { cards, offset: step * cards.length })
  for (const card of cards) replicaAttributes[card.id] = { tabindex: -1 }
}
useLoopingCards(home, loopRows, paused)
const { activeIndex: slide, select } = useAutoplayCarousel(story, patientCases.length, { pauseWhen: paused })
const { activeIndex: panel, select: selectPanel } = useAutoplayCarousel(strength, 3, { pauseWhen: paused })
button([9433], 'story')
// Keep the five slots from the mobile frame while exposing the entire case library.
const firstDot = computed(() => Math.max(0, Math.min(slide.value - 3, patientCases.length - 5)))
const storyCopy = computed(() => {
  if (!slide.value) return {}
  const copy = homePatientStories[slide.value]!
  return Object.fromEntries(
    [9436, 9437, 9443, 9450]
      .map((key, i) => [id(key), copy[i]!.text])
      .concat([[id(9453), locale.value !== 'zh' ? text(10656) : [2, 5].includes(slide.value) ? '查看她的故事' : '查看他的故事']]),
  )
})
const storyStyle = computed<Record<string, string>>(() => {
  const css: Record<string, string> = {}
  if (slide.value)
    css[id(9426)] = 'background:center/cover no-repeat url(' + patientCases[slide.value]!.photos[0] + ');'
  return css
})
async function activate(action: string, event: MouseEvent) {
  if (action === 'story') selected.value = patientCases[slide.value]!
  else if (action.startsWith('detail:')) {
    detailKey.value = action.slice(7)
    await nextTick()
    dialog.value?.showModal()
    dialog.value?.scrollTo(0, 0)
  } else emit('activate', action, event)
}
const width = ref(window.innerWidth)
const hidden = ref(document.hidden)
const touchingPartners = ref(false)
function touchStart(event: TouchEvent) {
  touchingPartners.value = event.target instanceof Element && !!event.target.closest('[data-figma-node="5599:10794"]')
}
function touchEnd() {
  touchingPartners.value = false
}
const resize = () => {
  width.value = document.documentElement.clientWidth
}
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const partners = document.querySelector('[data-figma-node="5599:10794"]')
    if (partners) partners.scrollLeft = 639
  }
})
const visibility = () => {
  hidden.value = document.hidden
}
onMounted(() => {
  resize()
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', visibility)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  document.removeEventListener('visibilitychange', visibility)
})
const scale = computed(() => Math.min(width.value, 460) / 375)
const others = [
  () => import('../../../docs/figma-source/home/strength-02/source-tree-2026-10-19.json'),
  () => import('../../../docs/figma-source/home/strength-03/source-tree-2026-10-19.json'),
]
const mosaic = shallowRef<HomeSourceNodeData>()
watch(panel, async (value, _, cleanup) => {
  mosaic.value = undefined
  if (!value) return
  let stale = false
  cleanup(() => {
    stale = true
  })
  const frame = (await others[value - 1]!()).default.root as HomeSourceNodeData
  const node = frame.children[0]?.children.find((c) => c.width >= 1200 && c.height >= 300)
  if (!stale && node) mosaic.value = sourceAtOrigin(node)
})
const panelCopy = computed<Record<string, string>>(() => ({
  [id(10784)]: [text(10784), '来华就医的最后一公里解决方案', '从诊断到康复，全程可见可控'][panel.value]!,
  [id(10785)]: [text(10785), '让每一位来华患者，从落地那一刻起就被照顾', '数字化平台让您随时掌握治疗进度与费用明细'][
    panel.value
  ]!,
}))
function register(el: unknown, key: string) {
  if (key === id(9421)) story.value = el as HTMLElement | null
  if (key === id(10755)) strength.value = el as HTMLElement | null
}
const omitted = [9427, 10520, 10626, 10786].map(id)
</script>
<template>
  <div
    ref="home"
    class="mobile-home"
    data-figma-node="5599:9373"
    :class="{ paused: hidden || paused || touchingPartners }"
    @touchstart.passive="touchStart"
    @touchend.passive="touchEnd"
    @touchcancel.passive="touchEnd"
    :style="{ zoom: scale }"
  >
    <section
      v-for="frame in sections"
      :id="anchors[frame.id.slice(5)]"
      :key="frame.id"
      :ref="(el) => register(el, frame.id)"
    >
      <HomeSourceNode
        :node="frame"
        :tags="tags"
        :attributes="attributes"
        :actions="actions"
        :hidden="omitted"
        root preserve-geometry
        :defer-images="frame.id !== id(9388) && frame.id !== id(9421)"
        :texts="frame.id === id(9421) ? { ...labels, ...storyCopy } : frame.id === id(10755) ? { ...labels, ...panelCopy } : labels"
        :styles="frame.id === id(9421) ? { ...localizedStyles, ...storyStyle } : localizedStyles"
        @activate="activate"
      >
        <template #after="{ node }">
          <div
            v-if="replicas.has(node.id)"
            aria-hidden="true"
            class="loop-copy"
            :style="{ left: replicas.get(node.id)?.offset + 'px' }"
          >
            <HomeSourceNode
              v-for="card in replicas.get(node.id)?.cards"
              :key="card.id"
              :node="card"
              replica preserve-geometry
              :texts="labels"
              :styles="localizedStyles"
              :actions="actions"
              :attributes="replicaAttributes"
              @activate="activate"
            />
          </div>
          <div v-if="node.id === id(9426)" class="dots">
            <button
              v-for="(_, i) in patientCases"
              v-show="i >= firstDot && i < firstDot + 5"
              :key="i"
              type="button"
              :aria-label="text(9423) + (i + 1)"
              :aria-pressed="slide === i"
              @click="select(i)"
            />
          </div>
          <CertificatePreview v-if="node.id === id(10117)" />
          <template v-if="node.id === id(10759)">
            <div v-if="mosaic" class="mosaic" aria-hidden="true">
              <div :style="{ zoom: Math.min(343 / mosaic.width, 110 / mosaic.height) }">
                <HomeSourceNode :node="mosaic" root />
              </div>
            </div>
            <div class="dots strength-dots">
              <button
                v-for="i in 3"
                :key="i"
                type="button"
                :aria-label="text(10757) + i"
                :aria-pressed="panel === i - 1"
                @click="selectPanel(i - 1)"
              />
            </div>
          </template>
        </template>
      </HomeSourceNode>
    </section>
  </div>
  <PatientCaseDialog :patient="selected" @close="selected = null" />
  <dialog
    ref="dialog"
    aria-labelledby="home-more-title"
    @close="!dialog?.open && (detailKey = undefined)"
    @click.self="dialog?.close()"
  >
    <article v-if="detail">
      <button type="button" :aria-label="tx('关闭')" autofocus @click="dialog?.close()">×</button>
      <h2 id="home-more-title">{{ detail.title }}</h2>
      <p v-for="line in detail.lines" :key="line">{{ tx(line) }}</p>
    </article>
  </dialog>
</template>
<style scoped>
/* Keep the 240×46 appointment button and centre the priced label with its arrow. */
:deep([data-figma-node="5599:10813"]) {
  display:flex;align-items:center;justify-content:center;gap:4px;padding:0;
}
:deep([data-figma-node="5599:10813"] > [data-figma-node]) {
  position:relative!important;inset:auto!important;flex:none;
}
:deep([data-figma-node="5599:10814"]) { width:auto!important; }
.mobile-home {
  width: 375px;
  margin-inline: auto;
}
section {
  scroll-margin-top: 60px;
  overflow: clip;
}
.mobile-home :deep(:is(a, button)) {
  padding: 0;
  color: inherit;
}
.mobile-home :deep(:focus-visible) {
  outline: 2px solid #2563eb;
  outline-offset: -2px;
}
.mobile-home :deep([data-loop-row]) {
  overflow-x: auto !important;
  overflow-y: hidden !important;
  overscroll-behavior-x: contain;
  scroll-behavior: auto;
  scrollbar-width: none;
}
.mobile-home :deep([data-figma-node='5599:10582']) {
  overflow: visible !important;
}
.mobile-home :deep([data-figma-node='5599:10586']) {
  width: 359px !important;
}
.mobile-home :deep([data-figma-node='5599:9526']) {
  scroll-padding-left: 16px;
}
.mobile-home :deep([data-figma-node='5599:10096']) {
  overflow: hidden;
  border-radius: 24px;
}
.mobile-home :deep([data-figma-node='5599:10097']) {
  overflow-y: auto !important;
  border-radius: 24px;
  scrollbar-width: none;
}
.mobile-home :deep([data-figma-node='5599:10100']) {
  position: sticky !important;
  pointer-events: none;
}
.mobile-home
  :deep(
    :is(
      [data-figma-node='5599:9436'],
      [data-figma-node='5599:9437'],
      [data-figma-node='5599:9443'],
      [data-figma-node='5599:9450']
    )
  ) {
  white-space: nowrap !important;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mobile-home :deep([data-figma-node='5599:10318']) {
  height: 20px !important;
}
.mobile-home :deep([data-figma-node='5599:10783'] p) {
  width: 343px !important;
  left: -53px !important;
  text-align: center !important;
}
.mosaic {
  position: absolute;
  inset: 0 0 auto;
  height: 110px;
  overflow: hidden;
  background: white;
}
.dots {
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
}
.dots button {
  width: 24px;
  height: 36px;
  cursor: pointer;
}
.dots button::after {
  content: '';
  display: block;
  width: 16px;
  height: 4px;
  margin: auto;
  border-radius: 4px;
  background: #ffffff80;
}
.strength-dots {
  bottom: -16px;
}
.strength-dots button::after {
  background: #e4e4e4;
}
.dots button[aria-pressed='true']::after {
  background: #f97316;
}
dialog {
  margin: auto;
  padding: 0;
  border: 0;
  border-radius: 18px;
  width: min(90vw, 420px);
  max-height: 80dvh;
  color: #13202a;
  overscroll-behavior: contain;
}
dialog::backdrop {
  background: #0007;
}
article {
  padding: 24px;
}
article button {
  float: right;
  width: 32px;
  height: 32px;
  font-size: 22px;
}
article h2 {
  font-size: 18px;
  line-height: 30px;
  margin-right: 36px;
}
article p {
  font-size: 15px;
  line-height: 1.7;
  margin-top: 14px;
  color: #4b5563;
}

.mobile-home :deep([data-figma-node='5599:10795']) {
  overflow: visible !important;
}
.mobile-home :deep([data-figma-node='5599:10796']) {
  width: 200% !important;
  background-size: 50% 100% !important;
  background-repeat: repeat-x !important;
  background-position: left !important;
  animation: partners 45s linear infinite;
}
@keyframes partners {
  to {
    transform: translateX(-50%);
  }
}
.mobile-home.paused :deep([data-figma-node='5599:10796']),
.mobile-home :deep([data-figma-node='5599:10794']:active [data-figma-node='5599:10796']) {
  animation-play-state: paused;
}
@media (hover: hover) {
  .mobile-home :deep([data-figma-node='5599:10794']:hover [data-figma-node='5599:10796']) {
    animation-play-state: paused;
  }
  .mobile-home :deep(:is(button, a):hover) {
    filter: brightness(0.95);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .mobile-home :deep(:is(button, a)) {
    transition:
      scale 0.18s ease,
      filter 0.18s ease;
  }
  .mobile-home :deep(:is(button, a):active) {
    scale: 0.98;
  }
  .mobile-home
    :deep(
      :is(
        [data-figma-node='5599:10523'],
        [data-figma-node='5599:10538'],
        [data-figma-node='5599:10553'],
        [data-figma-node='5599:10568']
      )
    ) {
    transition: scale 0.35s ease;
  }
  .mobile-home
    :deep(
      button:is(:active, :focus-visible)
        > :is(
          [data-figma-node='5599:10523'],
          [data-figma-node='5599:10538'],
          [data-figma-node='5599:10553'],
          [data-figma-node='5599:10568']
        )
    ) {
    scale: 1.04;
  }
}
@media (prefers-reduced-motion: reduce) {
  .mobile-home :deep([data-figma-node='5599:10794']) {
    overflow-x: auto !important;
    scrollbar-width: none;
  }
  .mobile-home :deep([data-figma-node='5599:10795']) {
    left: 0 !important;
  }
  .mobile-home :deep([data-figma-node='5599:10796']) {
    animation: none;
    width: 100% !important;
    background-size: cover !important;
  }
}
.loop-copy {
  position: absolute;
  top: 0;
  width: 100%;
  height: 100%;
}
@media (prefers-reduced-motion: reduce) {
  .mobile-home :deep([data-loop-row]) {
    scroll-snap-type: x proximity;
  }
  .mobile-home :deep([data-loop-row] :is(button, a)) {
    scroll-snap-align: start;
  }
  .loop-copy {
    display: none;
  }
}
/* A short heading occupies the same baseline as its original left-aligned
   Chinese label. Do not centre a Latin word inside a narrower CJK run. */
.mobile-home:not(:lang(zh)) :deep(:is([data-figma-node="5599:10102"],[data-figma-node="5599:10214"]) > .home-source-node--text) {
  width: 343px !important;
  text-align: left !important;
}
.mobile-home:not(:lang(zh)) :deep([data-figma-node="5599:10309"]) { width: 308px !important; }
.mobile-home:not(:lang(zh)) :deep([data-figma-node="5599:10697"]) { font-size: 12px !important; }
.mobile-home:not(:lang(zh)) :deep(:is(
  [data-figma-node="5599:10368"],[data-figma-node="5599:10369"],
  [data-figma-node="5599:10517"],[data-figma-node="5599:10518"],
  [data-figma-node="5599:10758"],[data-figma-node="5599:10793"],
  [data-figma-node="5599:10585"],[data-figma-node="5599:10624"],[data-figma-node="5599:10173"]
)) { width: 343px !important; text-align: left !important; }
.mobile-home:not(:lang(zh)) :deep([data-figma-node="5599:10783"] p) {
  min-height: 18px; height: auto !important; white-space: normal !important; line-height: 1.25 !important;
}
</style>
