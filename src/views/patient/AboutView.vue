<script setup lang="ts">
import { computed, ref } from 'vue'
import '@/assets/styles/home-card-motion.css'
import HomeRevisionSection from '@/components/common/HomeRevisionSection.vue'
import AboutReviews from '@/components/common/AboutReviews.vue'
import AboutSelection from '@/components/common/AboutSelection.vue'
import AboutComparison from '@/components/common/AboutComparison.vue'
import AboutHero from '@/components/common/AboutHero.vue'
import AboutAssessmentDialog from '@/components/common/AboutAssessmentDialog.vue'
import AboutRevisionFaq from '@/components/common/AboutRevisionFaq.vue'
import CertificatePreview from '@/components/common/CertificatePreview.vue'
import {
  type HomeSourceAction,
  type HomeSourceNodeData,
} from '@/components/common/HomeSourceNode.vue'
import { useSiteCopy } from '@/i18n/siteCopy'
const { locale } = useSiteCopy()
const modules = import.meta.glob<{
  default: {
    root: HomeSourceNodeData
  }
}>([
  '../../data/about-source/5112-*.json',
  '!../../data/about-source/5112-74.json',
  '!../../data/about-source/5112-752.json',
  '!../../data/about-source/5112-1349.json',
  '!../../data/about-source/5112-1313.json',
])
const sections = [
  [74, 757],
  [148, 268],
  [179, 1150],
  [381, 1210],
  [504, 744],
  [552, 901],
  [673, 788],
  [752, 1066],
  [816, 598],
  [888, 1055],
  [1017, 390],
  [1034, 902],
  [1250, 868],
  [1313, 578],
  [1349, 645],
  [1432, 662],
].map(([id, height]) => ({
  id: id!,
  height: height!,
  load: modules[`../../data/about-source/5112-${id}.json`]!,
}))
const actions: Record<string, HomeSourceAction> = {}
const attributes: Record<string, Record<string, string | boolean>> = {}
const tags: Record<string, 'h1' | 'h2' | 'h3' | 'h4'> = { '5112:78': 'h1' }
const texts: Record<string, string> = {
  '5112:184': 'Univadoc为什么值得你信任',
  '5112:564': 'Univadoc',
  '5112:1039': '媒体报道的不只是一个平台，更是让优质医疗跨越国界的可能',
}
function link(ids: number[], href: string, external = false) {
  for (const id of ids) actions[`5112:${id}`] = { href, external }
}
function action(ids: number[], name: string) {
  for (const id of ids) actions[`5112:${id}`] = { action: name }
}
const assessmentOpen = ref(false)
action([82, 1029, 1440], 'assessment')
action([1445], 'consultation')
link([301], '/report')
link([317], '/cost')
link([333], '/doctors')
link([349], '#about-journey')
link([365], '#about-company')
link(
  [1218],
  'https://finance.yahoo.com/healthcare/articles/univadoc-launches-ai-powered-platform-130000829.html',
  true,
)
link(
  [1234],
  'https://www.streetinsider.com/Globe+Newswire/Univadoc+Launches+AI-Powered+Platform+Connecting+Global+Patients+to+China%27s+Leading+Hospitals/27405500.html',
  true,
)
for (const id of [285, 301, 317, 333, 349, 365, 512, 522, 532, 542, 1218, 1234])
  attributes[`5112:${id}`] = { 'data-home-outline': true }
for (const id of [824, 833, 842, 851, 896, 901, 906, 911, 972, 995])
  attributes[`5112:${id}`] = { 'data-home-outline': true }
for (const id of [295, 311, 327, 343, 359, 375, 1228, 1244])
  attributes[`5112:${id}`] = { 'data-home-card-cta': true }
for (const id of [184, 388, 507, 555, 676, 819, 891, 1025, 1037, 1253, 1352, 1436])
  tags[`5112:${id}`] = 'h2'
for (const id of [
  293, 309, 325, 341, 357, 373, 414, 421, 426, 517, 527, 537, 547, 828, 837, 846, 855,
  898, 903, 908, 913, 974, 997,
])
  tags[`5112:${id}`] = 'h3'
const metricStyles = computed(() =>
  locale.value === 'zh'
    ? {}
    : Object.fromEntries(
        [152, 157, 162, 167, 176].map((id) => [
          `5112:${id}`,
          'white-space:nowrap!important;text-align:center;',
        ]),
      ),
)
function activate(name: string) {
  if (name === 'assessment') assessmentOpen.value = true
  if (name === 'consultation') window.dispatchEvent(new CustomEvent('open-consultation'))
}
</script>

<template>
  <div class="about-revision home-revision">
    <template v-for="section in sections" :key="section.id">
      <AboutHero v-if="section.id === 74" @assess="assessmentOpen = true" />
      <div v-else-if="section.id === 552" class="about-comparison-responsive">
        <AboutComparison class="about-comparison-mobile" />
        <HomeRevisionSection
          class="about-comparison-desktop"
          :load="section.load"
          :height="section.height"
          :actions="actions"
          :tags="tags"
          :texts="texts"
        />
      </div>
      <AboutRevisionFaq v-else-if="section.id === 1313" />
      <AboutReviews v-else-if="section.id === 1349" />
      <AboutSelection v-else-if="section.id === 752" />
      <HomeRevisionSection
        v-else
        auto-layout-defaults
        :id="
          section.id === 381 ? 'about-company' : section.id === 673 ? 'about-journey' : undefined
        "
        :load="section.load"
        :height="section.height"
        :actions="actions"
        :attributes="attributes"
        :tags="tags"
        :texts="texts"
        :styles="section.id === 148 ? metricStyles : undefined"
        @activate="activate"
      >
        <template v-if="section.id === 179" #after="{ node }">
          <CertificatePreview v-if="node.id === '5112:285'" trigger-label="展开注册证明文件" />
        </template>
      </HomeRevisionSection>
    </template>
    <AboutAssessmentDialog :open="assessmentOpen" @close="assessmentOpen = false" />
  </div>
