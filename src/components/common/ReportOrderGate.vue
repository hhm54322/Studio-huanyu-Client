<script setup lang="ts">
import {ref,onMounted,onBeforeUnmount,computed} from 'vue'
import {Check,ArrowRight,RefreshCw,ShieldCheck} from 'lucide-vue-next'
import {useSiteCopy} from '@/i18n/siteCopy'
import {useWhatsAppContact} from '@/composables/useWhatsAppContact'
import {startReportUpgrade,readReportOrder,notifyOfflinePayment,type ReportOrder} from '@/services/reportSubmissions'
const props=defineProps<{source:string}>()
const emit=defineEmits<{ready:[order:ReportOrder],delivered:[no:string]}>()
const {tx}=useSiteCopy()
const {whatsappHref}=useWhatsAppContact('professional-report-payment')
const order=ref<ReportOrder>(),busy=ref(false),error=ref(false)
const processing=computed(()=>['uploading','generating'].includes(order.value?.status||''))
let timer:number|undefined,disposed=false
async function refresh(notify=false){
 if(!props.source||busy.value||disposed)return
 clearTimeout(timer)
 busy.value=true
 try{
 const old=order.value
 const result=!old||old.status==='cancelled'?await startReportUpgrade(props.source):notify?await notifyOfflinePayment(old.id):await readReportOrder(old.id)
 if(disposed)return
 order.value=result
 error.value=false
 if(result.status==='completed'&&result.professional_no){emit('delivered',result.professional_no);return}
 if(['paid','failed'].includes(result.status)){emit('ready',result);return}
 }catch{error.value=true}
 finally{busy.value=false}
 if(!disposed&&order.value&&order.value.status!=='cancelled')timer=window.setTimeout(()=>refresh(),error.value?15000:6000)
}
onMounted(()=>refresh())
onBeforeUnmount(()=>{disposed=true;clearTimeout(timer)})
</script>
<template>
<section class="payment-gate">
<ShieldCheck :size="32" aria-hidden="true"/>
<h1>{{tx('升级专业报告')}}</h1>
<p v-if="!source">{{tx('请先完成免费评估，再从报告中升级。')}}</p>
<template v-else-if="order">
<p>{{tx('订单号')}}</p><code>{{order.id}}</code>
<h2 v-if="order.amount">{{order.currency}} {{order.amount}}</h2>
<p v-else>{{tx('费用请与协调员确认。')}}</p>
<p class="status" role="status" v-if="processing">{{tx('正在处理资料，完成后将自动打开报告。')}}</p>
<p class="status" role="status" v-else-if="order.status==='reported'">{{tx('已通知核款，确认到账后自动开放上传。')}}</p>
<p class="status" v-else-if="order.status==='cancelled'">{{tx('订单已取消。')}}</p>
<p v-else>{{tx('请将订单号发给 WhatsApp 协调员，确认费用并线下付款。请勿发送病历或付款密码。')}}</p>
<p>{{tx('请保留当前浏览器，核款后在此上传资料。')}}</p>
</template>
<p v-if="error" role="alert">{{tx('暂时无法读取订单，请使用生成报告时的浏览器或联系协调员。')}}</p>
<div class="gate-actions">
<RouterLink v-if="!source||(!order&&error)" to="/report">{{tx('免费初步评估')}} <ArrowRight :size="16"/></RouterLink>
<a v-if="!processing" :href="whatsappHref" data-contact-entry="professional-report-payment" target="_blank" rel="noopener noreferrer">WhatsApp <ArrowRight :size="16"/></a>
<button v-if="order?.status==='pending'" :disabled="busy" @click="refresh(true)"><Check :size="17"/>{{tx('我已付款，通知核款')}}</button>
<button v-if="source" :disabled="busy" @click="refresh()"><RefreshCw :size="15"/>{{order?.status==='cancelled'?tx('重新创建订单'):tx('刷新状态')}}</button>
</div>
</section></template>
<style scoped>
.payment-gate{margin:5vh auto 10vh;max-width:680px;background:#fff;border:1px solid #dce5ed;border-radius:20px;box-shadow:0 8px 40px #0c365310;padding:clamp(20px,5vw,42px);color:#3d5066;line-height:1.65;overflow-wrap:anywhere}
.payment-gate>svg{color:#0b8c7a}.payment-gate h1,.payment-gate h2{color:#0b335b;font-size:clamp(22px,4vw,28px);font-weight:750;margin:10px 0}
.payment-gate p{margin:12px 0}.payment-gate code,.status{display:block;background:#f1f6fb;color:#0d3967;padding:12px;border-radius:9px}
.gate-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}
.gate-actions>*{display:flex;gap:7px;align-items:center;justify-content:center;min-height:46px;padding:10px 16px;font-weight:650;color:#14385c;border:1px solid #d5dfe9;border-radius:10px}
.gate-actions>a{background:#09773d;color:white;border:0}.gate-actions>button:first-of-type,.gate-actions>a[href^="/report"]{background:#143e67;color:white}.gate-actions button:disabled{opacity:.6}
@media(max-width:540px){.gate-actions>*{width:100%}}
</style>
