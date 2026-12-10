<script setup lang="ts">
import { ref } from 'vue'
import { useSiteCopy } from '@/i18n/siteCopy'
import hospitalSource from '@/data/about-source/5112-752.json'
import expertSource from '@/data/about-source/trust-detail.json'
import AccordionPanel from './AccordionPanel.vue'

const { tx } = useSiteCopy()
const hospitalGrid = hospitalSource.root.children[0]!.children[1]!
const expertGrid = expertSource.root.children[0]!.children[1]!
const topics = [
  {
    id: 'hospital',
    expanded: hospitalGrid.children[0]!,
    compact: expertGrid.children[1]!,
  },
  {
    id: 'expert',
    expanded: expertGrid.children[0]!,
    compact: hospitalGrid.children[1]!,
  },
].map(({ id, expanded, compact }) => ({
  id,
  title: id === 'hospital' ? '如何选择合作医院' : '如何选择专家',
  expanded,
  compact,
  cards: expanded.children.slice(1).map((card, index) => ({
    expanded: card,
    compact: compact.children[index + 1]!,
    number: String(index + 1).padStart(2, '0'),
    title: card.children[1]!.children[0]!.text,
    detail: card.children[1]!.children[1]!,
  })),
}))
const active = ref('hospital')

function hoverTopic(event: PointerEvent, topic: string) {
  if (event.pointerType === 'mouse' && matchMedia('(min-width: 901px) and (hover: hover)').matches) {
    active.value = topic
  }
}
</script>

