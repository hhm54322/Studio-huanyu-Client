<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { api, ApiError } from './api'
const props = defineProps<{
  sites: { id: string; data: Record<string, any> }[]
}>()
const emit = defineEmits<{ unauthenticated: [] }>()
const labels = {
  joint: '关节置换',
  spine: '脊柱微创及融合',
  cart: 'CAR-T',
  particle: '质子重离子',
}
const project = ref<keyof typeof labels>('joint'),
  site = ref(props.sites[0]?.id || ''),
  index = ref(0)
interface Note {
  status: string
  source: string
  checked: string
  expires: string
  note: string
}
interface Result {
  research: Record<string, [string, string[]][]>
  references: { key: string; url: string; summary: string; checkedAt: string }[]
  records: {
    site: string
    project: string
    field: string
    revision: number
    status: string
    data: Note
  }[]
}
const state = ref<Result>(),
  busy = ref(false),
  error = ref(''),
  message = ref('')
const fields = computed(() => state.value?.research[project.value] || [])
const field = computed(() => fields.value[index.value]?.[0])
const anchors = computed(
  () =>
    state.value?.references.filter((r) =>
      fields.value[index.value]?.[1].includes(r.key),
    ) || [],
)
function current(key: string) {
  return state.value?.records.find(
    (r) =>
      r.project === project.value && r.site === site.value && r.field === key,
  )
}
const draft = ref<Note>(),
  version = ref(0)
function read() {
  const existing = current(field.value)
  version.value = existing?.revision || 0
  draft.value = existing
    ? { ...existing.data }
    : {
        status: '暂无可靠数据',
        source: '',
        note: '',
        checked: new Date(Date.now() + 28800000).toISOString().slice(0, 10),
        expires: '',
      }
  message.value = ''
}
watch(project, () => (index.value = 0))
watch([site, index, project], read)
async function load(save = false) {
  error.value = ''
  message.value = ''
  busy.value = true
  try {
    if (save)
      await api('/partners/research', 'POST', {
        site: site.value,
        project: project.value,
        field: field.value,
        revision: version.value,
        data: draft.value,
      })
    state.value = await api<Result>('/partners/research')
    read()
    if (save) message.value = '调研记录已保存'
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) emit('unauthenticated')
    else error.value = (e as Error).message
  } finally {
    busy.value = false
  }
}
onMounted(() => load())
</script>
<template>
  <section class="research">
    <header>
      <strong>项目调研</strong>
      <select v-model="project" aria-label="项目" :disabled="busy">
        <option v-for="(title, key) in labels" :key="key" :value="key">
          {{ title }}
        </option>
      </select>
      <select v-model="site" aria-label="医院" :disabled="busy">
        <option v-for="s in sites" :key="s.id" :value="s.id">
          {{ s.data.alias }}
        </option>
      </select>
      <button type="button" :disabled="busy" @click="load()">重新载入</button>
    </header>
    <p role="alert" v-if="error">{{ error }}</p>
    <div v-if="draft" class="content">
      <nav>
        <button
          v-for="([key], i) in fields"
          :key="key"
          :disabled="busy"
          :aria-current="i === index"
          @click="index = i"
        >
          {{ key }} <small>{{ current(key)?.status || '待补充' }}</small>
        </button>
      </nav>
      <form @submit.prevent="load(true)">
        <h3>{{ field }}</h3>
        <p>本院资料仅限内部核查，公开参考资料不能代替医院报价或接诊确认。</p>
        <label
          >核查状态<select v-model="draft.status">
            <option
              v-for="v in ['已核实', '估算数据', '存在冲突', '暂无可靠数据']"
              :key="v"
            >
              {{ v }}
            </option>
          </select></label
        >
        <label
          >资料出处或文件编号<input
            v-model.trim="draft.source"
            maxlength="500"
            required
        /></label>
        <label
          >核查日期<input type="date" required v-model="draft.checked"
        /></label>
        <label
          >有效期至<input
            type="date"
            required
            v-model="draft.expires"
            :min="draft.checked"
        /></label>
        <label
          >记录内容与适用条件<textarea
            rows="4"
            maxlength="3000"
            v-model.trim="draft.note"
            required
          ></textarea>
        </label>
        <button class="wb-button wb-selected" :disabled="busy || !site">
          保存调研记录
        </button>
        <span role="status">{{ message }}</span>
        <h4>项目公开参考 · 不限院区</h4>
        <p v-if="!anchors.length">暂无通过时效核查的公开资料。</p>
        <p v-for="a in anchors" :key="a.key">
          <a :href="a.url" target="_blank" rel="noreferrer">{{ a.summary }}</a>
          · {{ a.checkedAt.slice(0, 10) }}
        </p>
      </form>
    </div>
  </section>
</template>
<style scoped>
.research {
  padding: 16px;
  background: #f3f8fa;
}
header,
nav button {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.content {
  display: grid;
  grid-template-columns: minmax(240px, 1fr) 2fr;
  gap: 20px;
  margin-top: 16px;
}
nav button {
  width: 100%;
  padding: 9px;
  justify-content: space-between;
  border: 0;
  background: white;
  border-bottom: 1px solid #e3ebef;
}
nav button[aria-current='true'] {
  background: #10405b;
  color: white;
}
input,
textarea,
select {
  background: white;
  color: #13374b;
  padding: 7px;
  border: 1px solid #cad8dd;
  border-radius: 5px;
}
label {
  display: block;
  margin: 10px 0;
}
label > * {
  display: block;
  width: 100%;
}
a {
  color: #086778;
}
[role='alert'] {
  color: #b72b17;
}
@media (max-width: 740px) {
  .content {
    display: block;
  }
}
</style>
