<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api, ApiError } from './api'
type Order = {
  id: string
  free_no: string
  status: string
  amount: string | null
  currency: string | null
  receipt: string | null
  operator: string | null
  professional_no: string | null
  created_at: string
}
const labels: Record<string, string> = {
  pending: '待付款',
  reported: '患者已报付款，待核实',
  paid: '已收款，待上传',
  uploading: '上传中',
  generating: '生成中',
  failed: '可重新提交',
  completed: '已交付',
  cancelled: '已取消',
}
const emit = defineEmits<{ unauthenticated: [] }>()
const rows = ref<Order[]>([]),
  selected = ref<Order>(),
  search = ref(''),
  page = ref(1),
  busy = ref(false),
  error = ref(''),
  notice = ref('')
const amount = ref(''),
  currency = ref(''),
  receipt = ref(''),
  verified = ref(false)
function handle(e: unknown) {
  if (e instanceof ApiError && e.status === 401) emit('unauthenticated')
  else
    error.value = e instanceof ApiError ? e.message : '请求失败，请刷新重试。'
}
async function load(n = 1) {
  if (busy.value) return
  busy.value = true
  error.value = ''
  selected.value = undefined
  try {
    const result = await api<{ orders: Order[] }>(
      `/report-orders?search=${encodeURIComponent(search.value.trim())}&page=${n}`,
    )
    rows.value = result.orders
    page.value = n
  } catch (e) {
    handle(e)
  } finally {
    busy.value = false
  }
}
function open(o: Order) {
  selected.value = o
  amount.value = o.amount || ''
  currency.value = o.currency || ''
  receipt.value = ''
  verified.value = false
  notice.value = ''
  error.value = ''
}
async function resolve(action: 'confirm' | 'cancel') {
  const o = selected.value
  if (!o || busy.value || (action === 'confirm' && !verified.value)) return
  const prompt =
    action === 'confirm'
      ? `确认订单 ${o.id} 已到账 ${currency.value.toUpperCase()} ${amount.value}？确认后患者可上传资料。`
      : `确认取消未收款订单 ${o.id}？`
  if (!window.confirm(prompt)) return
  busy.value = true
  error.value = ''
  try {
    await api(
      '/report-orders/' + o.id,
      'POST',
      action === 'confirm'
        ? {
            action,
            amount: amount.value.trim(),
            currency: currency.value.trim(),
            receipt: receipt.value.trim(),
          }
        : { action },
    )
    notice.value =
      action === 'confirm'
        ? '已确认收款，患者可上传资料。'
        : '未收款订单已取消。'
    selected.value = undefined
  } catch (e) {
    handle(e)
    return
  } finally {
    busy.value = false
  }
  await load(page.value)
}
function refresh(){
  notice.value = ''
  return load()
}
onMounted(() => load())
</script>
<template>
  <section class="orders">
    <h2>专业报告 · 线下收款</h2>
    <p>
      患者标记付款后仍需人工核实。请在收款账户核对实际入账金额、币种和交易流水号。
    </p>
    <form
      class="tools"
      @submit.prevent="refresh"
    >
      <input
        v-model="search"
        type="search"
        placeholder="免费报告编号或订单号"
        maxlength="80"
        aria-label="搜索订单"
      />
      <button class="wb-button" :disabled="busy">查询 / 刷新</button>
    </form>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="notice" role="status">{{ notice }}</p>
    <div class="list">
      <table>
        <thead>
          <tr>
            <th>报告 / 订单</th>
            <th>创建时间</th>
            <th>状态</th>
            <th>金额</th>
            <th>核款记录</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="o in rows.slice(0, 30)" :key="o.id">
            <tr>
              <td>
                <b>{{ o.free_no }}</b
                ><small>{{ o.id }}</small>
              </td>
              <td>{{ new Date(o.created_at).toLocaleString('zh-CN') }}</td>
              <td>
                <strong v-if="o.status === 'reported'">{{
                  labels[o.status]
                }}</strong
                ><span v-else>{{ labels[o.status] }}</span
                ><small>{{ o.professional_no }}</small>
              </td>
              <td>{{ o.amount ? o.currency + ' ' + o.amount : '线下确认' }}</td>
              <td>
                {{ o.operator || '—' }}<small>{{ o.receipt }}</small>
              </td>
              <td>
                <button
                  class="wb-button"
                  v-if="['pending', 'reported'].includes(o.status)"
                  :disabled="busy"
                  @click="open(o)"
                >
                  核对收款
                </button>
              </td>
            </tr>
            <tr v-if="o.id === selected?.id">
              <td colspan="6">
                <form class="tools verify" @submit.prevent="resolve('confirm')">
                  <label
                    >实收金额<input
                      required
                      inputmode="decimal"
                      pattern="[0-9]{1,10}([.][0-9]{1,2})?"
                      v-model="amount"
                      :readonly="!!o.amount"
                  /></label>
                  <label
                    >币种<input
                      required
                      maxlength="3"
                      pattern="[a-zA-Z]{3}"
                      placeholder="三位代码"
                      v-model="currency"
                      :readonly="!!o.currency"
                  /></label>
                  <label
                    >交易流水号<input
                      required
                      maxlength="100"
                      v-model="receipt"
                  /></label>
                  <label
                    ><input type="checkbox" required v-model="verified" />
                    已核实到账</label
                  >
                  <button
                    class="wb-button wb-selected"
                    :disabled="busy || !verified"
                  >
                    确认收款
                  </button>
                  <button
                    class="wb-button"
                    type="button"
                    :disabled="busy"
                    @click="resolve('cancel')"
                  >
                    取消未收款订单
                  </button>
                  <button
                    class="wb-button"
                    type="button"
                    :disabled="busy"
                    @click="selected = undefined"
                  >
                    收起
                  </button>
                </form>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <p v-if="!rows.length && !busy">暂无符合条件的订单</p>
    <div class="tools">
      <button
        class="wb-button"
        :disabled="busy || page === 1"
        @click="load(page - 1)"
      >
        上一页</button
      >第 {{ page }} 页<button
        class="wb-button"
        :disabled="busy || rows.length <= 30"
        @click="load(page + 1)"
      >
        下一页
      </button>
    </div>
  </section>
</template>
<style scoped>
.orders {
  background: white;
  color: #19364b;
  padding: 24px;
  border-radius: 12px;
  min-width: 0;
}
h2 {
  margin: 0;
}
p,
small {
  color: #52697b;
}
small {
  display: block;
  margin-top: 5px;
  overflow-wrap: anywhere;
}
strong,
[role='alert'] {
  color: #a34811;
}
[role='status'] {
  color: #08685d;
}
.tools {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin: 16px 0;
}
label {
  display: flex;
  align-items: center;
  gap: 6px;
}
input:not([type='checkbox']) {
  max-width: 15em;
  padding: 9px;
  border: 1px solid #bccbd3;
  border-radius: 6px;
  font: inherit;
}
.verify {
  padding: 18px;
  background: #f0f7fa;
  border-radius: 8px;
}
.list {
  overflow: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}
th,
td {
  text-align: left;
  padding: 14px 10px;
  border-bottom: 1px solid #dae5ed;
}
th {
  background: #f4f8fb;
}
td:first-child {
  min-width: 210px;
}
</style>
