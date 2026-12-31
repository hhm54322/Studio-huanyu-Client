<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { homeDesktopQuery, mobileHome } from '@/router/patientBody'
import { useRoute } from 'vue-router'
import HomeProcessRail from '@/components/common/HomeProcessRail.vue'
import HomeRevisionSection from '@/components/common/HomeRevisionSection.vue'
import HomeRevisionHero from '@/components/common/HomeRevisionHero.vue'
import '@/assets/styles/home-card-motion.css'
import HomeSourceNode, { type HomeSourceNodeData } from '@/components/common/HomeSourceNode.vue'
import { homeSourceDialog } from '@/components/common/homeSourceDialog'
import { homeExpertDialog } from '@/components/common/homeExpertDialog'
import {
  homeDepartmentHeadingIds,
  homeJourneyStages,
  homeRevisionActions,
  homeRevisionAttributes,
} from '@/data/homeRevision'
import assistant from '../../../docs/figma-source/home/revision-2026-11-30/4930-5333.json'

import { useSiteCopy } from '@/i18n/siteCopy'
import { infoText } from '@/i18n/patientInfo'
const { locale } = useSiteCopy()
// Keep directory names intact. Only the four compact homepage previews
// use the hospital short forms, with the full name in the directory.
const hospitalPreviews = computed(() => {
  const labels = {
    en: ['Fudan Cancer Center', 'PLA General Hospital', 'First Affiliated, SYSU', 'West China Hospital'],
    id: ['Pusat Kanker Fudan', 'RS Umum PLA', 'RS Afiliasi Pertama SYSU', 'RS West China'],
    ms: ['Pusat Kanser Fudan', 'Hospital Besar PLA', 'Hospital Pertama SYSU', 'Hospital West China'],
  }
  const code = locale.value
  if (!(code === 'en' || code === 'id' || code === 'ms')) return
  return Object.fromEntries([4690,4697,4704,4711].map((id,i) => [`4930:${id}`, labels[code][i]!]))
})
// Leave payment and extra-cost information in the cost section only.
const journeyCopy = computed(() => ({
  '4930:3356': infoText(locale.value, 'reviewRecords'),
  '4930:3361': infoText(locale.value, 'preferences'),
  '4930:3492': infoText(locale.value, 'handover'),
}))

const MobileHome = mobileHome.component
const HomePatientStories = defineAsyncComponent(() => import('@/components/common/HomePatientStories.vue'))
const HomeStrengthSection = defineAsyncComponent(() => import('@/components/common/HomeRevisionStrength.vue'))
const HomePartnersSection = defineAsyncComponent(() => import('@/components/common/HomeRevisionPartners.vue'))
const HomeCareSection = defineAsyncComponent(() => import('@/components/common/HomeCareSection.vue'))
const HomeTrustSection = defineAsyncComponent(() => import('@/components/common/HomeTrustSection.vue'))
const route = useRoute()
const page = ref<HTMLElement>()
const activeDepartment = ref<string | null>(null)
const desktop = window.matchMedia(homeDesktopQuery)
const wide = ref(desktop.matches)
const updateWidth = () => { wide.value = desktop.matches }
onMounted(() => desktop.addEventListener('change', updateWidth))
onBeforeUnmount(() => desktop.removeEventListener('change', updateWidth))

type Module = { default: { root: HomeSourceNodeData } }
const imports = import.meta.glob<Module>('../../../docs/figma-source/home/revision-2026-11-30/4930-*.json')
const sourceForSection = (id: number) => imports[`../../../docs/figma-source/home/revision-2026-11-30/4930-${id}.json`]
const sections = [
  { id:3610, height:692, anchor:'home-assessment' },
  { id:3644, height:1118, anchor:'home-trust' },
  { id:4024, height:938, anchor:'home-media' },
  { id:4250, height:984 },
  { id:4397, height:820 },
  { id:4439, height:508 },
  { id:4477, height:716, anchor:'care-section' },
  { id:4629, height:772, anchor:'coordinators' },
  { id:4677, height:799 },
  { id:4720, height:636 },
  { id:4983, height:831, anchor:'data-section' },
  { id:5023, height:788 },
  { id:5163, height:412, anchor:'home-cta' },
]

const headings: Record<string, 'h1' | 'h2' | 'h3'> = {}
for (const id of [2985,3044,3258,3389,3501,3615,3647,4027,4253,4400,4443,4632,4681,4724,4987,5167]) {
  headings[`4930:${id}`] = 'h2'
}
for (const id of [
  2993,3006,3019,3032,3153,3169,3185,3201,3217,3233,3270,3340,3364,3401,3452,3476,3513,3564,3588,
  3658,3673,3686,3694,3702,3719,4215,4236,4278,4289,4299,4309,4321,4332,4460,4467,4474,
  4642,4652,4662,4672,4690,4697,4704,4711,4733,4765,4797,4828,
]) {
  headings[`4930:${id}`] = 'h3'
}

