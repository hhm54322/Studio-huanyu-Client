import { infoText } from './patientInfo'
import type { Locale } from './languages'

// Exact matches for fixed public copy in the design exports. Patient-entered
// text, the original snapshots and the service pricing API are never rewritten.
const labels = new Map<string, readonly string[]>([
  ["01 · BEFORE TRAVEL", ["01 · 出行前", "01 · BEFORE TRAVEL", "01 · Sebelum perjalanan", "01 · Sebelum perjalanan", "01 · Antes da viagem"]],
  ["Book Medical Consultation", ["病历预审", "Record review", "Tinjauan rekam medis", "Semakan rekod perubatan", "Análise de exames"]],
  ["Confirm Plan & Visa", ["就医邀请函", "Medical invitation", "Undangan berobat", "Surat jemputan perubatan", "Carta de convite"]],
  ["Travel Arrangement", ["航班与住宿", "Flights and hotels", "Penerbangan dan hotel", "Penerbangan dan hotel", "Voos e hotéis"]],
  ["Arrival & Treatment", ["接机与入院", "Pickup and admission", "Penjemputan dan rawat inap", "Jemputan dan kemasukan hospital", "Traslado e internação"]],
  ["Recovery & Exploration", ["康复护理", "Aftercare", "Perawatan lanjutan", "Penjagaan susulan", "Cuidados após o tratamento"]],
  ["Insurance & Settlement", ["账单与理赔", "Bills and claims", "Tagihan dan klaim", "Bil dan tuntutan", "Faturas e reembolsos"]],
  ["Post-Return Follow-up", ["远程复诊", "Video follow-up", "Kontrol via video", "Susulan melalui video", "Retorno por vídeo"]],
  ["我们不仅会选择权威的专家，也需要查验这...", ["核实专家资质与临床经验", "Check credentials and experience", "Cek kualifikasi dan pengalaman", "Semak kelayakan dan pengalaman", "Verificar formação e experiência"]],
  ["20个高频就医疑问", ["常见就医问题", "Care FAQs", "Tanya jawab", "Soalan lazim", "Perguntas sobre o atendimento"]],
  ["查看完整20个FAQ", ["查看常见问题", "View FAQs", "Lihat pertanyaan umum", "Lihat soalan lazim", "Ver perguntas frequentes"]],
  ["10k+ patient inquiries", ["1万+ 患者咨询", "10k+ patient inquiries", "10 rb+ konsultasi pasien", "10k+ pertanyaan pesakit", "10 mil+ pedidos de informação"]],
  ["免费初筛 / 60💲书面评估 / 235💲视频面诊", ["免费初筛 / $60 书面评估 / $235 视频面诊", "Free screening / $60 written assessment / $235 video consultation", "Skrining gratis / $60 penilaian tertulis / $235 konsultasi video", "Saringan percuma / $60 penilaian bertulis / $235 konsultasi video", "Triagem gratuita / $60 avaliação escrita / $235 consulta por vídeo"]],
  ["LIM SIEW JUE（Jue Lim）", ["LIM SIEW JUE（Jue Lim）", "Lim Siew Jue (Jue Lim)", "Lim Siew Jue (Jue Lim)", "Lim Siew Jue (Jue Lim)", "Lim Siew Jue (Jue Lim)"]],
  ["如 +86 13800138000", ["请包含国家区号", "Include the country code", "Sertakan kode negara", "Sertakan kod negara", "Inclua o indicativo do país"]],
])
const index: Record<Locale, number> = { zh: 0, en: 1, id: 2, ms: 3, pt: 4 }
export function editorialLabel(source: string, locale: Locale) {
  // These English labels are also embedded in the Chinese design.
  if (locale === 'zh') {
    if (source === '5+ countries') return '5+ 个国家'
    if (source === '20+ partner clinics') return '20+ 合作诊所'
    if (source === '80+ certified doctors') return '80+ 认证医生'
  }
  if (source.startsWith('我们只发布经平台真实服务过的患者留下的评价')) return infoText(locale, 'feedbackNote')
  if (source === '只展示可验证的评价') return infoText(locale, 'feedback')
  if (/^语言：中文 \/ 英语 \/ (日语|阿拉伯语|俄语|法语|泰语)$/.test(source)) return infoText(locale, 'languageSupport')
  if (source === '每 12 个月【待核实】') return infoText(locale, 'review')
  if (/^中英俄阿西等5大语种\s*\+\s*印尼等小语种，医学背景译员全程陪同$/.test(source)) return infoText(locale, 'interpretation')
  if (source.endsWith('这一页，我们用数据和事实把这五点逐一讲清楚。')) return infoText(locale, 'whyIntro')
  return labels.get(source)?.[index[locale]]
}
