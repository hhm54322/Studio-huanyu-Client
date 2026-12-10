<script setup lang="ts">
import { computed } from 'vue'
import { useSiteCopy } from '@/i18n/siteCopy'
import AboutTeamMarquee from './AboutTeamMarquee.vue'
import hero from '@/data/about-source/5112-74.json'
const emit = defineEmits<{
  assess: []
}>()
const { tx, locale } = useSiteCopy()
const copy = hero.root.children[0]!.children[0]!
const title = computed(() => tx(copy.children[0]!.children[0]!.text))
const parts = computed(() => title.value.split('8000+'))
const description = copy.children[1]!.children[0]!.text
</script>

<template>
  <section
    class="about-hero"
    :class="{ 'is-translated': locale !== 'zh' }"
    data-figma-node="5112:74"
  >
    <div class="about-hero__container" data-figma-node="5112:75">
      <div class="about-hero__copy" data-figma-node="5112:76">
        <h1 data-figma-node="5112:78">{{ parts[0] }}<span>8000+</span>{{ parts[1] }}</h1>
        <p data-figma-node="5112:80">{{ tx(description) }}</p>
        <button type="button" data-figma-node="5112:82" @click="emit('assess')">
          {{ tx('免费远程评估')
          }}<img
            src="/images/figma/about-2026-12-03/node-5112-84.svg"
            width="20"
            height="20"
            alt=""
          />
        </button>
      </div>
      <div class="about-hero__team" data-figma-node="5112:87"><AboutTeamMarquee /></div>
    </div>
  </section>
</template>

<style scoped>
.about-hero {
  display: flex;
  align-items: center;
  min-height: 757px;
  padding: 95.5px 0 61.5px;
  background: #f5f6f7;
  color: #13202a;
}
.about-hero__container {
  display: grid;
  grid-template-columns: minmax(0, 692px) 540px;
  gap: 64px;
  width: calc(100% - 144px);
  max-width: 1296px;
  margin: 0 auto;
}
.about-hero__copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  min-height: 600px;
  min-width: 0;
}
.about-hero h1 {
  width: 658px;
  max-width: 100%;
  margin: 0;
  font-size: 56px;
  line-height: 80px;
  font-weight: 600;
  letter-spacing: 0.352px;
}
.about-hero h1 span {
  color: #2563eb;
}
.about-hero p {
  width: 640px;
  max-width: 100%;
  margin: 22px 0 30px;
  font-size: 20px;
  line-height: 29px;
  letter-spacing: -0.439px;
  color: #5b606a;
}
.about-hero button {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  min-height: 52px;
  padding: 16px 24px;
  border-radius: 14px;
  background: #dd6b20;
  color: white;
  font-size: 16px;
  font-weight: 600;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
}
.about-hero button img {
  flex: none;
}
.is-translated h1 {
  font-size: 44px;
  line-height: 1.2;
}
.about-hero__team {
  min-width: 0;
}
@media (min-width: 901px) and (max-width: 1439px) {
  .about-hero {
    min-height: calc(100vw * 757 / 1440);
    padding: calc(100vw * 95.5 / 1440) 0 calc(100vw * 61.5 / 1440);
  }
  .about-hero__container {
    width: calc(100% - 10vw);
    grid-template-columns: minmax(0, 1.28fr) minmax(0, 1fr);
    gap: 4.44vw;
  }
  .about-hero__copy {
    min-height: calc(100vw * 600 / 1440);
  }
  .about-hero h1 {
    font-size: 3.8889vw;
    line-height: 5.5556vw;
  }
  .is-translated h1 {
    font-size: 3.0556vw;
    line-height: 1.2;
  }
  .about-hero__team {
    zoom: calc(100vw / 1440px);
  }
}
@media (max-width: 900px) {
  .about-hero {
    padding: 52px 20px 44px;
    min-height: 0;
  }
  .about-hero__container {
    width: 100%;
    grid-template-columns: minmax(0, 1fr);
    gap: 32px;
  }
  .about-hero__copy {
    min-height: 0;
  }
  .about-hero h1,
  .is-translated h1 {
    font-size: clamp(28px, 6vw, 38px);
    line-height: 1.2;
  }
  .about-hero p {
    font-size: 17px;
    line-height: 1.6;
    margin: 24px 0;
  }
  .about-hero button {
    max-width: 100%;
    white-space: normal;
    text-align: left;
  }
}
</style>
