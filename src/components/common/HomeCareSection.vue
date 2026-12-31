<script setup lang="ts">
import { ref } from 'vue'
import AccordionPanel from './AccordionPanel.vue'
import type { HomeSourceNodeData } from './HomeSourceNode.vue'
import { useSiteCopy } from '@/i18n/siteCopy'
import details from '@/data/homeCareDetails.json'
import collapsed from '../../../docs/figma-source/home/revision-2026-11-30/4930-4477.json'

const { tx } = useSiteCopy()
const activeCard = ref<string>()
function toggle(id: string) {
  activeCard.value = activeCard.value === id ? undefined : id
}

const sourceNodes = new Map<string, HomeSourceNodeData>()
function index(node: HomeSourceNodeData) {
  if (!node.visible) return
  sourceNodes.set(node.id, node)
  node.children.forEach(index)
}
index(collapsed.root)
const source = (id: number) => sourceNodes.get(`4930:${id}`)!
const intro = source(4480)
const instruction = source(4482)
const cards = [
  { id: 4581, image: 4584, title: 4590, summary: 4591, cta: 4592 },
  { id: 4597, image: 4600, title: 4606, summary: 4607, cta: 4608 },
  { id: 4613, image: 4616, title: 4622, summary: 4623, cta: 4624 },
].map((card, index) => ({
  id: source(card.id).id,
  number: index + 1,
  image: source(card.image),
  imageStyle: source(card.image).css.split(';').filter(rule => rule.startsWith('background-')).join(';'),
  title: source(card.title),
  summary: source(card.summary),
  cta: source(card.cta),
  detail: details[index]!,
}))
</script>

<template>
  <section class="home-care" data-figma-node="4930:4477" aria-labelledby="home-care-title">
    <header class="home-care__header" data-figma-node="4930:4478">
      <h2 id="home-care-title" :data-figma-node="intro.id">{{ tx(intro.text) }}</h2>
      <p :data-figma-node="instruction.id">{{ tx(instruction.text) }}</p>
    </header>
    <div class="home-care__cards" data-figma-node="4930:4484">
      <article v-for="card in cards" :key="card.id" class="home-care__card" :class="{ 'is-open': activeCard === card.id }"
        :data-figma-node="card.id" :data-figma-expanded-node="card.detail.id" data-home-outline>
        <div class="home-care__summary">
          <div class="home-care__image" :style="card.imageStyle" :data-figma-node="card.image.id" aria-hidden="true" />
          <div class="home-care__copy">
            <h3 :id="`care-title-${card.number}`" :data-figma-node="card.title.id">
              <span class="home-care__number" aria-hidden="true">{{ card.number }}</span>{{ tx(card.title.text) }}
            </h3>
            <p :data-figma-node="card.summary.id">{{ tx(card.summary.text) }}</p>
            <button type="button" class="home-care__toggle" :data-figma-node="card.cta.id"
              :id="`care-toggle-${card.number}`" :aria-labelledby="`care-title-${card.number} care-toggle-${card.number}`"
              :aria-expanded="activeCard === card.id" :aria-controls="`care-details-${card.number}`"
              @click="toggle(card.id)">
              {{ tx('查看详情') }}
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path d="m3.33 6 4.67 4.67L12.67 6" fill="none" stroke="currentColor" stroke-width="1.5"
                  stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </div>
        </div>
        <AccordionPanel :id="`care-details-${card.number}`" :open="activeCard === card.id">
          <div class="home-care__details">
            <div class="home-care__paragraphs" :data-figma-node="card.detail.bodyId">
              <p v-for="paragraph in card.detail.paragraphs" :key="paragraph.label">
                <strong>{{ tx(paragraph.label) }}</strong>{{ tx(paragraph.text) }}
              </p>
            </div>
            <div class="home-care__notes" :data-figma-node="card.detail.groupId">
              <div v-for="note in card.detail.notes" :key="note.id" class="home-care__note" :data-figma-node="note.id">
                <h4 :data-figma-node="note.titleId">{{ tx(note.title) }}</h4>
                <p :data-figma-node="note.copyId">{{ tx(note.text) }}</p>
              </div>
            </div>
          </div>
        </AccordionPanel>
      </article>
    </div>
  </section>
</template>

