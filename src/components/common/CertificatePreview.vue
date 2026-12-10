<script setup lang="ts">
import { ref } from 'vue'
import { useSiteCopy } from '@/i18n/siteCopy'

defineProps<{ triggerLabel?: string; page?: number }>()

const { tx } = useSiteCopy()
const trigger = ref<HTMLButtonElement>()
const dialog = ref<HTMLDialogElement>()
const visible = ref(false)
let scrollPosition = 0

function show() {
  if (!dialog.value || dialog.value.open) return
  scrollPosition = window.scrollY
  visible.value = true
  dialog.value.showModal()
}

function close() {
  dialog.value?.close()
}

function restore() {
  if (dialog.value?.open) return
  visible.value = false
  trigger.value?.focus({ preventScroll: true })
  window.scrollTo({ top: scrollPosition, behavior: 'instant' })
}
</script>

<template>
  <button
    ref="trigger"
    type="button"
    class="certificate-preview__trigger"
    :aria-label="tx(triggerLabel || '查看我们的证书') + (page ? ` · ${page} / 2` : '')"
    aria-haspopup="dialog"
    @click="show"
  />
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="certificate-preview"
      :aria-label="tx('查看我们的证书')"
      @click.self="close"
      @close="restore"
    >
      <div class="certificate-preview__toolbar">
        <button type="button" :aria-label="tx('关闭图片预览')" autofocus @click="close">×</button>
      </div>
      <div v-if="visible" class="certificate-preview__pages">
        <img
          v-for="number in page ? [page] : [1, 2]"
          :key="number"
          :src="page
            ? `/images/figma/home-2026-12-07/certificate-preview-${number}.webp`
            : `/documents/company-registration-certificate-${number}.webp`"
          :alt="`${tx('查看我们的证书')} · ${number} / 2`"
          :loading="page || number === 1 ? 'eager' : 'lazy'"
          width="1489"
          height="2105"
        />
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.certificate-preview__trigger {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  border: 0;
  border-radius: inherit;
  background: transparent;
  cursor: pointer;
}
.certificate-preview__trigger:focus-visible { outline: 2px solid #2563eb; outline-offset: -3px; }
:global(html:has(.certificate-preview[open])) { overflow: hidden; overflow-anchor: none; }
.certificate-preview {
  width: min(680px, calc(100% - 24px));
  max-height: min(90vh, 90dvh);
  margin: auto;
  padding: 0;
  border: 0;
  border-radius: 16px;
  background: #fff;
  color: #13202a;
}
.certificate-preview[open] { display: flex; flex-direction: column; overflow: hidden; }
.certificate-preview::backdrop { background: rgb(0 0 0 / 65%); }
.certificate-preview__toolbar { display: flex; flex: none; justify-content: flex-end; padding-inline: 8px; }
.certificate-preview__toolbar button {
  width: 44px;
  height: 44px;
  font-size: 28px;
  line-height: 1;
  cursor: pointer;
}
.certificate-preview__pages {
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 0 12px 12px;
}
.certificate-preview__pages img { display: block; width: 100%; height: auto; }
.certificate-preview__pages img + img { margin-top: 12px; }
</style>