<template>
  <section class="about-selection" data-figma-node="5112:752" aria-labelledby="about-selection-heading">
    <div class="about-selection__inner" data-figma-node="5112:753">
      <h2 id="about-selection-heading" data-figma-node="5112:755">
        {{ tx('我们如何选择合作医院/专家') }}
      </h2>
      <div
        class="about-selection__grid"
        :class="{ 'about-selection__grid--expert': active === 'expert' }"
        :data-figma-node="active === 'expert' ? expertGrid.id : hospitalGrid.id"
      >
        <section
          v-for="topic in topics"
          :key="topic.id"
          class="about-selection__column"
          :class="{ 'is-open': active === topic.id, 'is-expert-mode': active === 'expert' }"
          :data-topic="topic.id"
          :data-figma-node="(active === topic.id ? topic.expanded : topic.compact).id"
          :aria-labelledby="`about-selection-${topic.id}-title`"
          @pointerenter="hoverTopic($event, topic.id)"
        >
          <header :data-figma-node="(active === topic.id ? topic.expanded : topic.compact).children[0]!.id">
            <h3>
              <button
                :id="`about-selection-${topic.id}-title`"
                type="button"
                :aria-expanded="active === topic.id"
                :aria-controls="`about-selection-${topic.id}-cards`"
                :data-figma-node="(active === topic.id ? topic.expanded : topic.compact).children[0]!.children[0]!.id"
                @click="active = topic.id"
              >
                {{ tx(topic.title) }}
              </button>
            </h3>
            <p :data-figma-node="(active === topic.id ? topic.expanded : topic.compact).children[0]!.children[1]!.id">
              {{ tx((active === topic.id ? topic.expanded : topic.compact).children[0]!.children[1]!.text) }}
            </p>
          </header>
          <ol :id="`about-selection-${topic.id}-cards`" class="about-selection__cards">
            <li
              v-for="card in topic.cards"
              :key="card.expanded.id"
              class="about-selection__card"
              :data-figma-node="(active === topic.id ? card.expanded : card.compact).id"
            >
              <span class="about-selection__number" :data-figma-node="(active === topic.id ? card.expanded : card.compact).children[0]!.id" aria-hidden="true">
                <span :data-figma-node="(active === topic.id ? card.expanded : card.compact).children[0]!.children[0]!.id">{{ card.number }}</span>
              </span>
              <div class="about-selection__copy" :data-figma-node="(active === topic.id ? card.expanded : card.compact).children[1]!.id">
                <h4 :data-figma-node="(active === topic.id ? card.expanded : card.compact).children[1]!.children[0]!.id">
                  {{ tx(card.title) }}
                </h4>
                <AccordionPanel :open="active === topic.id">
                  <p class="about-selection__detail" :data-figma-node="card.detail.id">{{ tx(card.detail.text) }}</p>
                </AccordionPanel>
              </div>
            </li>
          </ol>
        </section>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about-selection {
  --selection-motion: .38s cubic-bezier(.22, 1, .36, 1);
  padding: 96px 24px;
  background: #fff;
}
.about-selection__inner {
  container-type: inline-size;
  max-width: 1216px;
  margin-inline: auto;
}
.about-selection h2 {
  margin: 0 0 48px;
  text-align: center;
  font-size: 36px;
  font-weight: 600;
  line-height: 1;
  text-wrap: balance;
}
.about-selection__grid {
  --column-padding: clamp(24px, 3.29cqw, 40px);
  --card-padding: clamp(16px, 1.97cqw, 24px);
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  min-height: calc(790 * 100cqw / 1216);
  gap: 24px;
  transition: grid-template-columns var(--selection-motion), min-height var(--selection-motion);
}
.about-selection__grid--expert {
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  min-height: calc(892 * 100cqw / 1216);
}
.about-selection__column {
  --accent: #2563eb;
  --tint: rgb(37 99 235 / 5%);
  --number-size: 32px;
  --number-font-size: 16px;
  --card-gap: 20px;
  position: relative;
  min-width: 0;
  padding: var(--column-padding);
  border-radius: 32px;
  background: var(--tint);
}
.about-selection__column[data-topic='expert'] {
  --accent: #dd6b20;
  --tint: rgb(221 107 32 / 5%);
}
.about-selection__column.is-open {
  --number-size: 56px;
  --number-font-size: 20px;
  --card-gap: 24px;
}
.about-selection__column:not(.is-open),
.about-selection__column button {
  cursor: pointer;
}
.about-selection__column:not(.is-open) button::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 32px;
}
.about-selection__column h3 {
  margin: 0 0 12px;
  font-size: 20px;
  font-weight: 600;
  line-height: 26px;
  transition: font-size var(--selection-motion);
}
.about-selection__column.is-expert-mode h3 { font-size: 24px; }
.about-selection__column button {
  display: block;
  text-align: left;
  font: inherit;
  overflow-wrap: anywhere;
}
.about-selection__column button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 4px;
}
.about-selection__column header p {
  margin: 0;
  color: #6b7280;
  font-size: 16px;
  line-height: 24px;
}
.about-selection__column:not(.is-open) header p {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: .7;
}
.about-selection__cards {
  display: grid;
  gap: 20px;
  list-style: none;
  margin: 20px 0 0;
  padding: 0;
}
.about-selection__card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: var(--card-gap);
  min-width: 0;
  overflow: hidden;
  padding: var(--card-padding);
  border-radius: 24px;
  background: #fff;
  transition: gap var(--selection-motion);
}
.about-selection__number {
  display: grid;
  place-items: center;
  width: var(--number-size);
  height: var(--number-size);
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  font: 600 var(--number-font-size)/1 Roboto, sans-serif;
  transition: width var(--selection-motion), height var(--selection-motion), font-size var(--selection-motion);
}
.about-selection__copy h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 26px;
  overflow-wrap: anywhere;
}
.about-selection__detail {
  width: calc((100cqw - 24px) * 2 / 3 - 2 * var(--column-padding) - 2 * var(--card-padding) - 80px);
  margin: 0;
  padding-top: 8px;
  color: #4b5563;
  font-size: 14px;
  line-height: 24px;
  overflow-wrap: anywhere;
}
@media (max-width: 900px) {
  .about-selection { padding: 44px 20px; }
  .about-selection h2 { margin-bottom: 28px; font-size: 28px; line-height: 1.2; }
  .about-selection__grid,
  .about-selection__grid--expert {
    --column-padding: 20px;
    --card-padding: 16px;
    grid-template-columns: minmax(0, 1fr);
    min-height: 0;
    align-items: start;
    gap: 16px;
  }
  .about-selection__column,
  .about-selection__column.is-open {
    --number-size: 32px;
    --number-font-size: 16px;
    --card-gap: 12px;
  }
  .about-selection__column.is-expert-mode h3 { font-size: 20px; }
  .about-selection__cards { gap: 12px; }
  .about-selection__detail { width: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .about-selection__grid,
  .about-selection__column h3,
  .about-selection__card,
  .about-selection__number { transition: none; }
}
</style>
