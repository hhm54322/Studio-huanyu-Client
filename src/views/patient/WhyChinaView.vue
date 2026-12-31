<script setup lang="ts">
import { onBeforeUnmount, h, nextTick, onMounted, ref, watch, type VNode } from 'vue'
import { patientDirectory } from '@/i18n/languages'
import { useRoute } from 'vue-router'
import { useSiteCopy } from '@/i18n/siteCopy'
import { useWhatsAppContact } from '@/composables/useWhatsAppContact'
import source from '@/data/whyChina1224.json'

interface Layer {
  id: string
  name: string
  type: string
  x: number
  y: number
  w: number
  h: number
  css: string
  text?: string
  textRuns?: { text: string; css: string }[]
  breaks?: number[]
  svg?: [string, string, boolean][]
  paints?: Record<string, string | number>[]
  children: Layer[]
}
const { sections, dialogs } = source as unknown as Record<'sections' | 'dialogs', Layer[]>
const { tx, localized, locale } = useSiteCopy()
const { whatsappHref } = useWhatsAppContact('why-china-consult')
const modal = ref<HTMLDialogElement>()
const current = ref<Layer>()
const route = useRoute()
const technology = [6585, 6601, 6617, 6633, 6649]
// Card roots only. Labels and notes inside a card move with their parent.
const cards = new Set([
  6418, 6424, 6432, 6442, 6443, 6448, 6457, 6465, 6470, 6479,
  ...technology, 6671, 6685, 6697, 6712, 6722, 6727, 6737, 6739,
  6749, 6752, 6757, 6762, 6767, 6777, 6786, 6820, 6832, 6909,
  6968, 6982, 7025, 7051, 7061, 7067, 7075, 7084, 7085, 7099,
  7106, 7113, 7121, 7130, 7135, 7140,
])
const compare = 'cost-comparison'
const num = (n: Layer) => Number(n.id.split(':')[1])
const px = (value: number) => value + 'px'
const labels = new Map([
  [6374, 'h1'],
  [7148, 'h2'],
])
const topics = new Map([
  [6386, 6411],
  [6391, 6482],
  [6396, 6665],
  [6401, 6780],
  [6406, 6823],
])
const columns = new Map([
  [6416, 2],
  [6447, 4],
  [6488, 3],
  [6670, 3],
  [6720, 2],
  [6747, 2],
  [6751, 3],
  [6910, 2],
  [7059, 2],
  [7098, 3],
  [7129, 3],
])
const tables = new Map([
  [6787, 3],
  [6833, 5],
  [6983, 4],
])
const rows = new Set([
  6378,
  6385,
  ...topics.keys(),
  6595,
  6611,
  6627,
  6643,
  6659,
  6672,
  6686,
  6698,
  6769,
  6955,
  6956,
  6959,
  6962,
  6965,
  7029,
  7036,
  7043,
  7087,
  7149,
  7150,
  7157,
  7164,
  7171,
  7172,
  7177,
  7182,
])
const wrap = new Set([6378, 6385, 6955, 7149, 7171])
const centered = new Set([7146, 7147, 7149, 7171, 7187, 6911, 6448, 6457, 6465, 6470])
const picture = new Set([6442, 6588, 6604, 6620, 6636, 6652, 6737, 6749, 7084])

async function openDetail(index: number) {
  current.value = dialogs[index]
  await nextTick()
  modal.value?.showModal()
  if (modal.value) modal.value.scrollTop = 0
}
function scrollToCosts() {
  if (route.hash === '#' + compare) document.getElementById(compare)?.scrollIntoView()
}
onMounted(scrollToCosts)
watch(() => route.hash, scrollToCosts, { flush: 'post' })

// Retain the native rich text and line breaks at the original Chinese width.
// Other widths and languages reflow the same paragraphs.
function words(n: Layer) {
  const original = [6629, 6645].includes(num(n)) ? '查看详情' : n.text || ''
  const text = tx(original)
  if (localized.value || text.length !== original.length) return [text]
  const runs = n.textRuns || [{ text, css: '' }]
  let start = 0
  return runs.map((run) => {
    const end = start + run.text.length
    const parts: (string | VNode)[] = []
    for (const i of n.breaks || []) {
      if (i <= start || i > end || text[i - 1] === '\n') continue
      parts.push(text.slice(start, i), h('br', { class: 'native-break' }))
      start = i
    }
    parts.push(text.slice(start, end))
    start = end
    return h('span', { style: run.css }, parts)
  })
}

