<script setup lang="ts">
import PatientConsent from '@/components/common/PatientConsent.vue'
const hasConsent = ref(false)
import { computed, nextTick, ref } from 'vue'
import { isAxiosError } from 'axios'
import { X } from 'lucide-vue-next'
import { portalAction, type PortalServicesResponse } from '@/services/reportSubmissions'
import { useSiteCopy } from '@/i18n/siteCopy'

const props = defineProps<{ data: PortalServicesResponse }>()
const emit = defineEmits<{ done: [next: string, text: string] }>()
const { tx } = useSiteCopy()
const actions = {
  profile: ['编辑患者资料', 'profile', '患者资料已更新。'],
  consult: ['发起咨询', 'consultations', '咨询已提交，等待顾问回复。'],
  booking: ['预约线上面诊', 'appointments', '预约已提交，等待顾问协调。'],
  assessment: ['补充专业或牙科资料', 'reports', '资料已提交，等待顾问审核。'],
  attachment: ['补充资料', '', '资料已上传。'],
  requestPlan: ['申请赴华方案', 'reports', '已提交申请，等待顾问制定方案。'],
  confirmPlan: ['确认服务方案', 'orders', '方案已确认，定金到账后订单生效。'],
  accept: ['确认面诊时间', 'appointments', '面诊时间已确认。'],
  change: ['变更预约', 'appointments', '变更申请已提交。'],
  refundRequest: ['订单售后', 'orders', '申请已提交，等待顾问处理。'],
  followup: ['回国随访', 'consultations', '随访需求已提交。'],
  simulateDeposit: ['支付服务定金', 'orders', ''],
} as const
const outcomes = {
  success: ['模拟支付成功', '模拟定金已到账，订单已生效。'],
  pending: ['模拟支付确认中', '支付结果确认中，可刷新查看最新状态。'],
  failure: ['模拟支付失败', '定金支付失败，可返回订单重新支付。'],
  cancel: ['取消并返回订单', '本次支付已取消，已保留确认的方案。'],
} as const
const profileFields = {name:'姓名', gender:'性别', nationality:'国籍', birth:'出生日期', country:'国家 / 地区', city:'城市', contact:'电话', email:'邮箱', language:'首选语言', docType:'证件类型', docNo:'证件号码', need:'就医需求', complaint:'症状及病史', insurance:'保险公司', insuranceOther:'其他保险公司'}
const assessmentFields = {diagnosis:'诊断', stage:'疾病分期', pathology:'病理结果', imaging:'影像检查', treatment:'既往治疗', allergy:'过敏史', budget:'预算', desiredCity:'就医城市', visit:'期望时间', preference:'就医偏好', notes:'补充说明'}
const bookingCountryOptions = ['中国', '美国', '英国', '澳大利亚', '加拿大', '新加坡', '马来西亚', '印度尼西亚', '泰国', '日本', '韩国', '俄罗斯', '蒙古', '其他国家/地区']
const bookingLanguageOptions = [
  ['chinese', '中文'],
  ['english', 'English'],
  ['indonesian', 'Bahasa Indonesia'],
  ['russian', 'Русский'],
  ['mongolian', 'Монгол'],
  ['japanese', '日本語'],
  ['korean', '한국어'],
  ['other', '其他'],
] as const
type Operation = keyof typeof actions
const modal = ref<HTMLDialogElement>()
const opened = ref(false)
const busy = ref(false)
const error = ref('')
const op = ref<Operation>('profile')
const id = ref('')
const kind = ref('')
const fields = ref<Record<string,string>>({})
const files = ref<File[]>([])
const agree = ref(false)
const regions = ref<string[]>([])
const today = ref('')
let requestKey = ''
const order = computed(() => props.data.orders?.find(o => o.id === id.value))
const meeting = computed(() => props.data.meetings?.find(m => m.id === id.value))
const dental = computed(() => fields.value.type === '牙科评估')
const bookingCountries = computed(() => fields.value.country && !bookingCountryOptions.includes(fields.value.country)
  ? [fields.value.country, ...bookingCountryOptions]
  : bookingCountryOptions)
const bookingLanguages = computed(() => fields.value.language && !bookingLanguageOptions.some(([value]) => value === fields.value.language)
  ? [[fields.value.language, fields.value.language], ...bookingLanguageOptions]
  : bookingLanguageOptions)
