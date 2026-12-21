<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import ResearchPanel from './ResearchPanel.vue'
import { api, ApiError } from './api'
type Kind = 'sites' | 'people' | 'roles'
interface Entry {
  id: string
  revision: number
  data: Record<string, any>
  site?: string
  person?: string
}
interface Evidence {
  role_id: string
  url: string
  checked_at: string
  status: string
  current_revision: boolean
  facts: Record<string, string>
}
const emit = defineEmits<{ unauthenticated: [] }>()
const rows = ref<{ [K in Kind]: Entry[] } & { evidence: Evidence[] }>({
  sites: [],
  people: [],
  roles: [],
  evidence: [],
})
const showResearch = ref(false)
const tabs = { sites: '医院', people: '医生', roles: '任职与专长' }
const levels = ['普通', '重点', '主推']
const fields: Record<Kind, Record<string, string>> = {
  sites: {
    name: '医院全称',
    alias: '简称',
    city: '城市',
    english: '英文名',
    level: '等级',
    address: '地址',
    international: '国际患者接待',
    services: '优势科室及设备',
    description: '机构介绍',
  },
  people: { name: '医生姓名', english: '英文名' },
  roles: { department: '科室', title: '职称与职务', focus: '专业方向' },
}
const bios = {
  profile: '职业履历',
  technique: '专业技术与案例',
  publications: '代表性论文',
  honours: '荣誉奖项',
}
const kind = ref<Kind>('people'),
  busy = ref(false),
  error = ref(''),
  notice = ref(''),
  q = ref(''),
  site = ref(''),
  page = ref(1),
  edit = ref<Entry>()
const bySite = computed(
  () => new Map(rows.value.sites.map((s) => [s.id, s.data.alias])),
)
const byPerson = computed(
  () => new Map(rows.value.people.map((p) => [p.id, p.data.name])),
)
const list = computed(() => {
  const index = new Map<string, Entry[]>()
  for (const role of rows.value.roles) {
    const key = role.person!
    const items = index.get(key) ?? []
    items.push(role)
    index.set(key, items)
  }
  return rows.value[kind.value]
    .map((r) => {
      const roles =
        kind.value === 'people'
          ? (index.get(r.id) ?? [])
          : kind.value === 'roles'
            ? [r]
            : []
      const label = r.data.name || byPerson.value.get(r.person!)
      const subtitle = roles.length
        ? roles
            .map((x) =>
              [bySite.value.get(x.site!), x.data.department].join(' · '),
            )
            .join(' / ')
        : r.data.city || '未关联院区'
      return { r, label, subtitle, roles }
    })
    .filter(
      ({ r, label, subtitle, roles }) =>
        (!site.value || roles.some((x) => x.site === site.value)) &&
        [label, subtitle, r.data.alias, ...roles.map((x) => x.data.focus)]
          .join(' ')
          .toLowerCase()
          .includes(q.value.toLowerCase().trim()),
    )
})
const pages = computed(() => Math.max(1, Math.ceil(list.value.length / 16)))
const evidence = computed(() =>
  rows.value.evidence.filter((e) => e.role_id === edit.value?.id),
)
function select(k: Kind, r?: Entry, person?: string) {
  kind.value = k
  notice.value = ''
  error.value = ''
  edit.value = r
    ? JSON.parse(JSON.stringify(r))
    : {
        id: '',
        revision: 0,
        person,
        site: '',
        data: { active: true, cooperating: true, priority: 0, details: {} },
      }
}
function tab(k: Kind) {
  showResearch.value = false
  kind.value = k
  edit.value = undefined
  q.value = ''
  site.value = ''
  page.value = 1
  notice.value = ''
}
async function load(save = false) {
  busy.value = true
  error.value = ''
  try {
    if (save && edit.value) {
      const { id, data, revision, person, site } = edit.value
      await api('/partners', 'POST', {
        kind: kind.value,
        id: id || undefined,
        data,
        revision: revision || undefined,
        person,
        site: site || undefined,
      })
      edit.value = undefined
      notice.value = '已保存'
    }
    rows.value = await api('/partners')
    page.value = Math.min(page.value, pages.value)
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) emit('unauthenticated')
    else error.value = (e as Error).message
  } finally {
    busy.value = false
  }
}
function openRole(r?: Entry) {
  const person = edit.value?.id
  tab('roles')
  select('roles', r, person)
}
onMounted(() => load())
</script>