function draw(n: Layer, parent?: Layer, index = 0): VNode {
  const id = num(n)
  const detail = technology.indexOf(id)
  const close = n.name === 'Button'
  const table = tables.get(id)
  const cell = parent && tables.has(num(parent))
  const section = n.name === 'Section'
  const grid = columns.get(id)
  const icon = n.name === 'Icon' || [6449, 6458, 6466, 6471, 7031, 7038, 7045, 7152, 7159, 7166].includes(id)
  const isRow = rows.has(id)
  const kids = n.children
  const first = kids[0]
  const group = section || n.name === 'Dialog'
  const attr: Record<string, unknown> = { 'data-figma-node': n.id, key: n.id }
  const heading = parent?.name.match(/^Heading ([1-4])$/)
  let tag = section ? 'section' : n.text ? labels.get(id) || (heading ? 'h' + heading[1] : 'span') : 'div'
  if (section) attr.id = id === 6823 ? compare : 'china-' + id
  if (id === 6379 || id === 7172 || id === 6383 || id === 7177 || topics.has(id)) {
    tag = 'a'
    attr.href = topics.has(id)
      ? '#china-' + topics.get(id)
      : id === 6383
        ? '#' + compare
        : id === 7177
          ? whatsappHref.value
          : patientDirectory('/report', locale.value)
    if (id === 7177)
      Object.assign(attr, {
        'data-contact-entry': 'why-china-consult',
        target: '_blank',
        rel: 'noopener noreferrer',
      })
  } else if (detail >= 0 || id === 7182 || close) {
    tag = 'button'
    attr.type = 'button'
    if (close) {
      attr['aria-label'] = tx('关闭')
      attr.onClick = () => modal.value?.close()
    } else {
      attr['aria-haspopup'] = 'dialog'
      attr.onClick = () =>
        detail >= 0 ? openDetail(detail) : window.dispatchEvent(new CustomEvent('open-consultation'))
    }
  }
  if (n.svg) {
    const style = n.css + ';width:' + px(n.w) + ';height:' + px(n.h) + ';left:' + px(n.x) + ';top:' + px(n.y)
    return h(
      'svg',
      { ...attr, style, 'aria-hidden': true },
      n.svg.map(([d, fill, even]) => h('path', { d, fill, 'fill-rule': even ? 'evenodd' : 'nonzero' })),
    )
  }
  if (table) attr.role = 'table'
  if (cell) attr.role = n.name === 'Header Cell' ? 'columnheader' : 'cell'
  if (n.name === 'Dialog') attr.id = 'technology-content'
  if (n.name === 'Heading 2' && parent?.name === 'Container' && id > 7336) Object.assign(attr, { id: 'technology-title', tabindex: -1, autofocus: true })
  // Reconstruct native spacing from local child bounds for translated and small screens.
  const prev = parent?.children[index - 1]
  const gap = prev ? Math.max(0, n.y - prev.y - prev.h) : 0
  const top = first && !icon ? Math.max(0, Math.min(...kids.map((c) => c.y))) : 0
  const left = first && !icon ? Math.max(0, Math.min(...kids.map((c) => c.x))) : 0
  const bottom = first ? Math.max(0, n.h - Math.max(...kids.map((c) => c.y + c.h))) : 0
  const style = [
    n.css,
    '--x:' + px(n.x),
    '--y:' + px(n.y),
    '--w:' + px(n.w),
    '--h:' + px(n.h),
    '--gap:' + px(Math.min(gap, 48)),
    '--pt:' + px(Math.min(top, 48)),
    '--pb:' + px(Math.min(bottom, 32)),
    '--pad:' + px(Math.min(left, 32)),
    '--cols:' + (grid || table || 1),
    picture.has(id) && 'aspect-ratio:' + n.w + '/' + n.h,
    section && 'height:' + px(n.h),
  ]
    .filter(Boolean)
    .join(';')
  const classes = [
    'layer',
    'n' + id,
    {
      section,
      group,
      cell,
      table: !!table,
      grid: !!grid,
      icon,
      row: isRow,
      wrap: wrap.has(id),
      center: centered.has(id),
      photo: picture.has(id),
      copy: !!n.text,
      close,
      callout: parent?.name === 'Frame 672',
      paragraph: n.name === 'Paragraph',
      action: tag === 'a' || tag === 'button',
      scroll: !!first && tables.has(num(first)),
      radar: id === 6912,
      feature: detail >= 0,
      'guide-card': cards.has(id),
    },
  ]
  const children = n.text ? words(n) : kids.map((kid, i) => draw(kid, n, i))
  const paints = (n.paints || []).map((style) => h('i', { style, 'aria-hidden': true }))
  return h(
    tag,
    { ...attr, class: classes, style },
    section ? [...paints, h('div', { class: 'inside' }, children)] : children,
  )
}
const narrow = window.matchMedia('(max-width: 1263px)')
const compact = ref(narrow.matches)
function resize() {
  compact.value = narrow.matches
}
onMounted(() => narrow.addEventListener('change', resize))
onBeforeUnmount(() => narrow.removeEventListener('change', resize))
const Content = () => sections.map((n) => draw(n))
const Detail = () => current.value && draw(current.value)
</script>