const incomplete = computed(() => {
  const p = props.data.patient
  return op.value === 'assessment' && (!p?.gender || !p.insurance || (!dental.value && (!p.email || (p.complaint?.trim().length || 0) < 6)))
})
const money = (amount: number) => (amount / 100).toLocaleString('en-US', {style:'currency',currency:'USD'})
async function open(operation: Operation, target = '', detail = '') {
  if (opened.value) return
  hasConsent.value = false
  op.value = operation
  id.value = target
  kind.value = detail
  fields.value = {}
  const patient = props.data.patient
  if (patient && operation === 'profile') {
    for (const key of Object.keys(profileFields) as (keyof typeof profileFields)[]) fields.value[key] = patient[key] || ''
    fields.value.email = props.data.email || ''
  }
  if (patient && (operation === 'consult' || operation === 'booking')) {
    fields.value = { name:patient.name, phone:patient.contact.includes('@') ? '' : patient.contact, country:patient.country }
    if (operation === 'booking') Object.assign(fields.value, {language:patient.language || '', email:props.data.email, need:patient.need})
  }
  if (operation === 'assessment') fields.value.type = '牙科评估'
  if (operation === 'change' || operation === 'refundRequest') fields.value.type = detail
  today.value = new Date(Date.now() + 8 * 3600000).toISOString().slice(0,10)
  agree.value = false
  files.value = []
  regions.value = []
  error.value = ''
  requestKey = crypto.randomUUID()
  opened.value = true
  await nextTick()
  modal.value?.showModal()
}
defineExpose({ open, opened })
function chooseFiles(event: Event) {
  files.value = Array.from((event.target as HTMLInputElement).files || [])
}
async function submit(result?: keyof typeof outcomes) {
  if (op.value !== 'simulateDeposit' && !hasConsent.value) return
  if (busy.value || incomplete.value || (op.value === 'simulateDeposit' && !result)) return
  if (files.value.length > 20 || files.value.some(file => file.size > 50 * 1024 * 1024)) {
    error.value = '每条记录最多 20 份资料，单份不超过 50 MB。'
    return
  }
  const payload: Record<string,unknown> = {...fields.value}
  if (id.value) payload.id = id.value
  if (!payload.birth) delete payload.birth
  if (op.value === 'attachment') payload.kind = kind.value
  if (op.value === 'assessment' && !dental.value) {
    if (!regions.value.length) { error.value = '请选择对比地区。'; return }
    payload.regions = regions.value
  }
  if (op.value === 'confirmPlan') Object.assign(payload, {version:order.value?.version || 1, agree:agree.value})
  if (result) payload.result = result
  busy.value = true
  error.value = ''
  try {
    await portalAction(op.value, payload, files.value, requestKey)
    modal.value?.close()
    emit('done', actions[op.value][1], result ? outcomes[result][1] : actions[op.value][2])
  } catch (err) {
    error.value = (isAxiosError(err) && err.response?.data?.error) || '提交未完成，请刷新记录后再试。'
  } finally { busy.value = false }
}
</script>
<template>
  <dialog ref="modal" aria-labelledby="service-title" @cancel="busy && $event.preventDefault()" @close="opened=false">
    <form v-if="opened" @submit.prevent="submit()">
      <div class="row"><h2 id="service-title">{{ tx(op === 'change' ? `申请${kind}预约` : op === 'refundRequest' ? kind : actions[op][0]) }}</h2>
        <button type="button" class="quiet" :aria-label="tx('关闭')" :disabled="busy" @click="modal?.close()"><X :size="20" /></button></div>
      <fieldset :disabled="busy" class="stack">
        <div class="form-grid" v-if="op === 'profile'">
          <label v-for="(label,key) in profileFields" :key="key">{{ tx(label) }}
            <textarea v-if="key === 'complaint'" v-model.trim="fields[key]" maxlength="500" />
            <input v-else v-model.trim="fields[key]" :readonly="key==='email'" :type="key==='birth' ? 'date' : 'text'" :max="key==='birth' ? today : undefined" :maxlength="key==='email' ? 254 : 120" :required="['name','gender','country','contact','need','insurance'].includes(key) || (key==='insuranceOther' && fields.insurance==='其他保险公司')" />
          </label>
        </div>
        <div v-if="op==='consult' || op==='booking'" class="form-grid">
          <label>{{ tx('姓名') }}<input required maxlength="120" v-model.trim="fields.name" /></label>
          <label>{{ tx('电话') }}<input required maxlength="120" v-model.trim="fields.phone" type="tel" /></label>
          <label v-if="op==='booking'">{{ tx('国家 / 地区') }}
            <select required v-model="fields.country">
              <option value="">{{ tx('请选择') }}</option>
              <option v-for="country in bookingCountries" :key="country" :value="country">{{ tx(country) }}</option>
            </select>
          </label>
          <label v-if="op==='booking'">{{ tx('沟通语言') }}
            <select required v-model="fields.language">
              <option value="">{{ tx('请选择') }}</option>
              <option v-for="[value, label] in bookingLanguages" :key="value" :value="value">{{ label }}</option>
            </select>
          </label>
          <label v-else>{{ tx('咨询主题') }}<input required maxlength="120" v-model.trim="fields.topic" /></label>
        </div>
        <label v-if="op==='consult'">{{ tx('咨询内容') }}<textarea required maxlength="2000" v-model.trim="fields.question" /></label>
        <template v-if="op==='booking' || (op==='change' && kind==='改期')">
          <div class="form-grid">
            <label>{{ tx('期望日期') }}<input type="date" required :min="today" v-model="fields.date" /></label>
            <label>{{ tx('期望时段（北京时间 UTC+8）') }}<input required maxlength="120" placeholder="09:00 – 12:00" v-model.trim="fields.slot" /></label>
          </div>
          <label v-if="op==='booking'">{{ tx('就医需求') }}<textarea required maxlength="2000" v-model.trim="fields.need" /></label>
        </template>
        <template v-if="op==='assessment'">
          <label>{{ tx('评估类型') }}<select v-model="fields.type"><option v-for="type in ['牙科评估','专业评估','二次意见']" :key="type" :value="type">{{ tx(type) }}</option></select></label>
          <p v-if="incomplete" class="notice">{{ tx('请先在患者资料中完善性别和保险信息。专业评估和二次意见还需要邮箱及至少 6 字的病情说明。') }}</p>
          <label v-if="dental">{{ tx('牙科项目') }}<input required maxlength="120" v-model.trim="fields.project" /></label>
          <div v-else class="actions">{{ tx('对比地区') }}<label class="inline" v-for="area in ['美国','英国','澳大利亚']" :key="area"><input type="checkbox" :value="area" v-model="regions" />{{ tx(area) }}</label></div>
          <div class="form-grid"><label v-for="(title,key) in assessmentFields" :key="key">{{ tx(title) }}<input maxlength="500" v-model.trim="fields[key]" /></label></div>
        </template>
        <label v-if="['assessment','booking','attachment'].includes(op)">{{ tx(op==='booking' ? '就医资料（选填）' : '上传资料') }}
          <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.dcm,.dicom" :required="op!=='booking'" @change="chooseFiles" />
          <small>{{ tx('支持 PDF、图片、Word 和 DICOM，每条记录最多 20 份，单份不超过 50 MB。') }}</small>
        </label>
        <p v-if="op==='requestPlan'">{{ tx('确认提交本次询价，由顾问制定赴华服务方案？') }}</p>
        <p v-if="meeting">{{ meeting.number }} · {{ meeting.date }} {{ meeting.slot }} · {{ tx('北京时间') }} UTC+8</p>
        <template v-if="order">
          <h3>{{ order.title }} · v{{ order.version || 1 }}</h3><p>{{ order.number }} · {{ order.city }} · {{ order.period }}</p>
          <dl><div><dt>{{ tx('服务总报价') }}</dt><dd>{{ money(order.total) }} USD</dd></div><div><dt>{{ tx('本次定金') }}</dt><dd class="price">{{ money(order.deposit) }} USD</dd></div><div><dt>{{ tx('尾款') }}</dt><dd>{{ money(order.total-order.deposit) }} USD</dd></div></dl>
          <template v-if="op==='confirmPlan'">
            <p>{{ order.terms }}</p><p>{{ order.refund }}</p>
            <label class="inline"><input v-model="agree" required type="checkbox" />{{ tx('已阅读并同意服务方案、费用及退款规则') }}</label>
          </template>
        </template>
        <label v-if="['change','refundRequest','followup'].includes(op)">{{ tx(op==='followup' ? '随访需求' : '申请原因') }}<textarea v-model.trim="fields.note" required maxlength="2000" /></label>
        <template v-if="op==='simulateDeposit'">
          <p class="notice">{{ tx('支付演示，仅模拟订单状态，不会实际扣款。') }}</p>
          <button type="button" v-for="(outcome,result) in outcomes" :key="result" :class="{primary:result==='success'}" @click="submit(result)">{{ tx(outcome[0]) }}</button>
        </template>
        <p v-if="error" role="alert">{{ tx(error) }}</p>
        <PatientConsent v-if="op !== 'simulateDeposit' && !incomplete" v-model="hasConsent" />
        <div class="actions" v-if="op!=='simulateDeposit'">
          <button type="button" @click="modal?.close()">{{ tx('返回') }}</button>
          <button class="primary" v-if="incomplete" type="button" @click="modal?.close(); emit('done','profile','')">{{ tx('前往患者资料') }}</button>
          <button class="primary" v-else type="submit" :disabled="!hasConsent">{{ tx(busy ? '提交中…' : op==='profile' ? '保存资料' : '确认提交') }}</button>
        </div>
      </fieldset>
    </form>
  </dialog>
</template>