const whyPanels = [
  { desktop:'143:4038', mobile:'1541:1005', desktopTitle:'143:4081', mobileTitle:'1541:1044', close:'143:4039', mobileClose:'1541:1006' },
  { desktop:'143:4223', mobile:'1541:1050', desktopTitle:'143:4248', mobileTitle:'1541:1142', close:'143:4224', mobileClose:'1541:1051' },
  { desktop:'143:4319', mobile:'1541:1148', desktopTitle:'143:4342', mobileTitle:'1541:1207', close:'143:4320', mobileClose:'1541:1149' },
  { desktop:'143:4087', mobile:'1541:1213', desktopTitle:'143:4122', mobileTitle:'1541:1248', close:'143:4088', mobileClose:'1541:1214' },
  { desktop:'143:4130', mobile:'1541:1254', desktopTitle:'143:4164', mobileTitle:'1541:1286', close:'143:4131', mobileClose:'1541:1255' },
  { desktop:'143:4170', mobile:'1541:1292', desktopTitle:'143:4203', mobileTitle:'1541:1322', close:'143:4171', mobileClose:'1541:1293' },
]
const selectedWhy = ref<number | null>(null)
const selectedExpert = ref<number | null>(null)
const whyPanel = computed(() => selectedWhy.value === null ? undefined : whyPanels[selectedWhy.value])
const dialogActions = computed(() => whyPanel.value ? {
  [whyPanel.value.close]: { action:'why:close', label:'关闭详情' },
  [whyPanel.value.mobileClose]: { action:'why:close', label:'关闭详情' },
} : {})
let dialogTrigger: HTMLElement | null = null
function closeDialog() {
  selectedWhy.value = null
  selectedExpert.value = null
  void nextTick(() => dialogTrigger?.focus({ preventScroll: true }))
}
function activate(action: string, event: MouseEvent) {
  const [kind, index] = action.split(':')
  if (kind === 'consultation') window.dispatchEvent(new CustomEvent('open-consultation'))
  if (kind === 'why' || kind === 'doctor') {
    dialogTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
    if (kind === 'why') selectedWhy.value = Number(index)
    else selectedExpert.value = Number(index)
  }
}
let anchorObserver: MutationObserver | undefined
function stopAnchorRestore() {
  anchorObserver?.disconnect()
  anchorObserver = undefined
}
function restoreAnchor() {
  stopAnchorRestore()
  const root = page.value
  if (!root || !route.hash) return
  const id = route.hash.slice(1)
  const align = () => {
    const target = document.getElementById(id)
    if (!target || root.querySelector('.home-revision-section[aria-busy="true"]')) return
    stopAnchorRestore()
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    target.scrollIntoView({ behavior })
  }
  anchorObserver = new MutationObserver(align)
  anchorObserver.observe(root, { childList:true, subtree:true, attributes:true, attributeFilter:['aria-busy'] })
  align()
}
onMounted(restoreAnchor)
watch(() => route.hash, restoreAnchor)
onBeforeUnmount(stopAnchorRestore)
</script>

<template>
  <div ref="page" class="home-revision" data-figma-node="4930:2934" @wheel.passive="stopAnchorRestore" @touchstart.passive="stopAnchorRestore">
    <MobileHome v-if="!wide" :dialog-open="selectedWhy !== null || selectedExpert !== null" @activate="activate" />
    <template v-else>
    <HomeRevisionHero @activate="activate" />
    <HomePatientStories id="patient-story" revised />
    <HomeRevisionSection id="home-process" :load="sourceForSection(2979)" :height="672"
      :actions="homeRevisionActions" :attributes="homeRevisionAttributes" :tags="headings" @activate="activate" />
    <div class="home-journey">
      <HomeProcessRail />
      <HomeRevisionSection v-for="(stage, index) in homeJourneyStages" :id="stage.anchor" :key="stage.section"
        :load="sourceForSection(stage.section)" :height="index === 0 ? 1190 : 1073"
        :texts="journeyCopy" :hidden="index === 0 ? ['4930:3241'] : undefined"
        :actions="homeRevisionActions" :attributes="homeRevisionAttributes" :tags="headings" @activate="activate" />
    </div>
    <template v-for="section in sections" :key="section.id">
      <HomeTrustSection v-if="section.id === 3644" :id="section.anchor" />
      <HomeStrengthSection v-else-if="section.id === 4983" :id="section.anchor" />
      <HomePartnersSection v-else-if="section.id === 5023" />
      <HomeCareSection v-else-if="section.id === 4477" :id="section.anchor" />
      <HomeRevisionSection v-else :id="section.anchor" :load="sourceForSection(section.id)" :texts="section.id === 4677 ? hospitalPreviews : undefined" :height="section.height"
        :actions="homeRevisionActions" :attributes="homeRevisionAttributes" :tags="headings" @activate="activate">
        <template #after="{ node }">
          <img v-if="node.id === '4930:3643'" class="home-report-preview__image"
            src="/images/figma/home-2026-11-30/report-preview-a479277c.webp"
            alt="" width="1282" height="8192" loading="lazy" />
          <button
            v-else-if="homeDepartmentHeadingIds[node.id]"
            type="button"
            class="home-card-trigger home-department-trigger"
            :aria-labelledby="`home-department-${homeDepartmentHeadingIds[node.id]}`"
            :aria-pressed="activeDepartment === node.id"
            @click="activeDepartment = node.id"
          />
        </template>
      </HomeRevisionSection>
    </template>
    </template>
    <Teleport to="body">
      <div v-if="wide" class="home-revision-assistant">
        <HomeSourceNode :node="assistant.root" :actions="homeRevisionActions" root @activate="activate" />
      </div>
    </Teleport>
    <component v-if="whyPanel" :is="homeSourceDialog(whyPanel.desktop)"
      :desktop-panel="whyPanel.desktop" :mobile-panel="whyPanel.mobile"
      :desktop-title="whyPanel.desktopTitle" :mobile-title="whyPanel.mobileTitle" :actions="dialogActions" @close="closeDialog" />
    <component v-if="selectedExpert!==null" :is="homeExpertDialog(selectedExpert)" :expert="selectedExpert" @close="closeDialog" />
  </div>