<template>
  <div class="china-guide" :class="{ translated: localized, flow: localized || compact }">
    <Content />
    <dialog
      ref="modal"
      aria-labelledby="technology-title"
      @click.self="modal?.close()"
      @close="current = undefined"
    >
      <Detail />
    </dialog>
  </div>
</template>

<style>
.china-guide {
  margin-top: -64px;
  color: #13202a;
  isolation: isolate;
  -webkit-font-smoothing: antialiased;
}
.china-guide .layer {
  position: relative;
  display: block;
  box-sizing: border-box;
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
  text-align: left;
  text-decoration: none;
  background: none;
}
.china-guide .section {
  width: 100%;
  scroll-margin-top: 64px;
  isolation: isolate;
}
.china-guide .section > i {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
}
.china-guide .inside {
  position: relative;
  max-width: 1440px;
  height: 100%;
  margin: auto;
}
.china-guide svg {
  position: absolute;
  overflow: visible;
  display: block;
  pointer-events: none;
}
.china-guide .action {
  cursor: pointer;
  scroll-margin-top: 84px;
}
.china-guide .action:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: 3px;
}
.china-guide .native-break {
  display: none;
}
.china-guide .icon {
  width: var(--w);
  height: var(--h);
  flex: none;
}
.china-guide .icon .layer,
.china-guide .radar .layer {
  position: absolute;
  left: var(--x);
  top: var(--y);
  width: var(--w);
  height: var(--h);
}
.china-guide .radar {
  width: var(--w);
  height: var(--h);
}
.china-guide dialog {
  padding: 0;
  border: 0;
  width: min(678px, 94vw);
  max-height: 88dvh;
  border-radius: 20px;
  margin: auto;
  overscroll-behavior: contain;
}
.china-guide dialog::backdrop {
  background: rgb(0 0 0/0.5);
}
html:has(.china-guide dialog[open]) {
  overflow: hidden;
}
@media (min-width: 1264px) {
  .china-guide:not(.translated) .inside .layer {
    position: absolute;
    left: var(--x);
    top: var(--y);
    width: var(--w);
    height: var(--h);
  }
  .china-guide:not(.translated) .inside {
    width: 1440px;
    margin-inline: 0;
    left: 50%;
    transform: translateX(-50%);
  }
  .china-guide:not(.translated) .section {
    overflow: clip;
  }
  .china-guide:not(.translated) .native-break {
    display: inline;
  }
  .china-guide:not(.translated) .inside .copy {
    white-space: pre !important;
    overflow: visible !important;
  }
  .china-guide:not(.translated) .inside .n7074 {
    white-space: normal !important;
  }
}
.china-guide dialog .group {
  padding: 32px;
}
.china-guide dialog .close {
  position: absolute;
  right: 15px;
  top: var(--y);
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
}
.china-guide dialog .group > .layer:first-child {
  padding-right: 36px;
}
.china-guide dialog .group > .layer:nth-child(2) {
  margin-top: 22px;
}
.china-guide dialog .native-break {
  display: none !important;
}
.china-guide dialog .group > .layer:nth-child(2) .layer {
  margin-top: var(--gap);
}
@media (min-width: 722px) {
  .china-guide:not(.translated) dialog .paragraph {
    min-height: var(--h);
  }
}
.china-guide dialog .callout {
  padding: var(--pt) 16px var(--pb) var(--pad);
}
.china-guide dialog #technology-title {
  outline: none;
}
.china-guide dialog {
  box-shadow: 0 4px 6px -4px rgb(0 0 0 / 10%), 0 10px 15px -3px rgb(0 0 0 / 10%);
}
.china-guide dialog .copy {
  overflow-wrap: anywhere;
  white-space: pre-line !important;
}
@media (max-width: 700px) {
  .china-guide dialog .group {
    padding: 20px;
  }
  .china-guide dialog .close {
    top: 10px;
    right: 6px;
  }
}
@media (hover: hover) and (pointer: fine) {
  .china-guide .action:not(.guide-card):hover {
    filter: brightness(0.94);
  }
  .china-guide .guide-card:hover:where(:not(:has(.guide-card:hover))) {
    filter: drop-shadow(0 5px 9px rgb(20 52 86 / 12%));
  }
  .china-guide .guide-card.feature:is(:hover, :focus-visible) {
    filter: drop-shadow(0 8px 14px rgb(20 52 86 / 18%));
  }
}
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .china-guide :is(.action, .guide-card) {
    transition: filter 0.18s, transform 0.18s;
  }
  .china-guide .action:not(.close):hover,
  .china-guide .guide-card:hover:where(:not(:has(.guide-card:hover))) {
    transform: translateY(-2px);
  }
  .china-guide .guide-card.feature:is(:hover, :focus-visible) {
    transform: translateY(-4px);
  }
}
/* Content-driven layout where design-width lines cannot fit. */
.china-guide.flow .section {
  height: auto !important;
  padding: clamp(44px, 7vw, 96px) clamp(16px, 4vw, 48px);
}
.china-guide.flow .inside {
  max-width: 1216px;
  width: 100%;
  margin: auto;
}
.china-guide.flow .inside .layer:not(.icon *, .radar *, .icon, .radar, .photo, .copy) {
  padding: var(--pt) min(var(--pad), 4vw) var(--pb);
}
.china-guide.flow .inside :is(.inside, .layer:not(.row, .grid, .table, .icon, .radar)) > .layer + .layer {
  margin-top: var(--gap);
}
.china-guide.flow .inside .copy:not(.radar *) {
  overflow-wrap: anywhere;
  white-space: pre-line !important;
  height: auto;
  overflow: visible !important;
}
.china-guide.flow .inside .copy:is(h1, h2) {
  font-size: clamp(24px, 4vw, 36px) !important;
  line-height: 1.4 !important;
}
.china-guide.flow .inside .copy:is(h1, h2) span {
  font: inherit !important;
}
.china-guide.flow .inside .n6374 {
  font-size: clamp(30px, 5vw, 56px) !important;
}
.china-guide.flow .inside .n6371 {
  max-width: 644px;
}
.china-guide.flow .inside .n6370 {
  padding: 0 !important;
}
.china-guide.flow .inside .n6369 {
  background: #f4f9fd;
}
.china-guide.flow .section.n6369 {
  padding-top: 120px;
}
.china-guide.flow .inside .row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.china-guide.flow .inside .wrap {
  flex-wrap: wrap;
  gap: 16px;
}
.china-guide.flow .inside .center {
  justify-content: center;
  text-align: center;
}
.china-guide.flow .inside .grid {
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  gap: 24px;
}
.china-guide.flow .inside .table {
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(160px, 1fr));
  width: 100%;
  min-width: calc(var(--cols) * 180px);
  padding: 0 !important;
}
.china-guide.flow .inside .cell {
  display: flex;
  align-items: center;
  padding: 14px 16px !important;
}
.china-guide.flow .inside .scroll {
  overflow-x: auto !important;
  padding: 1px !important;
}
.china-guide.flow .inside .photo {
  width: 100%;
  background-size: cover !important;
}
.china-guide.flow .inside :is(.n6379, .n6383, .n7172, .n7177, .n7182) {
  padding: 16px 24px !important;
  text-align: center;
}
.china-guide.flow .inside :is(.n6379, .n6383, .n7172, .n7177, .n7182) .copy {
  text-align: center !important;
  line-height: 1.4 !important;
}
/* Each translated row shares badge, title, text, optional source and
   callout tracks. The middle article has no source. Its design-time
   spacer is already covered by the fourth track. */
