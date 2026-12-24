<script setup lang="ts">
import { ref } from 'vue'
import type { DentalPhysicianCase } from '@/data/dentalPhysicianData'
import { useSiteCopy } from '@/i18n/siteCopy'

defineProps<{ cases: DentalPhysicianCase[] }>()
const { tx } = useSiteCopy()
const preview = ref<HTMLDialogElement>()
const selected = ref<DentalPhysicianCase>()
function open(item: DentalPhysicianCase) {
  selected.value = item
  preview.value?.showModal()
}
</script>

<template>
  <div class="case-grid" data-figma-source-node="5508:1207">
    <article v-for="item in cases" :key="item.id" :data-physician-case="item.id" :data-figma-source-node="item.node">
      <button type="button" aria-haspopup="dialog" @click="open(item)">
        <img :src="item.images[0]!.src" alt="" width="264" height="158" />
        <span class="case-copy">
          <strong>{{ tx(item.title) }}</strong>
          <span v-if="item.description">{{ tx(item.description) }}</span>
        </span>
      </button>
    </article>
    <dialog @keydown.stop ref="preview" class="case-preview" :aria-label="tx('案例图片预览')" @click.self="preview?.close()" @close="selected=undefined">
      <button type="button" :aria-label="tx('关闭图片预览')" @click="preview?.close()">×</button>
      <img v-if="selected" :src="selected.images[0]!.src" :alt="tx(selected.title)" />
    </dialog>
  </div>
</template>

<style scoped>
.case-grid { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;width:100%; }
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
  .case-grid { grid-template-columns:1fr; }
  .case-grid article { min-height:0; }
  .case-copy { padding:12px 16px; }
}
</style>
