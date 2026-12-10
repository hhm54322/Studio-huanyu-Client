<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import HomeRevisionSection from './HomeRevisionSection.vue'
import HomeSourceNode from './HomeSourceNode.vue'
import { useSiteCopy } from '@/i18n/siteCopy'
import { sourceAtOrigin } from '@/utils/sourceAtOrigin'
import data from '../../../docs/figma-source/home/revision-2026-11-30/4930-5023.json'
const { tx } = useSiteCopy()
const host = ref<HTMLElement | null>(null)
const visible = ref(false)
const paused = ref(false)
const reduceMotion = ref(false)
let observer: IntersectionObserver | undefined
let motionQuery: MediaQueryList | undefined
const track = data.root.children.find(node => node.id === '4930:5029')!.children[0]!
const repeated = sourceAtOrigin(track)
const logoCards = Object.fromEntries(track.children
  .filter(node => node.css.includes('background:#ffffff') && node.height === 100)
  .map(node => [node.id, { 'data-home-outline': true }]))
const partnerAttributes = {
  ...logoCards,
  '4930:5029': { tabindex: '0', role: 'region', 'aria-label': '合作伙伴' },
}
const trackStyle = {
  '--track-width': `${track.width + 24}px`,
  '--repeat-start': `${track.x + track.width + 24}px`,
}
function onVisibility() { paused.value = document.hidden }
function onMotionChange() { reduceMotion.value = motionQuery?.matches ?? false }
onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  motionQuery.addEventListener('change', onMotionChange)
  onMotionChange()
  observer = new IntersectionObserver(([entry]) => { visible.value = !!entry?.isIntersecting })
  if (host.value) observer.observe(host.value)
  document.addEventListener('visibilitychange',onVisibility)
  onVisibility()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  motionQuery?.removeEventListener('change', onMotionChange)
  document.removeEventListener('visibilitychange',onVisibility)
})
</script>
<template>
  <div ref="host" class="revised-partners" :class="{ 'is-paused': !visible || paused }" :style="trackStyle"
    :tabindex="reduceMotion ? undefined : 0" :aria-label="reduceMotion ? undefined : tx('合作伙伴，悬停或聚焦暂停滚动')">
    <HomeRevisionSection :source="data.root" :height="788" :actions="{}" :tags="{'4930:5026':'h2'}"
      :attributes="reduceMotion ? partnerAttributes : logoCards"
      :fixed-roots="['4930:5030']">
      <template #after="{ node }">
        <div v-if="node.id === '4930:5029'" class="revised-partners__repeat" aria-hidden="true">
          <HomeSourceNode :node="repeated" :attributes="logoCards" root replica defer-images />
        </div>
      </template>
    </HomeRevisionSection>
  </div>
</template>
<style scoped>
.revised-partners { position:relative; }
.revised-partners :deep([data-figma-node="4930:5029"]) { overflow:hidden!important; }
.revised-partners :deep([data-figma-node="4930:5030"]),.revised-partners__repeat { animation:partners-loop 120s linear infinite; }
.revised-partners__repeat { position:absolute;left:var(--repeat-start);top:0; }
.revised-partners :deep([data-figma-node="4930:5161"]),
.revised-partners :deep([data-figma-node="4930:5162"]) { pointer-events:none;z-index:2; }
.revised-partners:is(:hover,:focus-within,.is-paused) :deep([data-figma-node="4930:5030"]),
.revised-partners:is(:hover,:focus-within,.is-paused) .revised-partners__repeat { animation-play-state:paused; }
@keyframes partners-loop { to { transform:translateX(calc(-1 * var(--track-width))); } }
@media (max-width:900px) {
  .revised-partners :deep([data-figma-node="4930:5029"]) { height:236px!important;margin-top:18px; }
  .revised-partners :deep([data-figma-node="4930:5030"]),.revised-partners__repeat {
    transform:scale(.5);
    transform-origin:top left;
    animation-name:partners-mobile-loop;
  }
  .revised-partners :deep([data-figma-node="4930:5030"]) { left:0!important; }
  .revised-partners__repeat { left:calc(var(--track-width) / 2); }
  .revised-partners :deep([data-figma-node="4930:5161"]),
  .revised-partners :deep([data-figma-node="4930:5162"]) { display:none; }
  @keyframes partners-mobile-loop { to { transform:scale(.5) translateX(calc(-1 * var(--track-width))); } }
}
@media (prefers-reduced-motion:reduce) {
  .revised-partners :deep([data-figma-node="4930:5029"]) { overflow:auto hidden!important;scrollbar-width:thin; }
  .revised-partners :deep([data-figma-node="4930:5029"]:focus-visible) { outline:2px solid #2563eb;outline-offset:-2px; }
  .revised-partners :deep([data-figma-node="4930:5030"]) { animation:none;left:0!important; }
  .revised-partners :deep([data-figma-node="4930:5161"]),
  .revised-partners :deep([data-figma-node="4930:5162"]),
  .revised-partners__repeat { display:none; }
}
@media (prefers-reduced-motion:reduce) and (max-width:900px) {
  .revised-partners :deep([data-figma-node="4930:5030"]) { transform:none;zoom:.5; }
}
</style>
