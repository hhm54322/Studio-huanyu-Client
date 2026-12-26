<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { translateSiteCopy } from '@/i18n/siteCopy'
import type { Locale } from '@/i18n/languages'
const props = defineProps<{ reportLocale: Locale; sections: readonly (readonly [string, string])[] }>()
const tx = <T,>(value: T) => translateSiteCopy(value, props.reportLocale)
defineEmits<{ select: [key: string] }>()
const active = ref(0)
const rail = ref<HTMLElement>()
let targets: HTMLElement[] = []
let observer: ResizeObserver | undefined
let frame = 0

// Match HomeProcessRail's reading line. The final chapter includes the family note.
function measure() {
  frame = 0
  const line = Math.max(120, window.innerHeight * 0.38)
  let index = 0
  targets.forEach((target, i) => {
    if (target.getBoundingClientRect().top <= line) index = i
  })
  active.value = index
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(measure)
}
onMounted(() => {
  targets = props.sections.map(([id]) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
  observer = new ResizeObserver(schedule)
  targets.forEach((target) => observer?.observe(target))
  if (rail.value?.parentElement) observer.observe(rail.value.parentElement)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  measure()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
})
</script>
<template>
  <nav ref="rail" class="report-rail" data-figma-node="5522:4664" :aria-label="tx('报告目录')">
    <a
      v-for="([id, title], index) in props.sections"
      :key="id"
      :href="'#' + id"
      :data-figma-node="'5522:' + (4666 + 3 * index)"
      :aria-current="active === index ? 'step' : undefined"
      :title="tx(title)"
      :aria-label="tx(title)"
      @click.prevent="$emit('select', id)"
    >
      <span>{{ String(index + 1).padStart(2, '0') }}</span>
    </a>
  </nav>
</template>
<style scoped>
.report-rail {
  position: fixed;
  left: max(12px, calc(50% - 708px));
  top: max(76px, calc(50% - 270px));
  max-height: calc(100dvh - 84px);
  overflow-y: auto;
  scrollbar-width: none;
  padding: 6px;
  margin: -6px;
  display: grid;
  z-index: 5;
  isolation: isolate;
}
.report-rail:before {
  content: '';
  position: absolute;
  background: #e3ebf4;
  inset: 40px 23px;
  z-index: -1;
}
a {
  display: grid;
  place-items: center;
  height: clamp(38px, calc((100dvh - 96px) / 9), 60px);
  text-decoration: none;
}
span {
  display: grid;
  place-items: center;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  border: 2px solid #e3ebf4;
  background: white;
  color: #5f7488;
  font:
    700 13px/22.1px 'SF Pro',
    sans-serif;
  letter-spacing: -0.07617px;
}
a[aria-current] span {
  background: #16324f;
  color: white;
  border-color: #16324f;
  box-shadow: 0 0 0 6px #16324f1a;
}
a:focus-visible span,
a:hover span {
  border-color: #16324f;
}
@media (prefers-reduced-motion: no-preference) {
  span {
    transition:
      background-color 0.18s,
      color 0.18s,
      box-shadow 0.18s;
  }
}
@media (max-width: 900px), (max-height: 440px) {
  .report-rail {
    position: sticky;
    top: 64px;
    left: auto;
    grid-template-columns: repeat(9, 1fr);
    background: #f8fafcf7;
    max-width: 576px;
    margin: 0 auto 16px;
    padding: 0;
    overflow: visible;
  }
  .report-rail:before {
    inset: 27px 5.55% auto;
    height: 2px;
  }
  a {
    height: 56px;
  }
  a[aria-current] span {
    box-shadow: 0 0 0 4px #16324f1a;
  }
}
@media (max-width: 700px) {
  .report-rail {
    top: 52px;
  }
}
@media (max-width: 400px) {
  span {
    width: 7.6vw;
    height: 7.6vw;
    font-size: 12px;
  }
}
@media print {
  .report-rail {
    display: none;
  }
}
</style>
