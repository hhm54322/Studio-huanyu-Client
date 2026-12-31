<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useAutoplayCarousel } from '@/composables/useAutoplayCarousel'
import { useSiteCopy } from '@/i18n/siteCopy'
import source from '@/data/about-source/5112-1349.json'
import { infoText } from '@/i18n/patientInfo'
const { tx, locale } = useSiteCopy()
const nodes = new Map<string, typeof source.root>()
function collect(node: typeof source.root) {
  nodes.set(node.id, node)
  node.children.forEach(collect)
}
collect(source.root)
const text = (id: number) => nodes.get(`5112:${id}`)?.text || ''
const image = (id: number) =>
  nodes
    .get(`5112:${id}`)
    ?.css.split(';')
    .filter((rule) => /^\s*background/.test(rule))
    .join(';')
const reviews = [
  { id: 1357, quote: 1369, name: 1377, detail: 1379, image: 1374 },
  { id: 1380, quote: 1392, name: 1400, detail: 1402, image: 1397 },
  { id: 1403, quote: 1415, name: 1423, detail: 1425, image: 1420 },
]
const stage = ref<HTMLElement | null>(null)
const keyboardFocus = ref(false)
const { activeIndex, select, paused, togglePause } = useAutoplayCarousel(stage, reviews.length, {
  pauseWhen: keyboardFocus,
})
const slides = [
  ...reviews.map((review) => ({ review, original: false })),
  ...reviews.map((review) => ({ review, original: true })),
  ...reviews.map((review) => ({ review, original: false })),
]
const position = ref(reviews.length)
const visibleCount = ref(3)
const moving = ref(false)
const slideDuration = 460
let slideTimer: number | undefined
let mobile: MediaQueryList | undefined

function updateVisibleCount() {
  visibleCount.value = mobile?.matches ? 1 : 3
}
onMounted(() => {
  mobile = matchMedia('(max-width: 900px)')
  updateVisibleCount()
  mobile.addEventListener('change', updateVisibleCount)
})
onBeforeUnmount(() => {
  window.clearTimeout(slideTimer)
  mobile?.removeEventListener('change', updateVisibleCount)
})
function finishSlide() {
  window.clearTimeout(slideTimer)
  moving.value = false
  position.value = reviews.length + activeIndex.value
}
watch(activeIndex, (next, previous) => {
  const direction = (next - previous + reviews.length) % reviews.length === 1 ? 1 : -1
  const target = position.value + direction
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || target < 0 || target > slides.length - 3) {
    finishSlide()
    return
  }
  moving.value = true
  position.value = target
  window.clearTimeout(slideTimer)
  slideTimer = window.setTimeout(finishSlide, slideDuration + 60)
})
function move(direction: number) {
  select(activeIndex.value + direction)
}
function updateKeyboardFocus(event: FocusEvent) {
  const target = event.type === 'focusin' ? event.target : event.relatedTarget
  keyboardFocus.value = target instanceof HTMLElement && Boolean(stage.value?.contains(target)) && target.matches(':focus-visible')
}
</script>

<template>
  <section class="about-reviews" data-figma-node="5112:1349">
    <h2 data-figma-node="5112:1352">{{ tx(text(1352)) }}</h2>
    <p>{{ tx(text(1354)) }}</p>
    <div ref="stage" class="about-reviews__stage" @focusin="updateKeyboardFocus" @focusout="updateKeyboardFocus">
      <button
        type="button"
        class="about-reviews__previous"
        :aria-label="tx('上一条患者评价')"
        @click="move(-1)"
      >
        <img src="/images/figma/about-2026-12-03/node-5112-1427.svg" alt="" />
      </button>
      <div class="about-reviews__viewport">
        <div
          class="about-reviews__cards"
          :class="{ 'is-moving': moving }"
          :style="{ '--review-position': position, '--review-slide-duration': `${slideDuration}ms` }"
          @transitionend.self="finishSlide"
        >
          <article
            v-for="({ review, original }, index) in slides"
            :key="index"
            data-home-outline
            :data-figma-node="original ? `5112:${review.id}` : undefined"
            :aria-hidden="index < position || index >= position + visibleCount"
          >
            <header>
              <span class="about-reviews__feedback">{{ infoText(locale, 'feedback') }}</span>
              <img
                class="about-reviews__quote-icon"
                src="/images/figma/about-2026-12-03/node-5112-1365.svg"
                alt=""
              />
            </header>
            <blockquote :data-figma-node="original ? `5112:${review.quote}` : undefined">
              {{ tx(text(review.quote)) }}
            </blockquote>
            <footer>
              <div
                class="about-reviews__avatar"
                :style="image(review.image)"
                :data-figma-node="original ? `5112:${review.image}` : undefined"
              />
              <div>
                <h3>{{ text(review.name) }}</h3>
                <p>{{ tx(text(review.detail)) }}</p>
              </div>
            </footer>
          </article>
        </div>
      </div>
      <button
        type="button"
        class="about-reviews__next"
        :aria-label="tx('下一条患者评价')"
        @click="move(1)"
      >
        <img src="/images/figma/about-2026-12-03/node-5112-1430.svg" alt="" />
      </button>
      <button class="about-reviews__pause" type="button" @click="togglePause">{{ tx(paused ? '播放' : '暂停') }}</button>
    </div>
  </section>