</template>

<style scoped>
.about-revision {
  margin-top: -64px;
  color: #13202a;
  font-family: 'PingFang SC', sans-serif;
  -webkit-font-smoothing: antialiased;
}
.about-comparison-mobile {
  display: none;
}
.about-revision:not(:lang(zh)) :deep([data-figma-name='8,000+']),
.about-revision:not(:lang(zh)) :deep([data-figma-name='24h']) {
  white-space: nowrap !important;
  min-width: max-content !important;
}
.about-revision:not(:lang(zh)) :deep([data-figma-node='5112:152']),
.about-revision:not(:lang(zh)) :deep([data-figma-node='5112:176']) {
  left: 0 !important;
  width: 100% !important;
  text-align: center !important;
}

@media (max-width: 900px) {
  .about-revision {
    margin-top: 0;
  }
  .about-comparison-mobile {
    display: block;
  }
  .about-comparison-desktop {
    display: none;
  }
  .about-revision :deep([data-figma-node='5112:825']),
  .about-revision :deep([data-figma-node='5112:834']),
  .about-revision :deep([data-figma-node='5112:843']),
  .about-revision :deep([data-figma-node='5112:852']) {
    width: 90px !important;
    height: 90px !important;
    flex: none !important;
    align-self: center;
  }
  .about-revision :deep([data-figma-name='Frame 735']),
  .about-revision :deep([data-figma-name='Frame 640']) {
    width: 18px !important;
    height: 18px !important;
    flex: none !important;
    padding: 0 !important;
  }

  .about-revision :deep(.home-source-node--text span) {
    font-size: inherit !important;
    line-height: inherit !important;
    letter-spacing: inherit !important;
  }
  .about-revision :deep([data-figma-node='5112:556']),
  .about-revision :deep([data-figma-node='5112:558']) {
    overflow-x: auto !important;
  }
}

.about-revision:not(:lang(zh)) :deep([data-figma-node='5113:5']) {
  width: 300px !important;
  white-space: nowrap !important;
}
.about-revision:not(:lang(zh)) :deep([data-figma-node='5113:6']) {
  width: 180px !important;
  left: auto !important;
  right: 0 !important;
  white-space: nowrap !important;
  text-align: right !important;
}
.about-revision:not(:lang(zh)) :deep([data-figma-node='5112:184']),
.about-revision:not(:lang(zh)) :deep([data-figma-node='5112:555']),
.about-revision:not(:lang(zh)) :deep([data-figma-node='5112:676']),
.about-revision:not(:lang(zh)) :deep([data-figma-node='5112:819']) {
  left: 0 !important;
  width: 100% !important;
  max-width: 100% !important;
}

.about-revision :deep([data-figma-node='5112:1029']),
.about-revision :deep([data-figma-node='5112:1440']),
.about-revision :deep([data-figma-node='5112:1445']) {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 8px !important;
  width: max-content !important;
  height: auto !important;
  min-height: 50px !important;
  padding: 12px 24px !important;
  max-width: 100% !important;
}
.about-revision :deep([data-figma-node='5112:1029'] > *),
.about-revision :deep([data-figma-node='5112:1440'] > *),
.about-revision :deep([data-figma-node='5112:1445'] > *) {
  position: relative !important;
  inset: auto !important;
  width: auto !important;
  height: auto !important;
  white-space: nowrap !important;
}
.about-revision :deep([data-figma-node='5112:1029'] [data-figma-name='Icon']),
.about-revision :deep([data-figma-node='5112:1440'] [data-figma-name='Icon']),
.about-revision :deep([data-figma-node='5112:1445'] [data-figma-name='Icon']) {
  width: 20px !important;
  height: 20px !important;
  flex: none !important;
}
@media (min-width: 901px) {
  .about-revision :deep([data-figma-node='5112:1029']) {
    left: 50% !important;
    transform: translateX(-50%) !important;
  }
}
@media (max-width: 900px) {
  .about-revision :deep([data-home-card-cta]) {
    width: 100% !important;
    gap: 4px !important;
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
  }
  .about-revision :deep([data-home-card-cta] > [data-figma-name='Paragraph']) {
    flex: 0 1 auto !important;
    width: auto !important;
    min-width: 0 !important;
  }
  .about-revision :deep([data-home-card-cta] .home-source-node--text) {
    width: auto !important;
    white-space: normal !important;
    overflow-wrap: break-word !important;
  }
  .about-revision :deep([data-home-card-cta] > [data-figma-name='Icon']) {
    flex: none !important;
    width: 16px !important;
    height: 16px !important;
  }
}

@media (max-width: 900px) {
  .about-revision
    :deep(
      [data-home-card-cta][data-figma-node]:not(:lang(zh))
        .home-source-node--text[data-figma-node]
    ) {
    white-space: normal !important;
    max-width: 100% !important;
    overflow-wrap: break-word !important;
    width: auto !important;
  }
  .about-revision
    :deep([data-home-card-cta][data-figma-node]:not(:lang(zh)) > [data-figma-name='Paragraph']) {
    flex: 0 1 auto !important;
    max-width: calc(100% - 20px) !important;
  }
}
</style>
