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
// These exact labels belong to the immutable design exports. Keep the free
// entry consistent with the intake form and the optional paid review.
const reportEntry = new Map<string, readonly [string, string]>([
  ["提交病历，评估诊断、治疗花费，对比多国医疗技术", ["说说你的病情，了解来华就医方案和预算", "Explore care options and costs in China"]],
  ["多国费用区间对比，心中有数再决定", ["了解医疗费用和在华生活开支", "Medical and living costs"]],
  ["推荐医院 Top 3，含专科实力与专家背景", ["参考医院、对口科室和就诊建议", "Hospitals and relevant specialties"]],
  ["AI大数据匹配", ["匹配就诊科室", "Care options"]],
  ["系统基于专家库和医院库，针对你的病症快速匹配最合适的专家与医院——不是“合作哪家推哪家”，而是筛出2-3家供你比较。", ["根据你的病情和就医需求，了解适合咨询的专科和可供选择的医院。", "Find hospitals and specialties in China that fit your care needs."]],
  ["专家复核把关", ["专科咨询", "Expert advice"]],
  ["AI出方案，副主任医师级别以上专家双重复核后才发给你——机器负责快和全，医生负责准和稳。", ["先看初步评估。如需医生进一步判断，可咨询如何预约专科医生。", "Need a medical opinion? Ask us how to arrange a specialist visit."]],
  ["报告里每一项费用、每一段行程都摊开写清楚，医疗费直付医院，没有隐藏项。", ["查看医疗费和在华生活预算，了解哪些项目可能需要另付费。", "See estimated medical and living costs and what may cost extra."]],
  ["提交你的病历资料，3分钟即可生成一份专属\n《来华就医可行性评估报告》", ["说说你的病情和就医需求\n获取来华就医可行性评估报告", "Tell us about your care needs\nGet your China care assessment"]],
  ["大致花多少钱（含8国费用对比）", ["大致要花多少钱（医疗与生活费）", "Medical and living costs"]],
  ["报告由AI生成、专家复核；免费、无强制消费；你的病历资料仅用于本次评估，可随时要求删除。", ["初步评估免费，是否预约进一步咨询由你决定。", "The initial report is free. You decide whether to book a consultation."]],
  ["3分钟获得国际第二诊疗意见", ["了解来华就医方案和预算", "Care options and costs"]],
  ["3分钟免费可行性评估", ["免费可行性评估", "Free feasibility assessment"]],
  ["3分钟免费\n可行性评估", ["免费\n可行性评估", "Free feasibility\nassessment"]],
  ["3分钟免费", ["免费", "Free"]],
  ["3分钟获取个性化", ["获取个性化", "Your personalised"]],
  ["3分钟获取个性化\n来华就医可行性报告", ["获取个性化\n来华就医可行性报告", "Your personalised\nChina care report"]],
  ["3分钟获取个性化来华就医可行性报告", ["获取个性化来华就医可行性报告", "Get your personalised China care report"]],
  ["3分钟获取你的专属医疗可行性分析报告", ["获取你的专属医疗可行性分析报告", "Get your personalised care assessment"]],
  ["3分钟生成你的医疗可行性报告", ["获取你的医疗可行性报告", "Get your medical feasibility report"]],
  ["提交病例 · 3分钟获取方案", ["提交病情，了解就医方案", "Submit your case for review"]],
  ["提交你的病历资料，3分钟即可生成一份专属", ["提交病情，获取专属", "Share your history for a personalised"]],
  ["来华就医，3分钟锁定全球最优治疗方案", ["了解来华就医方案", "Explore care options in China"]],
  ["Univadoc是一站式医疗协调平台。上传病历，AI 医助在 3 分钟内给出就诊路径与费用预估，对比 8 个国家方案", ["Univadoc 协助你来华就医。说说你的病情和想解决的问题，先了解就诊科室、大致费用和在华时间。", "Tell us what you need help with. Your free report outlines where to seek care in China, what it may cost and how long to plan for."]],
  ["医生复核", ["就医评估", "Care assessment"]],
  ["所有病例由AI医学助手+主治医生双复核", ["先看免费报告，需要时可申请专科评估", "Free report, with optional specialist review"]],
  ["差别不在于谁更热情，而在于谁把依据摆出来：自研 AI 加执业医师双重核验、单一细项报价、可查的医院网络——让你在登机前就能核对，而不是落地后才知道", ["出发前，先了解医院能提供哪些服务、预算包括哪些费用，以及就诊和复查如何安排。", "Before you travel, check which services the hospital offers, what your budget covers and how to plan your visits."]],
  ["自研 AI 多语种评估 + 执业医师双重核验", ["初步评估，可另约专科医生", "Initial review and optional consultation"]],
  ["单一细项报价 + 就诊路径 + 8 国对比", ["就诊路径与分项费用估算", "Care plan and estimated costs"]],
  ["阶段二 · 出发前｜3 分钟报告 + 医生复核", ["阶段二 · 出发前｜评估就医方案", "Before travel · Review your options"]],
  ["先看医生怎么说，再决定要不要飞过来", ["先了解方案，再决定是否来华", "Decide whether to travel"]],
  ["AI生成路径、费用与8国对比，医生复核后，你拿到的是一份能核对的清单。", ["先看就诊步骤、预算和所需资料。需要医生意见时，可另约专科咨询。", "Check the steps, costs and records to bring. You can also request a specialist consultation."]],
  ["AI 只做病历标准化解读、费用测算与方案对比，每一份报告都由执业医师双重核验；诊断、处方与手术始终由实体医院的注册医师完成，平台不越界。", ["免费报告会根据你提供的病情整理就医方向、预算和行程参考。如需医生意见，可申请专业评估。诊断、处方和治疗由接诊医生决定。", "The free report outlines care options, costs and timing based on your history. You can request a separate specialist review. Your treating doctor makes the diagnosis and treatment decisions."]],
  ["上传病历，3 分钟拿到 AI 评估报告，并由医学医生复核。", ["来华看病，先了解方案和预算。", "Explore care and costs in China."]],
  ["把近期 CBCT 或全景片、一段病史说明、以及您想改变的地方发给我们。种植团队亲自审阅全口咨询，并回复建议方案、费用、行程次数与风险说明——不需要先付任何费用。", ["写下你的病情和想咨询的问题，先看就诊科室、费用和行程建议。已有的检查结果可以写进病史，想进一步咨询时也可以联系我们。", "Describe your condition and what you want to know. You can include test results in your medical history. We can help you explore the next steps."]],
  ["病历翻译与结构化", ["就诊资料清单", "Records to bring"]],
  ["8 国方案对比", ["就诊安排", "Visit planning"]],
  ["医学医生复核签字", ["专科咨询指引", "Specialist contacts"]],
  ["上传病历，3 分钟拿到 AI 评估报告，并由医学医生复核。\n不收费，也不急于让你做决定。", ["来华看病，先了解方案和预算。\n免费获取你的初步评估报告。", "Explore care and costs in China.\nGet your free assessment."]],
  ["我们做的事，是把散落的医疗信息整理成一份可核对的方案。自研 AI 智能体评估多语种病历，给出可能的诊断、方案与费用，再由执业医师双重核验；从医院与医生匹配、单一细项报价，到落地陪诊与回国后的 24 小时院后协助——协调由我们完成，诊断、处方与手术始终由实体医院的注册医师负责。\n我们筛选标准根据医院专科特长及公开的患者评论排名。在这里，我们帮你找到最合适的医院和专家，数据治理由香港大学数据资产教授领衔，确保病历合规、安全地跨境传输。我们唯一的立场，是让每一位患者看得懂、核得实、找得到后续支持。", ["我们把病情、就诊需求和预算整理成一份可以与家人讨论的报告。你可以先了解就医方向，再决定是否需要专科医生进一步评估。我们可协助预约、翻译和陪诊，诊断、处方与手术由接诊医院的医生负责。\n选择医院时，我们会结合你的病情、科室专长和就诊需求，协助核对方案、费用及后续安排。", "We organise your history, care needs and budget into a report you can discuss with your family. You can then decide whether to request a specialist review. We can help with appointments, interpreting and in-person support. Your hospital doctors are responsible for diagnosis, prescriptions and surgery.\nWe can help compare hospitals by specialty, check costs and plan follow-up care around your needs."]],
])
export function editorialLabel(source: string, locale: Locale) {
  if (locale === 'zh' || locale === 'en') {
    const copy = reportEntry.get(source)
    if (copy) return copy[locale === 'zh' ? 0 : 1]
  }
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