</template>

<style scoped>
.about-reviews {
  padding: 96px max(24px, calc((100% - 1216px) / 2));
  background: #fff;
  color: #13202a;
}
.about-reviews h2 {
  margin: 0;
  font-size: 36px;
  line-height: 36px;
  font-weight: 600;
  text-align: center;
}
.about-reviews > p {
  margin: 16px 0 48px;
  font-size: 14px;
  line-height: 24px;
  color: #6b7280;
  text-align: center;
}
.about-reviews__stage {
  position: relative;
}
.about-reviews__viewport {
  overflow: hidden;
  margin: -16px -10px -32px;
  padding: 16px 10px 32px;
  touch-action: pan-y pinch-zoom;
}
.about-reviews__cards {
  --review-gap: 24px;
  --review-width: calc((100% - 2 * var(--review-gap)) / 3);
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: var(--review-width);
  gap: var(--review-gap);
  transform: translateX(calc(-1 * var(--review-position) * (var(--review-width) + var(--review-gap))));
}
.about-reviews__cards.is-moving {
  transition: transform var(--review-slide-duration) cubic-bezier(.22, 1, .36, 1);
}
.about-reviews article {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 329px;
  padding: 28px;
  background: #f5f6f7;
  border-radius: 24px;
}
.about-reviews header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.about-reviews__feedback {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  background: #edf2ff;
  color: #2563eb;
  font-size: 10px;
  line-height: 18px;
}

.about-reviews__quote-icon {
  width: 28px;
  height: 28px;
  flex: none;
}
.about-reviews blockquote {
  flex: 1;
  margin: 24px 0 0;
  font-size: 14px;
  line-height: 26px;
  font-weight: 600;
}
.about-reviews footer {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-top: 30px;
  padding-top: 25px;
  border-top: 1px solid #e5e7eb;
}
.about-reviews__avatar {
  width: 50px;
  height: 50px;
  flex: none;
  border-radius: 50%;
}
.about-reviews h3 {
  margin: 0;
  font-size: 16px;
  line-height: 20px;
  font-weight: 600;
}
.about-reviews footer p {
  margin: 8px 0 0;
  color: #9ca3af;
  font-size: 10px;
  line-height: 16px;
}
.about-reviews__previous,
.about-reviews__next {
  position: absolute;
  top: 50%;
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  transform: translateY(-50%);
  border-radius: 50%;
  background: #f5f6f7;
  cursor: pointer;
}
.about-reviews__previous {
  left: -66px;
}
.about-reviews__next {
  right: -66px;
}
.about-reviews__stage > button img {
  width: 21px;
  height: 21px;
}
.about-reviews__pause {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 6px 12px;
  border-radius: 8px;
  background: #fff;
  color: #2563eb;
  clip-path: inset(50%);
}
.about-reviews__pause:focus-visible {
  clip-path: none;
  z-index: 3;
  outline: 2px solid #2563eb;
}
@media (max-width: 1370px) {
  .about-reviews__previous,
  .about-reviews__next {
    top: auto;
    bottom: -64px;
    transform: none;
  }
  .about-reviews__previous {
    left: calc(50% - 54px);
  }
  .about-reviews__next {
    right: calc(50% - 54px);
  }
  .about-reviews {
    padding-bottom: 160px;
  }
}
@supports (grid-template-rows: subgrid) {
  @media (min-width: 901px) {
    .about-reviews__cards { grid-template-rows: auto 1fr auto; row-gap: 0; }
    .about-reviews article { display: grid; grid-row: 1 / -1; grid-template-rows: subgrid; }
    .about-reviews footer { align-items: flex-start; }
  }
}
@media (max-width: 900px) {
  .about-reviews {
    padding: 44px 20px 108px;
  }
  .about-reviews h2 {
    font-size: 28px;
    line-height: 1.2;
  }
  .about-reviews__cards {
    --review-gap: 16px;
    --review-width: 100%;
  }
  .about-reviews article {
    padding: 24px;
  }
  .about-reviews > p {
    margin-bottom: 28px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .about-reviews__cards.is-moving { transition: none; }
  .about-reviews__pause { display: none; }
}
</style>