</template>

<style scoped>
.home-revision { overflow:clip; }
@media (max-width:900px) { .home-revision { -webkit-text-size-adjust:100%; text-size-adjust:100%; } }
.home-revision :deep(section[id]) { scroll-margin-top:64px; }
.home-journey { position:relative; }
.home-report-preview__image { display:block; width:100%; height:auto; aspect-ratio:596 / 4287.70055; max-width:none; }
.home-card-trigger {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  border: 0;
  border-radius: inherit;
  background: transparent;
  cursor: pointer;
}
.home-card-trigger:focus-visible { outline: 2px solid #2563eb; outline-offset: -3px; }
.home-revision :deep([data-home-outline]:has(> .home-department-trigger)) {
  transition: background-color .25s ease, translate .35s cubic-bezier(.22, 1, .36, 1), box-shadow .35s ease;
}
.home-revision :deep([data-home-outline]:has(> .home-department-trigger[aria-pressed='true'])) {
  background-color: #eaf1ff !important;
  box-shadow: 0 18px 40px rgb(20 49 98 / 8%);
  z-index: 2;
}
.home-revision :deep([data-home-outline]:has(> .home-department-trigger[aria-pressed='true'])::after) {
  box-shadow: inset 0 0 0 1px #2563eb;
}
@media (prefers-reduced-motion: no-preference) {
  .home-revision :deep([data-home-outline]:has(> .home-department-trigger[aria-pressed='true'])) {
    translate: 0 -4px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .home-revision :deep([data-home-outline]:has(> .home-department-trigger)) { transition: none; }
}
@media (max-width:900px) { .home-journey :deep(section[id]) { scroll-margin-top:120px; } }
@media (max-width:700px) { .home-journey :deep(section[id]) { scroll-margin-top:108px; } }
@media (min-width:901px) { .home-revision { margin-top:-64px; } }
.home-revision-assistant { position:fixed;right:26px;bottom:24px;z-index:55; }
.home-revision-assistant :deep(button) { display:block; }
.home-revision-assistant :deep(button:focus-visible) { outline:2px solid #2563eb;outline-offset:3px; }
.home-revision-assistant:not(:lang(zh)) :deep(button) { display:flex;align-items:center;gap:8px;width:max-content!important;height:44px!important;padding:0 20px; }
.home-revision-assistant:not(:lang(zh)) :deep(button > *),
.home-revision-assistant:not(:lang(zh)) :deep(.home-source-node--text) { position:relative!important;inset:auto!important; }
.home-revision-assistant:not(:lang(zh)) :deep([data-figma-node="4930:5336"]),
.home-revision-assistant:not(:lang(zh)) :deep([data-figma-node="4930:5337"]) { white-space:nowrap!important;width:auto!important;height:20px!important; }
@media (701px <= width <= 900px) and (max-height:500px) {
  .home-revision-assistant :deep([data-figma-node="4930:5333"]) { display:grid!important; place-items:center; min-width:44px; width:44px!important; height:44px!important; padding:0!important; }
  .home-revision-assistant :deep([data-figma-node="4930:5334"]) { position:relative!important; inset:auto!important; }
  .home-revision-assistant :deep([data-figma-node="4930:5336"]) { display:none!important; }
}
</style>
