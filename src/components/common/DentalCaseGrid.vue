<script setup lang="ts">
import { ref } from 'vue'
import type { DentalPhysicianCase } from '@/data/dentalPhysicianData'
import { useSiteCopy } from '@/i18n/siteCopy'

defineProps<{ cases: DentalPhysicianCase[] }>()
const { tx, locale } = useSiteCopy()
const preview = ref<HTMLDialogElement>()
const selected = ref<{ src: string; title: string }>()
function caption(item: DentalPhysicianCase, index: number) {
  const title = tx(item.title)
  if (item.images.length === 1) return title
  return locale.value === 'zh' ? `${title}（${index + 1}）` : `${title} (${index + 1})`
}
function open(item: DentalPhysicianCase, index: number) {
  selected.value = { src: item.images[index]!.src, title: caption(item, index) }
  preview.value?.showModal()
}
</script>

<template>
  <div class="case-grid" data-figma-source-node="5548:4827">
    <div v-for="item in cases" :key="item.id" class="case-row" :data-case-group="item.id"
      role="group" :aria-label="tx(item.title)">
      <article v-for="(image, index) in item.images" :key="image.src"
        :data-physician-case="item.id" :data-figma-source-node="image.node ?? item.node">
        <button type="button" aria-haspopup="dialog" @click="open(item, index)">
          <img :src="image.src" alt="" width="264" height="158" />
          <span class="case-copy">
            <strong>{{ caption(item, index) }}</strong>
            <span v-if="item.description">{{ tx(item.description) }}</span>
          </span>
        </button>
      </article>
    </div>
    <dialog @keydown.stop ref="preview" class="case-preview" :aria-label="tx('案例图片预览')" @click.self="preview?.close()" @close="selected=undefined">
      <button type="button" :aria-label="tx('关闭图片预览')" @click="preview?.close()">×</button>
      <img v-if="selected" :src="selected.src" :alt="selected.title" />
    </dialog>
  </div>
</template>

<style scoped>
.case-grid { display:grid;grid-template-columns:minmax(0,1fr);gap:16px;width:100%; }
.case-row { display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% - 32px) / 3);gap:16px;overflow-x:auto;scroll-snap-type:x proximity; }
.case-row article { scroll-snap-align:start; }
.case-grid article { min-height:274px;border-radius:20px;background:#f3f4f6; }
.case-grid article button { display:flex;flex-direction:column;width:100%;height:100%;padding:0;border:0;overflow:hidden;border-radius:inherit;text-align:left;background:transparent;cursor:zoom-in; }
.case-grid button:focus-visible { outline:2px solid #2563eb;outline-offset:2px; }
.case-grid article img { display:block;width:100%;height:auto;aspect-ratio:264/158;object-fit:cover; }
.case-copy { display:flex;flex-direction:column;gap:8px;padding:16px 20px;font:400 14px/24px 'PingFang SC',sans-serif;color:#6b7280;overflow-wrap:anywhere;white-space:normal; }
.case-copy strong { font:600 16px/26px 'PingFang SC',sans-serif;color:#13202a; }
.case-preview { width:max-content;max-width:96vw;max-height:94dvh;padding:40px 12px 12px;border:0;border-radius:16px;margin:auto;background:white; }
.case-preview::backdrop { background:rgba(0,0,0,.65); }
.case-preview img { display:block;max-width:88vw;max-height:78dvh;object-fit:contain; }
.case-preview button { position:absolute;top:0;right:4px;width:40px;height:40px;cursor:pointer;font-size:28px;color:#13202a;background:transparent;border:0; }
@media(max-width:700px) {
  .case-row { grid-auto-columns:min(82%,264px);gap:12px; }
  .case-row:has(article:only-child) { grid-auto-columns:100%; }
  .case-grid article { min-height:0; }
  .case-copy { padding:12px 16px; }
}
</style>