<template>
  <main class="directory">
    <header>
      <h2>合作医疗资源</h2>
      <button
        class="wb-button"
        v-if="!showResearch"
        :disabled="busy"
        @click="load()"
      >
        刷新
      </button>
    </header>
    <p>
      仅供内部维护。名单资料未经核实时不作为患者报告中的确定事实。请在「任职与专长」中关联医生和院区。
    </p>
    <nav>
      <button
        v-for="(title, k) in tabs"
        :key="k"
        class="wb-button"
        :class="{ 'wb-selected': !showResearch && kind === k }"
        :disabled="busy"
        @click="tab(k)"
      >
        {{ title }} · {{ rows[k].length }}
      </button>
      <button
        class="wb-button"
        :class="{ 'wb-selected': showResearch }"
        :disabled="busy || !rows.sites.length"
        @click="showResearch = true"
      >
        项目调研
      </button>
    </nav>
    <ResearchPanel
      v-if="showResearch"
      :sites="rows.sites"
      @unauthenticated="emit('unauthenticated')"
    />
    <template v-else>
      <div class="filters">
        <input
          v-model="q"
          placeholder="搜索医生、医院、科室或专业方向"
          @input="page = 1"
        /><select v-if="kind !== 'sites'" v-model="site" @change="page = 1">
          <option value="">全部院区</option>
          <option v-for="s in rows.sites" :key="s.id" :value="s.id">
            {{ s.data.alias }}
          </option>
        </select>
        <button class="wb-button" :disabled="busy" @click="select(kind)">
          新增{{ tabs[kind] }}
        </button>
      </div>
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-if="notice" role="status">{{ notice }}</p>
      <section class="layout">
        <div>
          <button
            v-for="{ r, label, subtitle } in list.slice(
              (page - 1) * 16,
              page * 16,
            )"
            :key="r.id"
            class="record"
            :class="{ current: edit?.id === r.id }"
            :disabled="busy"
            @click="select(kind, r)"
          >
            <strong>{{ label }}</strong><small>{{ subtitle }}</small
            ><span>{{
              !r.data.active
                ? '停用'
                : r.data.cooperating === false
                  ? '未合作'
                  : levels[r.data.priority] || '启用'
            }}</span>
          </button>
          <footer>
            <button :disabled="page <= 1" @click="page--">上一页</button>
            {{ page }} / {{ pages }} · 共 {{ list.length }} 条
            <button :disabled="page >= pages" @click="page++">下一页</button>
          </footer>
        </div>
        <form v-if="edit" @submit.prevent="load(true)">
          <header>
            <strong>{{ edit.id ? '编辑' : '新增' }}{{ tabs[kind] }}</strong
            ><button type="button" @click="edit = undefined">关闭</button>
          </header>
          <template v-if="kind === 'roles'">
            <label
              >院区<select v-model="edit.site" :disabled="!!edit.id" required>
                <option value="">请选择</option>
                <option v-for="s in rows.sites" :key="s.id" :value="s.id">
                  {{ s.data.alias }}
                </option>
              </select></label
            >
            <label
              >医生<select v-model="edit.person" :disabled="!!edit.id" required>
                <option v-for="p in rows.people" :key="p.id" :value="p.id">
                  {{ p.data.name }} ·
                  {{
                    rows.roles
                      .filter((r) => r.person === p.id)
                      .map((r) => r.data.department)
                      .join('/') || p.id.slice(-6)
                  }}
                </option>
              </select></label
            >
            <p v-if="edit.data.origin">来源记录 · {{ edit.data.origin }}</p>
            <article v-for="e in evidence" :key="e.url">
              <a :href="e.url" target="_blank" rel="noreferrer">核查来源</a> ·
              {{ e.current_revision ? e.status : '待重新核查' }} ·
              {{ e.checked_at.slice(0, 10) }}
              <p v-for="(v, k) in e.facts" :key="k">{{ v }}</p>
            </article>
          </template>
          <label v-for="(title, key) in fields[kind]" :key="key"
            >{{ title }}
            <textarea
              v-if="['description', 'services', 'focus'].includes(key)"
              v-model="edit.data[key]"
              :required="key === 'focus'"
              rows="3"
            ></textarea>
            <input
              v-else
              v-model="edit.data[key]"
              :required="
                ['name', 'alias', 'city', 'department', 'title'].includes(key)
              "
              maxlength="250"
            />
          </label>
          <template v-if="kind === 'people'">
            <details>
              <summary>履历与科研资料</summary>
              <label v-for="(title, key) in bios" :key="key"
                >{{ title
                }}<textarea
                  v-model="edit.data.details[key]"
                  rows="4"
                  maxlength="5000"
                ></textarea>
              </label>
            </details>
            <div v-if="edit.id">
              <button
                type="button"
                v-for="r in rows.roles.filter((r) => r.person === edit?.id)"
                :key="r.id"
                @click="openRole(r)"
              >
                {{ bySite.get(r.site!) }} · {{ r.data.department }}
              </button>
              <button type="button" @click="openRole()">关联新院区</button>
            </div>
          </template>
          <template v-if="kind !== 'roles'"
            ><label
              >推荐优先级<select v-model="edit.data.priority">
                <option v-for="(level, n) in levels" :key="n" :value="n">
                  {{ level }}
                </option>
              </select></label
            >
            <label
              ><input type="checkbox" v-model="edit.data.cooperating" />
              合作中</label
            ></template
          >
          <label
            ><input type="checkbox" v-model="edit.data.active" /> 启用</label
          >
          <button class="wb-button wb-selected" :disabled="busy">保存</button>
        </form>
      </section>
    </template>
  </main>
</template>
<style scoped>
.directory {
  max-width: 1220px;
  margin: 24px auto;
  padding: 20px;
  color: #173551;
  background: white;
  border-radius: 14px;
}
header,
nav,
footer,
.filters {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin: 12px 0;
}
header,
footer {
  justify-content: space-between;
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 24px;
}
.record {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 5px;
  text-align: left;
  width: 100%;
  background: white;
  padding: 12px;
  border: 0;
  border-bottom: 1px solid #e0e9f0;
  color: inherit;
}
.record small {
  grid-row: 2;
  color: #456278;
}
.record span {
  grid-column: 2;
  grid-row: 1/3;
  align-self: center;
  color: #06796b;
}
button,
summary {
  cursor: pointer;
}
.current,
.record:hover,
form {
  background: #eff8fa;
}
form {
  padding: 18px;
  border-radius: 12px;
  align-self: start;
}
label {
  display: block;
  margin: 12px 0;
}
input:not([type='checkbox']),
textarea,
select {
  display: block;
  border: 1px solid #bed0d9;
  padding: 9px;
  border-radius: 6px;
  width: 100%;
  color: #173551;
  background: white;
}
.filters input,
.filters select {
  flex: 1;
  min-width: 170px;
}
[role='alert'] {
  color: #b72b17;
}
@media (max-width: 760px) {
  .layout {
    display: flex;
    flex-direction: column;
  }
  form {
    order: -1;
    width: 100%;
  }
}
</style>
