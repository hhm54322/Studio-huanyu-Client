<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CalendarDays, ChevronRight, ClipboardList, Download, FileText, LayoutDashboard, MessageSquare, RefreshCw, UserRound, Wallet } from 'lucide-vue-next'
import { useSiteCopy } from '@/i18n/siteCopy'
import { profileForDisplay } from '@/utils/reportContact'
import { getPortalServices, portalFile, portalLogout, type PortalServicesResponse, type ServiceDocument, type ServiceMeeting, type ServiceOrder } from '@/services/reportSubmissions'
import ServiceDialog from './ServiceDialog.vue'
import ServiceAttachments from './ServiceAttachments.vue'

const { tx, locale } = useSiteCopy()
const route = useRoute()
const router = useRouter()
const data = ref<PortalServicesResponse>()
const dialog = ref<InstanceType<typeof ServiceDialog>>()
const busy = ref(false)
const message = ref('')
const failed = ref(false)
const email = ref('')
const tabs = [
  ['overview', '服务概览', LayoutDashboard], ['reports', '我的询价', FileText],
  ['appointments', '我的预约', CalendarDays], ['plans', '服务方案', ClipboardList],
  ['orders', '服务订单', Wallet], ['consultations', '咨询记录', MessageSquare], ['profile', '患者资料', UserRound],
] as const
const selected = computed(() => tabs.find(([key]) => route.query.tab === key) || tabs[0])
const tab = computed(() => selected.value[0])
const patient = computed(() => profileForDisplay(data.value?.patient))
const reports = computed(() => (data.value?.reports || []).map(report => ({
  ...report,
  profile: profileForDisplay(report.profile),
})))
const assessments = computed(() => data.value?.tickets?.filter(t => t.type === 'assessment') || [])
const consultations = computed(() => data.value?.tickets?.filter(t => t.type !== 'assessment') || [])
const meetings = computed(() => data.value?.meetings || [])
const plans = computed(() => (data.value?.orders || []).map(order => {
  const showTasks = ['服务中', '已结案'].includes(order.status)
  const orderState = order.status === '服务中' ? '已生效' : order.status === '待定金' ? '待生效' : order.status
  const serviceState = showTasks ? data.value?.stages?.[order.stage] : order.status === '已取消' ? '已停止' : '未启动'
  const tasks = order.tasks.map(task => ({ ...task, documents: [] as ServiceDocument[] }))
  const otherDocuments: ServiceDocument[] = []
  for (const file of data.value?.documents || []) {
    if (file.parent !== order.id) continue
    const task = file.kind === 'task' && file.taskIndex != null && tasks[file.taskIndex]
    if (showTasks && task) task.documents.push(file)
    else otherDocuments.push(file)
  }
  const payments = order.payments.map(payment => ({
    ...payment,
    proofs: payment.proofs?.length ? payment.proofs : payment.file ? [payment.file] : [],
  }))
  return { ...order, orderState, serviceState, tasks, showTasks, otherDocuments, payments }
}))
const orders = computed(() => plans.value.filter(o => o.status !== '待确认'))
const stats = computed(() => [
  { tab: 'reports', title: '询价报告', count: reports.value.length + assessments.value.length, icon: FileText },
  { tab: 'appointments', title: '线上面诊', count: meetings.value.length, icon: CalendarDays },
  { tab: 'orders', title: '服务订单', count: orders.value.length, icon: Wallet },
])
const costs = ['医疗', '签证', '机票', '酒店', '陪诊地陪']
const profileFields = { name: '姓名', gender: '性别', birth: '出生日期', nationality: '国籍', country: '国家 / 地区', city: '城市', phone: '电话', email: '邮箱', language: '首选语言', docType: '证件类型', docNo: '证件号码', need: '就医需求', complaint: '症状及病史', insurance: '保险公司', insuranceOther: '其他保险公司' }
const money = (value: number) => (value / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
const date = (value: string) => new Date(value).toLocaleString(locale.value)
function go(key: string) {
  message.value = ''
  void router.push({ query: { ...route.query, tab: key } })
}
async function refresh() {
  if (busy.value) return
  busy.value = true
  try {
    data.value = await getPortalServices()
    if (data.value.email) email.value = data.value.email
    if (failed.value) message.value = ''
    failed.value = false
  } catch {
    failed.value = true
    message.value = '暂时无法读取服务记录，请稍后重试。'
  } finally { busy.value = false }
}
async function done(next: string, text: string) {
  if (next) go(next)
  message.value = text
  await refresh()
}
async function logout() {
  busy.value = true
  message.value = ''
  try {
    await portalLogout()
    data.value = undefined
    email.value = ''
    go('overview')
  } catch {
    message.value = '暂时无法读取服务记录，请稍后重试。'
  } finally { busy.value = false }
  if (!data.value) return
  await refresh()
}
function download(number: string, lines: string[]) {
  const url = URL.createObjectURL(new Blob(['\ufeff', 'Univadoc\n', number, '\n', lines.join('\n')], {type:'text/plain;charset=utf-8'}))
  const a = document.createElement('a')
  a.href = url
  a.download = `${number}.txt`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function receipt(o: ServiceOrder) {
  download(o.number, [o.title, o.status, ...o.payments.map(p => [p.date, p.type, p.simulated ? '模拟支付' : '', money(p.amount), p.ref].join(' '))])
}
function appointment(m: ServiceMeeting) {
  download(m.number, ['线上面诊', m.status, `${m.date} ${m.slot} 北京时间`, m.language, m.note || '', m.status === '会议已发布' ? m.url || '' : ''])
}
function resume() { if (!dialog.value?.opened) void refresh() }
onMounted(() => { void refresh(); window.addEventListener('focus', resume) })
onUnmounted(() => window.removeEventListener('focus', resume))
</script>

<template>
  <div class="services">
    <div class="service-wrap">
      <div class="service-heading">
        <div><RouterLink to="/">{{ tx('首页') }}</RouterLink> / {{ tx('我的服务') }}</div>
        <button class="quiet" :disabled="busy" @click="refresh"><RefreshCw :size="15" />{{ tx('刷新') }}</button>
      </div>
      <p v-if="message" class="notice" role="status">{{ tx(message) }}</p>
      <p v-if="!data && busy">{{ tx('正在加载记录…') }}</p>
      <section v-else-if="data && !data.signedIn" class="paper welcome">
        <h1>{{ tx('我的服务') }}</h1>
        <p>{{ tx('生成免费报告后，系统会自动保存你的服务记录。') }}</p>
        <RouterLink class="primary" to="/report">{{ tx('开始免费评估') }}</RouterLink>
      </section>
      <div v-else-if="data?.signedIn" class="service-layout">
        <aside class="paper account">
          <div class="identity"><span>{{ (patient?.name || data.email || '').slice(0,1) }}</span>
            <strong>{{ patient?.name || tx('我的服务') }}</strong><small>{{ data.email }}</small>
          </div>
          <nav aria-label="我的服务导航">
            <button v-for="[key, label, icon] in tabs" :key="key" :aria-current="tab === key ? 'page' : undefined" @click="go(key)"><component :is="icon" :size="17" />{{ tx(label) }}</button>
          </nav>
        </aside>
        <section class="service-content">
          <div class="row"><h1>{{ tab === 'overview' && patient ? tx('欢迎回来') + '，' + patient.name : tx(selected[1]) }}</h1>
            <RouterLink v-if="tab === 'reports'" class="primary" to="/report">{{ tx('发起新的询价') }}</RouterLink>
            <button v-if="patient && tab === 'appointments'" class="primary" @click="dialog?.open('booking')">{{ tx('预约线上面诊') }}</button>
            <button v-if="patient && tab === 'consultations'" class="primary" @click="dialog?.open('consult')">{{ tx('发起咨询') }}</button>
            <button v-if="patient && tab === 'profile'" class="primary" @click="dialog?.open('profile')">{{ tx('编辑资料') }}</button>
          </div>
          <p v-if="!patient" class="notice">{{ tx('请联系顾问关联患者档案。') }}</p>
          <template v-if="tab === 'overview'">
            <div class="stats">
              <button v-for="s in stats" :key="s.tab" class="paper" @click="go(s.tab)"><component :is="s.icon" :size="22" /><span>{{ tx(s.title) }}</span><strong>{{ s.count }}</strong><ChevronRight :size="18" /></button>
            </div>
            <article v-for="o in plans.filter(x => x.status === '待确认' || x.status === '待定金')" :key="o.id" class="paper row">
              <div><h3>{{ o.title }}</h3><p>{{ o.number }} · {{ tx(o.status) }}</p></div>
              <button @click="go(o.status === '待确认' ? 'plans' : 'orders')">{{ tx(o.status === '待确认' ? '查看方案' : '查看订单') }}</button>
            </article>
            <article v-for="m in meetings.filter(x => x.status === '待患者确认')" :key="m.id" class="paper row">
              <div><h3>{{ tx('待确认的线上面诊') }}</h3><p>{{ m.date }} · {{ m.slot }}</p></div><button @click="go('appointments')">{{ tx('查看预约') }}</button>
            </article>
          </template>
          <section v-if="tab === 'overview' || tab === 'reports'" class="paper">
            <div class="row"><h2>{{ tx(tab === 'overview' ? '最近询价' : '历史询价') }}</h2>
              <button v-if="tab === 'overview'" class="quiet" @click="go('reports')">{{ tx('查看全部') }} →</button>
              <button v-else-if="patient" @click="dialog?.open('assessment')">{{ tx('补充专业或牙科资料') }}</button>
            </div>
            <article v-for="r in reports.slice(0,tab === 'overview' ? 2 : undefined)" :key="r.submissionNo" class="record">
              <div class="row"><h3>{{ tx(r.type === 'free' ? '免费评估报告' : '专业评估报告') }}</h3><span class="status">{{ tx(r.status || '已生成') }}</span></div>
              <p>{{ r.submissionNo }} · {{ date(r.createdAt) }}</p>
              <p v-if="r.profile">{{ r.profile.name }} · {{ r.profile.nationality || r.profile.country }} · {{ r.profile.insurance || tx('未填写保险') }}</p>
              <p v-if="r.estimate" class="price">{{ r.estimate }}</p>
              <p v-if="r.reply" class="notice">{{ r.reply }}</p>
              <div class="actions">
                <RouterLink class="button" :to="{ path: r.type === 'free' ? '/report' : '/professional-report', query: { submissionNo: r.submissionNo } }">{{ tx('查看报告') }}</RouterLink>
                <button v-if="patient" class="primary" @click="dialog?.open('booking')">{{ tx('预约线上面诊') }}</button>
                <button v-if="patient && r.ticketId && !r.planStatus" @click="dialog?.open('requestPlan',r.ticketId)">{{ tx('申请赴华方案') }}</button>
                <button v-else-if="r.planStatus" @click="go('plans')">{{ tx('服务方案') }} · {{ tx(r.planStatus) }}</button>
              </div>
              <details v-if="tab === 'reports' && r.profile"><summary>{{ tx('查看提交资料') }}</summary><dl><template v-for="(label,key) in profileFields" :key="key"><div v-if="r.profile[key]"><dt>{{ tx(label) }}</dt><dd>{{ r.profile[key] }}</dd></div></template></dl></details>
              <ServiceAttachments v-if="tab === 'reports' && patient && r.ticketId" :parent="r.ticketId" :documents="data.documents" @add="dialog?.open('attachment',r.ticketId,'assessment')" />
            </article>
            <article v-for="t in assessments.slice(0,tab === 'overview' ? 2 : undefined)" :key="t.id" class="record">
              <div class="row"><h3>{{ t.assessment }} · {{ t.project || t.diagnosis || t.profile?.need }}</h3><span class="status">{{ t.status }}</span></div>
              <p>{{ t.number }} · {{ date(t.created) }} · {{ t.profile?.insurance }}</p>
              <p v-for="r in t.replies" :key="r.at" class="notice">{{ r.status }} · {{ r.reply }}</p>
              <div class="actions"><button v-if="!t.planStatus" @click="dialog?.open('requestPlan',t.id)">{{ tx('申请赴华方案') }}</button><button v-else @click="go('plans')">{{ t.planStatus }}</button></div>
              <ServiceAttachments :parent="t.id" :documents="data.documents" @add="dialog?.open('attachment',t.id,'assessment')" />
            </article>
            <p v-if="!reports.length && !assessments.length">{{ tx('暂时没有报告记录。') }}</p>
          </section>
          <template v-if="tab === 'appointments'">
            <p v-if="!meetings.length" class="paper">{{ tx('暂无线上面诊预约') }}</p>
            <article v-for="m in meetings" :key="m.id" class="paper stack">
              <div class="row"><h3>{{ tx('线上面诊') }} · {{ m.number }}</h3><span class="status">{{ tx(m.status) }}</span></div>
              <p>{{ m.date }} · {{ m.slot }} · {{ tx('北京时间') }} UTC+8 · {{ m.language }}</p><p>{{ m.need }}</p>
              <p v-if="m.note">{{ m.note }}</p><p v-if="m.request">{{ m.request.type }} · {{ m.request.date }} {{ m.request.slot }} {{ m.request.note }}</p>
              <p v-if="m.completion">{{ m.completion }}</p>
              <div v-if="m.status === '会议已发布' && m.url" class="notice"><p>{{ m.instructions }}</p><a class="button" :href="m.url" target="_blank" rel="noopener noreferrer">{{ tx('进入会议') }}</a></div>
              <div class="actions" v-if="!m.request && !['已完成','已取消'].includes(m.status)">
                <button v-if="m.status === '待患者确认'" class="primary" @click="dialog?.open('accept',m.id)">{{ tx('确认面诊时间') }}</button>
                <button v-if="['已预约','会议已发布'].includes(m.status)" @click="appointment(m)">{{ tx('下载预约凭证') }}</button>
                <button @click="dialog?.open('change',m.id,'改期')">{{ tx('申请改期') }}</button><button @click="dialog?.open('change',m.id,'取消')">{{ tx('取消预约') }}</button>
              </div>
              <details v-if="m.events.length"><summary>{{ tx('预约进展') }}</summary><p v-for="e in m.events" :key="e.at">{{ date(e.at) }} · {{ e.status }} {{ e.note }}</p></details>
              <ServiceAttachments :parent="m.id" :documents="data.documents" @add="dialog?.open('attachment',m.id,'meeting')" />
            </article>
          </template>
          <template v-if="tab === 'plans' || tab === 'orders'">
            <p v-if="tab === 'plans' && !plans.length" class="paper">{{ tx('暂无服务方案，可从我的询价申请。') }}</p>
            <p v-if="tab === 'orders' && !orders.length" class="paper">{{ tx('暂无服务订单。') }}</p>
            <article v-for="o in tab === 'plans' ? plans : orders" :key="o.id" class="paper stack">
              <div class="row"><h2>{{ o.title }}</h2><span class="status">{{ tx(o.orderState) }}</span></div>
              <p>{{ o.number }} · v{{ o.version || 1 }} · {{ o.city }} · {{ o.period }}</p>
              <div class="row"><strong class="price">{{ money(o.total) }} USD</strong><p>{{ tx('定金') }} {{ money(o.deposit) }} · {{ tx('尾款') }} {{ money(o.total - o.deposit) }}</p></div>
              <template v-if="tab === 'plans'">
                <dl><div v-for="(amount,index) in o.items" :key="index"><dt>{{ tx(costs[index]) }}</dt><dd>{{ money(amount) }}</dd></div></dl>
                <h3>{{ tx('服务范围与条款') }}</h3><p>{{ o.terms }}</p><p v-if="o.refund">{{ tx('退款规则') }} · {{ o.refund }}</p>
                <div class="actions"><button class="primary" v-if="o.status === '待确认' && !o.pending" @click="dialog?.open('confirmPlan',o.id)">{{ tx('确认服务方案') }}</button><button v-else @click="go('orders')">{{ tx('查看订单') }}</button></div>
              </template>
              <template v-else>
                <section class="payment-summary">
                  <h3>{{ tx('支付状态') }}</h3>
                  <div class="row">
                    <p>{{ tx('定金状态') }} · <strong>{{ tx(o.balance.depositPaid ? '已到账' : o.depositState || '未支付') }}</strong>{{ o.simulated ? tx('（模拟支付）') : '' }}</p>
                    <p>{{ tx('尾款状态') }} · <strong>{{ tx(o.balance.tailState) }}</strong></p>
                  </div>
                  <p v-if="o.total > o.deposit">{{ tx('已收尾款') }} {{ money(o.balance.tailPaid) }} · {{ tx('剩余尾款') }} {{ money(o.balance.tailDue) }}</p>
                  <p v-if="o.balance.tailDue">{{ tx('尾款通过线下刷卡支付。') }}</p>
                  <div v-if="o.status === '待定金' && data.simulatePayments && !o.pending" class="actions"><button class="primary" @click="dialog?.open('simulateDeposit',o.id)">{{ tx('模拟支付定金') }}</button></div>
                </section>
                <p v-if="o.reason">{{ o.reason }}</p>
                <h3>{{ tx('服务进度') }} · {{ tx(o.serviceState) }}</h3>
                <template v-if="o.showTasks">
                  <ol class="stages">
                    <li v-for="(step,i) in data.stages" :key="step" :class="{reached:i<=o.stage}" :aria-current="i === o.stage ? 'step' : undefined">
                      {{ tx(i === 0 && o.stage > 0 ? '签证' : step) }}
                    </li>
                  </ol>
                  <p v-for="e in o.events" :key="e.at">{{ date(e.at) }} · {{ tx(e.stage) }} {{ e.note }}</p>
                  <dl>
                    <div v-for="task in o.tasks" :key="task.title">
                      <dt>{{ tx(task.title) }} · {{ tx(task.status) }}</dt>
                      <dd>{{ task.by }} {{ task.date }} {{ task.external }}</dd>
                      <dd v-for="file in task.documents" :key="file.id" class="proof-links">
                        <a :href="portalFile(file.file, true)" target="_blank" rel="noopener">{{ file.name }}</a>
                        <a :href="portalFile(file.file)" download :aria-label="tx('下载附件') + ' ' + file.name" :title="tx('下载附件')">
                          <Download :size="16" />
                        </a>
                      </dd>
                    </div>
                  </dl>
                  <p v-if="o.discharge">{{ o.discharge }}</p><p v-if="o.handover">{{ o.handover }}</p>
                </template>
                <details v-if="o.payments.length" :open="o.payments.some(p => p.proofs.length)">
                  <summary>{{ tx('付款与发票记录') }}</summary>
                  <div v-for="p in o.payments" :key="p.id">
                    <p>{{ p.date }} · {{ p.simulated ? '模拟支付' : '' }}{{ p.type }} {{ money(p.amount) }} · {{ p.ref }}</p>
                    <div v-if="p.proofs.length" class="actions">
                      <span v-for="(file, i) in p.proofs" :key="file" class="proof-links">
                        <a :href="portalFile(file, true)" target="_blank" rel="noopener">{{ tx('查看凭证') }}{{ p.proofs.length > 1 ? ` ${i + 1}` : '' }}</a>
                        <a :href="portalFile(file)" download :aria-label="tx('下载凭证') + ' ' + (i + 1)" :title="tx('下载凭证')">
                          <Download :size="16" />
                        </a>
                      </span>
                    </div>
                  </div>
                  <button @click="receipt(o)">{{ tx('下载付款记录') }}</button>
                </details>
                <ServiceAttachments :parent="o.id" :documents="o.otherDocuments" @add="dialog?.open('attachment',o.id,'order')" />
                <p v-for="r in data.refunds?.filter(r => r.order === o.id)" :key="r.id" class="notice">{{ r.type }} · {{ r.status }} {{ r.amount ? money(r.amount) : '' }} · {{ r.reply || r.note }}</p>
                <div class="actions" v-if="!o.pending && o.status !== '已取消'">
                  <button v-if="o.status !== '已结案'" @click="dialog?.open('refundRequest',o.id,'取消订单')">{{ tx('取消订单') }}</button>
                  <button v-if="o.balance.net > 0" @click="dialog?.open('refundRequest',o.id,'申请退款')">{{ tx('申请退款') }}</button>
                  <button v-if="o.stage >= 5" @click="dialog?.open('followup',o.id)">{{ tx('回国随访') }}</button>
                </div>
              </template>
            </article>
          </template>
          <template v-if="tab === 'consultations'">
            <p v-if="!consultations.length && !data.consultations?.length" class="paper">{{ tx('暂无咨询记录') }}</p>
            <article v-for="t in consultations" :key="t.id" class="paper stack">
              <div class="row"><h3>{{ t.topic || tx('回国随访') }}</h3><span class="status">{{ t.status }}</span></div>
              <p>{{ t.number }} · {{ date(t.created) }}</p><p>{{ t.question || t.note }}</p>
              <p v-for="r in t.replies" :key="r.at" class="notice">{{ date(r.at) }} · {{ r.status }} · {{ r.reply }}</p>
            </article>
            <article v-for="entry in data.consultations" :key="entry.at" class="paper"><h3>{{ tx('跟进记录') }} · {{ date(entry.at) }}</h3><p>{{ entry.note }}</p></article>
          </template>
          <section v-if="tab === 'profile'" class="paper stack">
            <dl v-if="patient"><div v-for="(label,key) in profileFields" :key="key"><dt>{{ tx(label) }}</dt><dd>{{ patient[key] || '—' }}</dd></div></dl>
            <button class="quiet" :disabled="busy" @click="logout">{{ tx('退出登录') }}</button>
          </section>
        </section>
      </div>
      <ServiceDialog v-if="data?.patient" ref="dialog" :data="data" @done="done" />
    </div>
  </div>
</template>

<style src="./my-services.css"></style>
