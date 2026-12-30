<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import HomeRevisionSection from './HomeRevisionSection.vue'
import { useAutoplayCarousel } from '@/composables/useAutoplayCarousel'
import { homeRevisionActions } from '@/data/homeRevision'
import { useSiteCopy } from '@/i18n/siteCopy'
import first from '../../../docs/figma-source/home/revision-2026-11-30/4930-2935.json'
import second from '../../../docs/figma-source/home/revision-2026-12-08/5278-1092.json'
import third from '../../../docs/figma-source/home/revision-2026-12-08/5278-1126.json'
import fourth from '../../../docs/figma-source/home/revision-2026-12-08/5278-1159.json'
import fifth from '../../../docs/figma-source/home/revision-2026-12-08/5278-1189.json'

const emit = defineEmits<{ activate: [action: string, event: MouseEvent] }>()
const { tx, tf, localized, locale } = useSiteCopy()
const root = ref<HTMLElement | null>(null)
const focused = ref(false)
const { activeIndex, select } = useAutoplayCarousel(root, 5, { pauseWhen: focused })
const actions = {
  ...homeRevisionActions,
  '5278:1109': { href: '/cases' },
  '5278:1142': { href: '/report' },
}
const texts = {
  '5278:1176': '覆盖肿瘤、齿科、康养、心脑血管等专科',
  '5278:1203': '已验证签约医院',
}
const slides = [
  { source: first.root, title: '4930:2947', heading: '4930:2946' },
  { source: second.root, title: '5278:1104', heading: '5278:1103' },
  { source: third.root, title: '5278:1139', heading: '5278:1138' },
  { source: fourth.root, title: '5278:1175', heading: '5278:1174' },
  { source: fifth.root, title: '5278:1196', heading: '5278:1195' },
].map(slide => ({
  ...slide,
  image: slide.source.children[0]!.children[0]!.children[0]!.children[0]!,
  controls: slide.source.children.slice(1).map(layer => layer.id),
}))
const tags = Object.fromEntries(slides.map((slide, index) => [slide.title, index === 0 ? 'h1' : 'h2'] as const))
const enabledImages = ref(new Set([0]))
const visibleSlide = ref(0)
const warmImages = new Map<number, Promise<void>>()
function loadImage(index: number) {
  const pending = warmImages.get(index)
  if (pending) return pending
  const url = slides[index]!.image.css.match(/url\(["']?([^"')]+)["']?\)/)?.[1]
  if (!url) return Promise.resolve()
  const image = new Image()
  image.fetchPriority = 'low'
  image.src = url
  const ready = image.decode().then(() => { enabledImages.value.add(index) })
  warmImages.set(index, ready)
  ready.catch(() => warmImages.delete(index))
  return ready
}
let warmup: number | undefined

function warmNextImage() {
  window.clearTimeout(warmup)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const next = (activeIndex.value + 1) % slides.length
  if (enabledImages.value.has(next) || warmImages.has(next)) return
  warmup = window.setTimeout(() => {
    void loadImage(next)
  }, 750)
}
function blur(event: FocusEvent) {
  focused.value = root.value?.contains(event.relatedTarget as Node | null) ?? false
}
function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  select(activeIndex.value + (event.key === 'ArrowRight' ? 1 : -1))
}

const assuranceStyles = {
  '5278:1194': 'top:148px;',
  '5278:1196': 'font-size:42px;line-height:46px;',
  '5278:1197': 'top:84px;width:650px;',
  '5278:1205': 'top:72px;',
  '5278:1212': 'top:144px;',
  '5278:1219': 'top:216px;',
  ...Object.fromEntries(['5278:1199','5278:1206','5278:1213','5278:1220'].map(id => [id, 'width:610px;'])),
  ...Object.fromEntries(['5278:1204','5278:1211','5278:1218','5278:1225'].map(id => [id, 'font-size:16px;line-height:20px;'])),
}
const slideStyles = computed(() => slides.map((slide, index) => {
  const styles: Record<string, string> = {}
  if (!enabledImages.value.has(index)) styles[slide.image.id] = 'background-image:none;'
  if (localized.value) {
    const titleWidth = index === 0 && locale.value === 'en' ? 662 : 670
    styles[slide.heading] = `max-width:${titleWidth}px;`
    if (index === 1) styles['5278:1106'] = 'max-width:650px;'
    if (index === 4) Object.assign(styles, assuranceStyles)
    styles[slide.title] = `${styles[slide.title] ?? ''}max-width:${titleWidth}px;`
  }
  return styles
}))

onMounted(warmNextImage)
onBeforeUnmount(() => window.clearTimeout(warmup))
watch(activeIndex, index => {
  const reveal = () => { if (index === activeIndex.value) visibleSlide.value = index }
  if (enabledImages.value.has(index)) reveal()
  else void loadImage(index).then(reveal, () => {})
  warmNextImage()
})
</script>