<style scoped>
.home-care {
  padding: 96px 0;
  background: #fff;
  color: #13202a;
  font-family: "PingFang SC", sans-serif;
  overflow-anchor: none;
}
.home-care h2, .home-care h3, .home-care h4, .home-care p { margin: 0; }
.home-care__header, .home-care__cards { width: min(1216px, 84.444444%); margin-inline: auto; }
.home-care__header { margin-bottom: 48px; text-align: center; }
.home-care h2 { font-size: 36px; font-weight: 600; line-height: 1; }
.home-care__header p { margin-top: 16px; color: #6b7280; font-size: 16px; line-height: 24px; }
.home-care__cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: stretch; gap: 24px; }
.home-care__card {
  position: relative;
  min-width: 0;
  border-radius: 24px;
  background: #f5f6f7;
  overflow-wrap: anywhere;
}
.home-care__summary { position: relative; }
.home-care__image { aspect-ratio: 389.33334 / 244; border-radius: 24px 24px 0 0; }
.home-care__copy { padding: 28px; }
.home-care h3 { display: flex; align-items: center; gap: 8px; font-size: 20px; font-weight: 600; line-height: 1.2; }
.home-care__number {
  display: grid;
  flex: none;
  width: 24px;
  height: 24px;
  place-content: center;
  border-radius: 50%;
  background: #13202a;
  color: #fff;
  font: 700 14px/1 "SF Pro", "PingFang SC", sans-serif;
}
.home-care__copy p { margin-top: 12px; color: #4b5563; font-size: 16px; line-height: 24px; }
.home-care__toggle {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  margin-top: 24px;
  cursor: pointer;
  color: #2563eb;
  font: 600 16px/1 "PingFang SC", sans-serif;
  text-align: start;
}
.home-care__toggle::before { content: ""; position: absolute; inset: 0; border-radius: 24px 24px 0 0; }
.home-care__toggle:focus-visible { outline: 2px solid #2563eb; outline-offset: 4px; }
.home-care__toggle svg { flex: none; transition: rotate .38s cubic-bezier(.22,1,.36,1); }
.home-care__toggle[aria-expanded="true"] svg { rotate: 180deg; }
.home-care__details { display: grid; gap: 24px; padding: 0 28px 28px; cursor: auto; }
.home-care__paragraphs { display: grid; gap: 8px; color: #4b5563; font-size: 16px; line-height: 24px; }
.home-care__paragraphs strong { color: #13202a; font-weight: 600; }
.home-care__paragraphs strong:not(:lang(zh)) { margin-inline-end: .25em; }
.home-care__notes { display: grid; gap: 12px; }
.home-care__note { display: grid; gap: 12px; padding: 16px; border-radius: 16px; background: #fff; }
.home-care__card:last-child .home-care__note { padding: 24px; border-radius: 24px; }
.home-care h4 { font-size: 18px; line-height: 18px; font-weight: 600; }
[data-figma-node="5082:1165"] { line-height: 19px !important; }
.home-care__note p { color: #4b5563; font-size: 14px; line-height: 22px; }
@media (max-width: 900px) {
  .home-care { padding: 44px 0; }
  .home-care__header, .home-care__cards { width: calc(100% - 40px); }
  .home-care__header { margin-bottom: 24px; }
  .home-care h2 { font-size: clamp(28px, 7vw, 36px); }
  .home-care__cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
  .home-care__copy { padding: 18px; }
  .home-care__details { padding-inline: 18px; }
  .home-care__toggle { min-height: 44px; margin-top: 12px; }
}
@media (max-width: 700px) {
  .home-care__cards { grid-template-columns: minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .home-care__toggle svg { transition: none; }
}
.home-care__card, .home-care__summary, .home-care__copy { display: flex; flex-direction: column; }
.home-care__image { flex: none; }
.home-care__summary, .home-care__copy, .home-care__copy p { flex: 1 0 auto; }
/* The summary shares one grid track. Only the active card occupies
   the details track, so a neighbour never inherits its open height. */
@supports (grid-template-rows: subgrid) {
  .home-care__cards { row-gap: 0; }
  .home-care__card { display: grid; grid-template-rows: subgrid; grid-row: 1; }
  .home-care__card.is-open { grid-row: 1 / span 2; }
  .home-care__card:not(.is-open) > .accordion-panel-motion { position: absolute; inset-inline: 0; top: 100%; }
  @media (max-width: 900px) {
    .home-care__card:nth-child(3) { grid-row: 3; margin-top: 16px; }
    .home-care__card:nth-child(3).is-open { grid-row: 3 / span 2; }
  }
  @media (max-width: 700px) {
    .home-care__card:nth-child(n) { grid-row: auto; display: flex; margin-top: 16px; }
  }
}
@supports not (grid-template-rows: subgrid) {
  .home-care__cards:has(.is-open) { align-items: start; }
}
</style>
