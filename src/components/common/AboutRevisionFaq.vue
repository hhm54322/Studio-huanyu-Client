<script setup lang="ts">
import { ref } from 'vue'
import AccordionPanel from './AccordionPanel.vue'
import { useSiteCopy } from '@/i18n/siteCopy'
import source from '@/data/about-source/faq-states.json'
const { tx } = useSiteCopy()
const open = ref<number | null>(null)
const items = source.root.children.map((card) => ({
  id: card.id,
  question: card.children[0]!.children[0]!.text,
  answer: card.children[1]!.children[0]!.text,
}))
</script>

<template>
  <section class="about-faq" data-figma-node="5112:1313">
    <h2 data-figma-node="5112:1316">{{ tx('你可能还想知道') }}</h2>
    <div class="about-faq__list" data-figma-node="5113:39">
      <article v-for="(item, index) in items" :key="item.id" :data-figma-node="item.id">
        <h3>
          <button
            :id="`about-faq-question-${index}`"
            type="button"
            :aria-expanded="open === index"
            :aria-controls="`about-faq-answer-${index}`"
            @click="open = open === index ? null : index"
          >
            <span>{{ tx(item.question) }}</span
            ><span aria-hidden="true">{{ open === index ? '−' : '+' }}</span>
          </button>
        </h3>
        <AccordionPanel :open="open === index"
          ><div
            :id="`about-faq-answer-${index}`"
            role="region"
            :aria-labelledby="`about-faq-question-${index}`"
            class="about-faq__answer"
          >
            {{ tx(item.answer) }}
          </div></AccordionPanel
        >
      </article>
    </div>
  </section>
</template>

<style scoped>
.about-faq {
  padding: 96px max(24px, calc((100% - 1216px) / 2));
  background: #f5f6f7;
  color: #13202a;
}
.about-faq h2 {
  margin: 0 0 48px;
  font-size: 36px;
  font-weight: 600;
  line-height: 36px;
  text-align: center;
}
.about-faq__list {
  display: grid;
  gap: 12px;
}
.about-faq article {
  background: white;
  border-radius: 14px;
  overflow: hidden;
}
.about-faq h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 26px;
}
.about-faq button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22px;
  width: 100%;
  min-height: 64px;
  padding: 17px 22px;
  text-align: left;
  cursor: pointer;
}
.about-faq button > :last-child {
  flex: none;
  color: #2563eb;
  font-size: 23px;
}
.about-faq__answer {
  padding: 16px 22px 20px;
  color: #4b5563;
  font-size: 14px;
  line-height: 26px;
}
@media (max-width: 900px) {
  .about-faq {
    padding: 44px 20px;
  }
  .about-faq h2 {
    font-size: 28px;
    line-height: 1.25;
    margin-bottom: 28px;
  }
  .about-faq button {
    padding: 16px;
    font-size: 16px;
  }
  .about-faq__answer {
    padding: 4px 16px 20px;
  }
}
</style>
