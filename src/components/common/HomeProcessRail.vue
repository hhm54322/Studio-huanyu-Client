<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { homeJourneyStages } from '@/data/homeRevision'
import { useSiteCopy } from '@/i18n/siteCopy'

const { tx } = useSiteCopy()
const activeStage = ref(0)
const showDesktopRail = ref(false)
const rail = ref<HTMLElement>()
const stages = homeJourneyStages.map(stage => ({
  ...stage,
  target: null as HTMLElement | null,
}))
let scrollFrame = 0
let layoutObserver: ResizeObserver | undefined
let processSection: HTMLElement | null
let processCards: HTMLElement | null

function updateActiveStage() {
  scrollFrame = 0
  const readingLine = Math.max(120, window.innerHeight * 0.38)
  let next = 0
  let lastStageBottom = 0
  for (const [index, stage] of stages.entries()) {
    stage.target ??= document.getElementById(stage.anchor)
    if (!stage.target) continue
    const { top, bottom } = stage.target.getBoundingClientRect()
    if (top <= readingLine) next = index
    lastStageBottom = bottom
  }
  activeStage.value = next
  processCards ??= processSection?.querySelector<HTMLElement>('[data-figma-node="4930:2988"]') ?? null
  const cardsBottom = (processCards || processSection)?.getBoundingClientRect().bottom
  showDesktopRail.value = cardsBottom !== undefined && cardsBottom <= 0 && lastStageBottom > 0
}

function scheduleUpdate() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateActiveStage)
}

onMounted(() => {
  processSection = document.getElementById('home-process')
  layoutObserver = new ResizeObserver(scheduleUpdate)
  if (processSection) layoutObserver.observe(processSection)
  if (rail.value?.parentElement) layoutObserver.observe(rail.value.parentElement)
  scheduleUpdate()
  window.addEventListener('scroll', scheduleUpdate, { passive: true })
  window.addEventListener('resize', scheduleUpdate)
})
onBeforeUnmount(() => {
  layoutObserver?.disconnect()
  window.removeEventListener('scroll', scheduleUpdate)
  window.removeEventListener('resize', scheduleUpdate)
  cancelAnimationFrame(scrollFrame)
})
</script>

<template>
  <div ref="rail" class="home-process-rail" :class="{ 'home-process-rail--shown': showDesktopRail }">
    <nav class="home-process-rail__nav" data-figma-node="4930:3241" :aria-label="tx('当前流程阶段')">
      <a v-for="(stage, index) of stages" :key="stage.anchor" :href="`#${stage.anchor}`"
        :data-figma-node="stage.linkNode" :aria-current="index === activeStage ? 'step' : undefined"
        :aria-label="tx(stage.title)" :title="tx(stage.title)">
        <span :data-figma-node="stage.circleNode">{{ stage.no }}</span>
      </a>
    </nav>
  </div>
</template>

<style scoped>
.home-process-rail {
  --step-height:clamp(44px, calc((100dvh - 128px) / 4), 72px);
  position:fixed; z-index:2;
  top:max(64px, calc((100dvh - 4 * var(--step-height)) / 2));
  left:max(8px, calc((100% - 1440px) / 2 + 8px));
  width:44px; pointer-events:none;
}
.home-process-rail__nav {
  position:relative;
  display:grid; width:44px; isolation:isolate; pointer-events:auto;
}
.home-process-rail__nav::before {
  position:absolute; left:21px; top:calc(var(--step-height) / 2 - 2px);
  width:2px; height:calc(3 * var(--step-height) + 4px);
  background:#e3ebf4; content:""; z-index:-1;
}
.home-process-rail a {
  display:grid; place-items:center; width:44px; height:var(--step-height);
  text-decoration:none; cursor:pointer;
}
.home-process-rail a:focus-visible { outline:2px solid #2563eb; outline-offset:3px; border-radius:30px; }
.home-process-rail a span {
  display:grid; place-items:center; width:44px; height:44px; border:2px solid #e3ebf4;
  border-radius:50%; background:#fff; color:#5f7488;
  font:700 13px/1 "SF Pro", "PingFang SC", sans-serif; letter-spacing:-.07617px;
  transition:background-color .18s ease, color .18s ease, box-shadow .18s ease;
}
.home-process-rail a[aria-current="step"] span {
  border-color:#16324f; background:#16324f; color:#fff;
  box-shadow:0 0 0 6px rgb(22 50 79 / 10%);
}
@media (min-width:901px) {
  .home-process-rail:not(.home-process-rail--shown) { visibility:hidden; }
}
@media (max-width:900px) {
  .home-process-rail {
    position:sticky; inset:64px 0 auto; width:auto;
    display:flex; justify-content:center; background:rgb(245 246 247 / 96%);
  }
  .home-process-rail__nav {
    position:relative; top:auto; width:auto; grid-template-columns:repeat(4, 64px);
  }
  .home-process-rail__nav::before {
    top:27px; left:32px; width:192px; height:2px;
  }
  .home-process-rail a { width:64px; height:56px; }
  .home-process-rail a span { width:36px; height:36px; }
  .home-process-rail a[aria-current="step"] span { box-shadow:0 0 0 4px rgb(22 50 79 / 10%); }
}
@media (max-width:700px) {
  .home-process-rail { top:52px; }
}
@media (prefers-reduced-motion:reduce) {
  .home-process-rail a span { transition:none; }
}
</style>
