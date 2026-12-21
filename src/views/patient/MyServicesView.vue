<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useSiteCopy } from '@/i18n/siteCopy'
import { getPortalServices, type PortalServiceReport } from '@/services/reportSubmissions'

const { tx, locale } = useSiteCopy()
const loading = ref(true)
const signedIn = ref(false)
const email = ref('')
const error = ref('')
const reports = ref<PortalServiceReport[]>([])
const orders = ref<Array<{ number: string; title: string; status: string; createdAt: string }>>([])

onMounted(async () => {
  try {
    const result = await getPortalServices()
    signedIn.value = result.signedIn
    email.value = result.email || ''
    reports.value = result.reports || []
    orders.value = result.orders || []
  } catch {
    error.value = '暂时无法读取服务记录，请稍后重试。'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="mx-auto min-h-[70vh] max-w-5xl px-4 py-14 text-slate-900 md:px-8">
    <div class="mb-10">
      <h1 class="text-3xl font-bold text-[#123F67]">{{ tx('我的服务') }}</h1>
      <p class="mt-3 text-slate-500">{{ email || tx('查看你的评估报告与后续服务记录') }}</p>
    </div>
    <p v-if="loading" class="rounded-xl bg-slate-50 p-6 text-slate-500">{{ tx('正在加载记录…') }}</p>
    <p v-else-if="error" class="rounded-xl bg-red-50 p-6 text-red-700">{{ tx(error) }}</p>
    <div v-else-if="!signedIn" class="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h2 class="text-xl font-semibold text-[#123F67]">{{ tx('请先完成一次免费评估') }}</h2>
      <p class="mt-3 text-slate-500">{{ tx('生成免费报告后，系统会自动保存你的服务记录。') }}</p>
      <RouterLink class="mt-6 inline-flex rounded-lg bg-[#1685C3] px-5 py-3 font-medium text-white" to="/report">{{ tx('开始免费评估') }}</RouterLink>
    </div>
    <div v-else class="space-y-8">
      <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 class="text-xl font-semibold text-[#123F67]">{{ tx('评估报告') }}</h2>
        <div v-if="reports.length" class="mt-4 divide-y divide-slate-100">
          <article v-for="report in reports" :key="report.type + report.submissionNo" class="flex flex-wrap items-center justify-between gap-4 py-4">
            <div>
              <h3 class="font-medium text-slate-900">{{ report.type === 'free' ? tx('免费评估报告') : tx('专业评估报告') }}</h3>
              <p class="mt-1 text-sm text-slate-500">{{ report.submissionNo }} · {{ new Date(report.createdAt).toLocaleString(locale) }}</p>
              <p v-if="report.reply" class="mt-2 text-sm text-slate-600">{{ report.reply }}</p>
            </div>
            <RouterLink class="rounded-lg border border-[#1685C3] px-4 py-2 text-sm font-medium text-[#1685C3]" :to="report.type === 'free' ? { path: '/report', query: { submissionNo: report.submissionNo } } : { path: '/professional-report', query: { submissionNo: report.submissionNo } }">{{ tx('查看报告') }}</RouterLink>
          </article>
        </div>
        <p v-else class="mt-4 text-slate-500">{{ tx('暂时没有报告记录。') }}</p>
      </section>
      <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 class="text-xl font-semibold text-[#123F67]">{{ tx('服务订单') }}</h2>
        <div v-if="orders.length" class="mt-4 divide-y divide-slate-100">
          <article v-for="order in orders" :key="order.number" class="py-4"><h3 class="font-medium">{{ order.title }}</h3><p class="mt-1 text-sm text-slate-500">{{ order.number }} · {{ order.status }}</p></article>
        </div>
        <p v-else class="mt-4 text-slate-500">{{ tx('暂无服务订单。') }}</p>
      </section>
    </div>
  </section>
</template>