<template>
  <section ref="root" class="home-revision-hero" :data-hero-state="visibleSlide + 1"
    :aria-roledescription="tx('轮播')" :aria-label="tx('首页轮播')"
    @focusin="focused = true" @focusout="blur" @keydown="onKeydown">
    <div v-for="(slide, index) in slides" :key="slide.source.id" class="hero-slide"
      :class="{ 'is-current': index === visibleSlide }" :inert="index !== visibleSlide" :aria-hidden="index !== visibleSlide || undefined">
      <HomeRevisionSection :source="slide.source" :height="754" hero :actions="actions" :tags="tags"
        :styles="slideStyles[index]" :texts="texts" :hidden="slide.controls"
        @activate="(action, event) => emit('activate', action, event)" />
    </div>
    <button class="hero-arrow hero-arrow--previous" type="button" :aria-label="tx('上一张')" @click="select(activeIndex - 1)">
      <img src="/images/figma/home-2026-12-08/node-5278-1116.svg" width="6" height="12" alt="" />
    </button>
    <button class="hero-arrow hero-arrow--next" type="button" :aria-label="tx('下一张')" @click="select(activeIndex + 1)">
      <img src="/images/figma/home-2026-12-08/node-5278-1119.svg" width="6" height="12" alt="" />
    </button>
    <div class="hero-dots">
      <button v-for="(slide, index) in slides" :key="slide.source.id" type="button"
        :aria-label="tf('第 {index} 张', { index: index + 1 })" :aria-current="index === visibleSlide ? 'true' : undefined"
        @click="select(index)" />
    </div>
  </section>
</template>

<style scoped>
.home-revision-hero {
  position:relative;
  display:grid;
  grid-template-columns:minmax(0,1fr);
  isolation:isolate;
  overflow:clip;
  container-type:inline-size;
  touch-action:pan-y pinch-zoom;
  background:#ebf3f8;
}
.hero-slide {
  grid-area:1 / 1;
  display:grid;
  grid-template-columns:minmax(0,1fr);
  min-width:0;
  opacity:0;
  visibility:hidden;
  transition:opacity .45s ease,visibility 0s linear .45s;
}
.hero-slide.is-current {
  z-index:1;
  opacity:1;
  visibility:visible;
  transition:opacity .45s ease;
}
.hero-arrow,.hero-dots { position:absolute; z-index:2; }
.hero-arrow {
  display:grid;
  place-items:center;
  top:50%;
  width:min(48px,3.333333cqw);
  aspect-ratio:1;
  padding:0;
  border:0;
  border-radius:50%;
  background:#fff;
  cursor:pointer;
  transform:translateY(-50%);
}
.hero-arrow img { width:12.5%; height:auto; overflow:visible; }
.hero-arrow--previous { left:min(24px,1.666667cqw); }
.hero-arrow--next { right:min(24px,1.666667cqw); }
.hero-arrow--next img { transform:scaleX(-1); }
.hero-dots {
  display:flex;
  justify-content:center;
  align-items:center;
  gap:8px;
  bottom:min(24px,1.666667cqw);
  left:50%;
  transform:translateX(-50%);
}
.hero-dots button {
  position:relative;
  width:10px;
  height:10px;
  padding:0;
  border:0;
  border-radius:999px;
  background:rgba(0,0,0,.1);
  cursor:pointer;
  transition:width .24s ease,background-color .24s ease;
}
.hero-dots button::before { content:""; position:absolute; inset:-12px -4px; }
.hero-dots button[aria-current="true"] { width:32px; background:#dd6b20; }
.hero-arrow:focus-visible,.hero-dots button:focus-visible { outline:2px solid #2563eb; outline-offset:3px; }
@media (max-width:900px) {
  .hero-arrow { top:auto; bottom:10px; width:44px; transform:none; }
  .hero-arrow--previous { left:22px; }
  .hero-arrow--next { right:22px; }
  .hero-dots { bottom:27px; }
}
@media (min-width:901px) {
  .home-revision-hero:lang(zh) :deep([data-figma-node^="5278:"] .home-source-node--text) { white-space:pre!important; }
  .home-revision-hero:not(:lang(zh)) :deep(:is([data-figma-node="4930:2951"],[data-figma-node="4930:2958"])) {
    display:flex; align-items:center; justify-content:space-between; gap:8px;
    height:48px!important; top:0!important; padding-inline:24px;
  }
  .home-revision-hero:not(:lang(zh)) :deep(:is([data-figma-node="4930:2951"],[data-figma-node="4930:2958"]) > *) {
    position:relative!important; inset:auto!important; flex-shrink:0;
  }
  .home-revision-hero:not(:lang(zh)) :deep(:is([data-figma-node="4930:2954"],[data-figma-node="4930:2959"])) {
    width:auto!important; max-width:100%; height:auto!important; white-space:nowrap!important;
  }
}
@media (prefers-reduced-motion:reduce) {
  .hero-slide,.hero-slide.is-current,.hero-dots button { transition:none; }
}
</style>
