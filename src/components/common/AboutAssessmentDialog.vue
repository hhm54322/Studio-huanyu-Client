<script setup lang="ts">
import PatientConsent from '@/components/common/PatientConsent.vue'
const hasConsent = ref(false)
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useSiteCopy } from '@/i18n/siteCopy'
import { setAboutAssessmentDraft } from '@/utils/aboutAssessmentDraft'
import source from '@/data/about-source/faq-alternate.json'
const props = defineProps<{
  open: boolean
}>()
const emit = defineEmits<{
  close: []
}>()
const { tx, locale } = useSiteCopy()
const router = useRouter()
const dialog = ref<HTMLDialogElement | null>(null)
const name = ref(''),
  contact = ref(''),
  files = ref<File[]>([])
let trigger: HTMLElement | null = null
const nodes = new Map<string, typeof source.root>()
function collect(node: typeof source.root) {
  nodes.set(node.id, node)
  node.children.forEach(collect)
}
collect(source.root)
const text = (id: string) => nodes.get(id)?.text || ''
function close() {
  emit('close')
}
watch(
  () => props.open,
  async (open) => {
    await nextTick()
    if (open) {
      hasConsent.value = false
      trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null
      dialog.value?.showModal()
    } else {
      dialog.value?.close()
      trigger?.focus({ preventScroll: true })
    }
  },
)
function choose(event: Event) {
  const input = event.target as HTMLInputElement
  files.value = Array.from(input.files || [])
}
async function submit() {
  if (!hasConsent.value) return
  if (!name.value.trim() || !contact.value.trim()) return
  setAboutAssessmentDraft({
    name: name.value.trim(),
    contact: contact.value.trim(),
    files: [...files.value],
  })
  await router.push({ path: '/professional-report', query: { lang: locale.value } })
  close()
}
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="about-assessment"
      aria-labelledby="about-assessment-title"
      @cancel.prevent="close"
      @click="
        (event) => {
          if (event.target === dialog) close()
        }
      "
    >
      <section data-figma-node="5113:135">
        <button
          class="about-assessment__close"
          type="button"
          :aria-label="tx('关闭')"
          data-figma-node="5113:165"
          @click="close"
        >
          <img src="/images/figma/about-2026-12-03/node-5113-166.svg" alt="" />
        </button>
        <h2 id="about-assessment-title" data-figma-node="5113:138">{{ tx(text('5113:138')) }}</h2>
        <p data-figma-node="5113:140">{{ tx(text('5113:140')) }}</p>
        <form data-figma-node="5113:141" @submit.prevent="submit">
          <label data-figma-node="5113:142"
            >{{ tx(text('5113:143'))
            }}<input
              v-model="name"
              required
              maxlength="120"
              autocomplete="name"
              :placeholder="tx(text('5113:145'))"
              data-figma-node="5113:144"
          /></label>
          <label data-figma-node="5113:146"
            >{{ tx(text('5113:147'))
            }}<input
              v-model="contact"
              required
              maxlength="160"
              :placeholder="tx(text('5113:149'))"
              data-figma-node="5113:148"
          /></label>
          <label data-figma-node="5113:150"
            >{{ tx(text('5113:151'))
            }}<span class="about-assessment__file" data-figma-node="5113:152"
              ><img src="/images/figma/about-2026-12-03/node-5113-153.svg" alt="" />{{
                files.length ? files.map((file) => file.name).join(', ') : tx(text('5113:158'))
              }}<input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,image/*"
                :aria-label="tx(text('5113:151'))"
                @change="choose" /></span
          ></label>
          <PatientConsent v-model="hasConsent" />
          <button class="about-assessment__submit" :disabled="!hasConsent" type="submit" data-figma-node="5113:160">
            {{ tx(text('5113:161'))
            }}<img src="/images/figma/about-2026-12-03/node-5113-162.svg" alt="" />
          </button>
        </form>
      </section>
    </dialog>
  </Teleport>
</template>

<style scoped>
.about-assessment {
  width: 678px;
  max-width: calc(100vw - 32px);
  max-height: 90dvh;
  overflow: auto;
  margin: auto;
  padding: 32px;
  border: 1px solid #e5e7eb;
  border-radius: 20px;
  background: #fff;
  color: #1e3a5f;
}
.about-assessment::backdrop {
  background: rgba(0, 0, 0, 0.5);
}
.about-assessment section {
  position: relative;
}
.about-assessment__close {
  position: absolute;
  right: -17px;
  top: -15px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 8px;
  cursor: pointer;
}
.about-assessment__close img {
  width: 16px;
  height: 16px;
}
.about-assessment h2 {
  padding-right: 36px;
  margin: 0;
  font-size: 24px;
  line-height: 1.2;
  font-weight: 600;
}
.about-assessment h2 + p {
  margin: 8px 0 22px;
  font-size: 14px;
  line-height: 24px;
  color: #9ca3af;
}
.about-assessment form {
  display: grid;
  gap: 16px;
}
.about-assessment label {
  display: grid;
  gap: 7px;
  min-width: 0;
  font-size: 14px;
  line-height: 24.5px;
}
.about-assessment label > input {
  width: 100%;
  min-height: 52px;
  padding: 11px 13px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  background: #fff;
  font-size: 16px;
}
.about-assessment__file {
  display: flex;
  align-items: center;
  gap: 10px;
  position: relative;
  min-height: 56px;
  border: 1px dashed #cbd5e1;
  border-radius: 10px;
  padding: 12px 14px;
  color: #64748b;
  overflow-wrap: anywhere;
}
.about-assessment__file img {
  width: 20px;
  height: 20px;
  flex: none;
}
.about-assessment__file input {
  position: absolute;
  inset: 0;
  opacity: 0;
  width: 100%;
  cursor: pointer;
}
.about-assessment__submit {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  margin-top: 48px;
  min-height: 52px;
  border-radius: 14px;
  background: #dd6b20;
  color: white;
  cursor: pointer;
}
.about-assessment__submit img {
  width: 20px;
  height: 20px;
}
@media (max-width: 700px) {
  .about-assessment {
    padding: 24px;
  }
  .about-assessment__submit {
    margin-top: 24px;
  }
}
</style>
