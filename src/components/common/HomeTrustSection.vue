<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useSiteCopy } from '@/i18n/siteCopy'
import source from '../../../docs/figma-source/home/revision-2026-11-30/4930-3644.json'
import AccordionPanel from './AccordionPanel.vue'
import CertificatePreview from './CertificatePreview.vue'

const { tx } = useSiteCopy()
const certificateOpen = ref(false)
const certificateLoaded = ref(false)
function toggleCertificate() {
  certificateLoaded.value = true
  certificateOpen.value = !certificateOpen.value
}
const nodes = new Map<string, string>()
function index(node: typeof source.root) {
  nodes.set(node.id, node.text)
  node.children.forEach(index)
}
index(source.root)
const copy = (id: number) => tx(nodes.get(`4930:${id}`) ?? '')
const cards = [
  { id: 3651, title: 3658, description: 3660 },
  { id: 3667, title: 3673, description: 3675, label: 3678 },
  { id: 3682, title: 3686, description: 3688 },
  { id: 3689, title: 3694, description: 3696 },
  { id: 3697, title: 3702, description: 3704, note: 3705, label: 3708, to: '/hospitals' },
  { id: 3712, title: 3719, description: 3721, label: 3724, to: '/insurance' },
]
const sourceId = (id: number) => `4930:${id}`
const sheets = [
  { id: '5176:24', page: 1, height: 216 },
  { id: '5176:27', page: 2, height: 215 },
]
</script>

<template>
  <section class="home-trust" data-figma-node="4930:3644" aria-labelledby="home-trust-title">
    <header class="home-trust__header" data-figma-node="4930:3645">
      <h2 id="home-trust-title" data-figma-node="4930:3647">{{ copy(3647) }}</h2>
      <p data-figma-node="4930:3649">{{ copy(3649) }}</p>
    </header>
    <div class="home-trust__grid" data-figma-node="4930:3650">
      <component
        :is="card.to ? RouterLink : 'article'"
        v-for="card in cards"
        :key="card.id"
        class="home-trust__card"
        :class="{ 'home-trust__card--resource': card.to }"
        :to="card.to"
        :data-home-outline="card.to ? true : undefined"
        :data-figma-node="sourceId(card.id)"
      >
        <h3 :data-figma-node="sourceId(card.title)">{{ copy(card.title) }}</h3>
        <p :data-figma-node="sourceId(card.description)">{{ copy(card.description) }}</p>
        <template v-if="card.id === 3651">
          <button
            type="button"
            class="home-trust__certificate"
            data-figma-node="5175:7"
            aria-controls="home-trust-certificate"
            :aria-expanded="certificateOpen"
            @click="toggleCertificate"
          >
            <span data-figma-node="5175:9">{{ copy(3663) }}</span>
            <img src="/images/figma/home-2026-12-07/node-5175-10.svg" data-figma-node="5175:10"
              alt="" width="16" height="16" />
          </button>
          <AccordionPanel id="home-trust-certificate" :open="certificateOpen">
            <div class="home-trust__sheets" data-figma-node="5176:29">
              <div v-for="sheet in sheets" :key="sheet.page" class="home-trust__sheet">
                <img v-if="certificateLoaded"
                  :src="`/images/figma/home-2026-12-07/certificate-page-${sheet.page}.png`"
                  :data-figma-node="sheet.id" alt="" width="152" :height="sheet.height" />
                <CertificatePreview v-if="certificateLoaded" :page="sheet.page" />
              </div>
            </div>
          </AccordionPanel>
        </template>
        <p v-if="card.note" class="home-trust__note" :data-figma-node="sourceId(card.note)">{{ copy(card.note) }}</p>
        <span v-if="card.label" class="home-trust__link" :data-figma-node="sourceId(card.label)">
          {{ copy(card.label) }} <span aria-hidden="true">→</span>
        </span>
      </component>
    </div>
  </section>
</template>

<style scoped>
.home-trust { padding: 96px 24px; background: #f5f6f7; color: #13202a; }
.home-trust h2, .home-trust h3, .home-trust p { margin: 0; }
.home-trust__header { text-align: center; margin-bottom: 48px; }
.home-trust h2 { font-size: 36px; font-weight: 600; line-height: 36px; }
.home-trust__header p { margin-top: 16px; color: #6b7280; font-size: 16px; line-height: 24px; }
.home-trust__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: stretch;
  gap: 24px;
  max-width: 1216px;
  margin: 0 auto;
}
.home-trust__card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 140px;
  padding: 24px;
  border-radius: 24px;
  background: #fff;
  text-decoration: none;
  overflow-wrap: anywhere;
}
.home-trust__card h3 { font-size: 20px; font-weight: 600; line-height: 20px; }
.home-trust__card p { margin-top: 16px; color: #4b5563; font-size: 14px; line-height: 24px; }
.home-trust__card:nth-child(3), .home-trust__card:nth-child(4) { min-height: 156px; }
.home-trust__card--resource { min-height: 226px; }
.home-trust__card .home-trust__note { margin-bottom: 16px; color: #6b7280; font-size: 12px; line-height: 22px; }
.home-trust__link, .home-trust__certificate {
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 16px;
  margin-top: 16px;
  color: #2563eb;
  font-size: 14px;
  font-weight: 500;
  line-height: 16px;
}
.home-trust__card:not(.home-trust__card--resource) p:nth-child(2) { margin-bottom: auto; }
.home-trust__card--resource .home-trust__link { margin-top: auto; }
.home-trust__card:has([aria-expanded="true"]) + .home-trust__card { align-self: start; }
.home-trust__certificate { justify-content: space-between; text-align: left; cursor: pointer; }
.home-trust__certificate img { flex: none; }
.home-trust__certificate[aria-expanded='false'] img { rotate: 180deg; }
.home-trust__sheets {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 152px));
  align-items: start;
  gap: 16px;
  padding-top: 16px;
}
.home-trust__sheet { position: relative; min-width: 0; border-radius: 16px; aspect-ratio: 152 / 216; }
.home-trust__sheet > img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: inherit;
  border: 1px solid #e5eaef;
}
@media (max-width: 700px) {
  .home-trust { padding: 44px 20px; }
  .home-trust__header { margin-bottom: 28px; }
  .home-trust h2 { font-size: 28px; line-height: 1.25; }
  .home-trust__grid { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .home-trust__card { padding: 20px; }
  .home-trust__certificate { min-height: 24px; }
}
</style>