@media (min-width: 741px) {
  .china-guide.flow .inside :is(.n7098, .n7129) > .guide-card {
    display: grid;
    grid-template-rows: subgrid;
    grid-row: span 3;
    row-gap: 0;
  }
  .china-guide.flow .inside .n7129 > .guide-card { grid-row: span 2; }
  .china-guide.flow .inside .n7098 > .guide-card > :first-child { align-self: start; }
  .china-guide.flow .inside .n6670 > .guide-card {
    display: grid;
    grid-row: span 5;
    grid-template-rows: subgrid;
    row-gap: 0;
    padding-bottom: var(--pt) !important;
  }
  .china-guide.flow .inside .n6670 > .guide-card > :last-child {
    grid-row: 5;
  }
  .china-guide.flow .inside .n6670 > .guide-card > :first-child {
    align-self: start;
  }
  .china-guide.flow .inside .n6670 > .guide-card > :nth-child(3) {
    padding-bottom: 0;
  }
  /* Native buttons otherwise centre shorter cards vertically. */
  .china-guide.flow .inside .feature,
  .china-guide.flow .inside .feature > .layer,
  .china-guide.flow .inside .feature > .layer > :last-child,
  .china-guide.flow .inside .feature > .layer > :last-child > .layer {
    display: flex;
    flex-direction: column;
  }
  .china-guide.flow .inside .feature > .layer,
  .china-guide.flow .inside .feature > .layer > :last-child,
  .china-guide.flow .inside .feature > .layer > :last-child > .layer {
    flex: 1;
  }
  .china-guide.flow .inside .feature .row {
    margin-top: auto !important;
    padding-top: var(--gap);
  }
}
.china-guide.flow .inside .n6672,
.china-guide.flow .inside .n6686,
.china-guide.flow .inside .n6698 {
  width: fit-content;
}
.china-guide.flow .inside :is(.n6449, .n6458, .n6466, .n6471) {
  margin-inline: auto;
}
.china-guide.flow .inside .n6911 {
  overflow: auto !important;
  display: grid;
  justify-items: safe center;
  padding: 0 !important;
}
.china-guide.flow .inside .n6910 {
  grid-template-columns: 1fr 1fr;
}
.china-guide.flow .inside .n6909 {
  padding: 24px 12px !important;
}
.china-guide.flow .inside .n6912 {
  margin: auto;
  overflow: visible !important;
}
.china-guide.flow .inside .n6911 {
  container-type: inline-size;
  grid-template-columns: minmax(0, 1fr);
}
.china-guide.flow .inside .n6912 {
  zoom: clamp(0.5, calc(100cqw / 428px), 1);
}
.china-guide.translated .inside .n6912 {
  margin-bottom: 16px;
}
.china-guide.flow .inside .row > :is(.n7030, .n7037, .n7044, .n7151, .n7158, .n7165) {
  flex: none;
}
.china-guide.flow .inside .n7184 {
  transform-origin: center !important;
}
.china-guide.flow .inside .n6955 .row {
  min-height: 16px;
  padding-left: 22px !important;
}
.china-guide.flow .inside .n6955 svg {
  top: 1px !important;
}
/* The centered text offsets in the source are not extra card padding. */
.china-guide.translated .inside .n6751 > .layer {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-inline: 8px !important;
}
.china-guide.translated .inside .n6751 > .layer > .layer {
  padding-inline: 0 !important;
  text-align: center;
}
.china-guide.translated .inside .n6751 .copy {
  text-align: center !important;
  overflow-wrap: normal;
}
.china-guide.translated .inside :is(.n6736, .n6748) {
  display: grid;
}
.china-guide.translated .inside :is(.n6736, .n6748) > .photo {
  min-height: 100%;
}
.china-guide.flow .inside .n6749,
.china-guide.flow .inside .n6737 {
  align-self: center;
}
.china-guide.flow .inside .n7146,
.china-guide.flow .inside .n7147,
.china-guide.flow .inside .n7187 {
  padding-inline: 0 !important;
}
.china-guide.flow .inside .n7148,
.china-guide.flow .inside .n7188 {
  text-align: center !important;
}
.china-guide.flow .inside .n7149 {
  align-items: flex-start;
}
.china-guide.translated .radar .copy {
  font:
    500 11px/13px Arial,
    sans-serif !important;
  height: auto !important;
  width: 108px !important;
  text-align: center !important;
  translate: calc((var(--w) - 108px) / 2) 0;
}
.china-guide.translated .radar .n6927 {
  text-align: left !important;
  translate: 0;
}
.china-guide.translated .radar .n6921 {
  text-align: right !important;
  translate: calc(var(--w) - 108px) 0;
}
@media (max-width: 1060px) {
  .china-guide.flow .inside .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .china-guide.flow .inside .n6910 {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 740px) {
  .china-guide.flow .inside .grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  .china-guide.flow .inside .n6447 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .china-guide.flow .inside .wrap {
    gap: 12px;
  }
  .china-guide.flow .inside :is(.n6378, .n7171) .action {
    width: 100%;
    justify-content: center;
  }
  .china-guide.flow .section.n6369 > i:last-of-type {
    background: rgba(246, 249, 253, 0.78) !important;
  }
  .china-guide.flow .inside .n6376 {
    font-size: 16px !important;
    line-height: 1.65 !important;
  }
  .china-guide.flow .inside .n7149 {
    flex-direction: column;
  }
}
@media (min-width:741px) {
  .china-guide.flow .inside :is(.n6378, .n7171) { flex-wrap: nowrap; align-items: stretch; }
  .china-guide.flow .inside :is(.n6378, .n7171) .action {
    min-width: 0;
    justify-content: center;
    padding-inline: clamp(12px, 2vw, 24px) !important;
    text-align: center;
  }
}
</style>
