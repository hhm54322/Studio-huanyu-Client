<script setup lang="ts">
import PatientConsent from '@/components/common/PatientConsent.vue'
import { computed, nextTick, reactive, ref, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import ReportOrderGate from '@/components/common/ReportOrderGate.vue'
import { useSiteCopy } from '@/i18n/siteCopy'
import { isValidReportPhone } from '@/utils/reportContact'
import { useWhatsAppContact } from '@/composables/useWhatsAppContact'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import {
  Activity,
  ArrowLeft,
  Atom,
  Award,
  Building2,
  Calendar,
  CheckCircle,
  ChevronRight,
  ClipboardList,
  DollarSign,
  FileSearch,
  FileText,
  Footprints,
  Globe,
  Headset,
  HeartPulse,
  Hospital,
  Image,
  Landmark,
  Loader2,
  Mail,
  Microscope,
  Phone,
  Plane,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Target,
  Trash2,
  TrendingUp,
  Trophy,
  Upload,
  User,
  Users,
} from 'lucide-vue-next'
import {
  createProfessionalReportSubmission,
  getReportSubmission,
  getProfessionalReportSubmission,
  type ProfessionalReport,
  type ReportOrder,
  type ProfessionalReportPayload,
  type ReportLayoutBlock,
} from '@/services/reportSubmissions'
import { takeAboutAssessmentDraft } from '@/utils/aboutAssessmentDraft'
import { useAppVersion } from '@/composables/useAppVersion'

const { locale } = useI18n()
const hasConsent = ref(false)
const route = useRoute()
const router = useRouter()
const {tx}=useSiteCopy()
const {whatsappHref}=useWhatsAppContact('professional-report-help')
const receipt=ref<ReportOrder>()
const source=computed(()=>typeof route.query.sourceSubmissionNo==='string'?route.query.sourceSubmissionNo:'')
const requestedReport=computed(()=>typeof route.query.submissionNo==='string'?route.query.submissionNo:'')
const gateVersion=ref(0)
const backLink=computed(()=>source.value?{path:'/report',query:{submissionNo:source.value}}:'/report')
const unlock = async (order:ReportOrder)=>{
  await loadSourceSubmission()
  if(!sourceLoadFailed.value)receipt.value=order
}
const openDelivery = (no:string)=>router.replace({path:route.path,query:{...route.query,submissionNo:no}})

const { checkForUpdate } = useAppVersion()

type UploadedFile = {
  id: string
  file: File
}

const purposeOptions = [
  { value: 'breast_cancer', label: '乳腺癌 / Breast Cancer' },
  { value: 'lung_cancer', label: '肺癌 / Lung Cancer' },
  { value: 'nasopharyngeal_cancer', label: '鼻咽癌 / Nasopharyngeal Cancer' },
  { value: 'liver_cancer', label: '肝癌 / Liver Cancer' },
  { value: 'cardiovascular_tumor', label: '心血管肿瘤 / Cardiovascular Tumor' },
  { value: 'dental', label: '牙科 / Dental' },
  { value: 'cardiology_cardiothoracic', label: '心内科与心胸外科 / Cardiology & Cardiothoracic' },
  { value: 'neurosurgery', label: '神经外科 / Neurosurgery' },
  { value: 'spine_surgery', label: '脊柱外科 / Spine Surgery' },
  { value: 'endocrinology_metabolism', label: '内分泌与代谢 / Endocrinology & Metabolism' },
  { value: 'premium_checkup', label: '高端体检 / Premium Checkup' },
  { value: 'other', label: '其他/诊断未明 / Other' },
]

const regionOptions = [
  { value: 'north_america', label: '北美（美国/加拿大）' },
  { value: 'europe', label: '欧洲（英国/德国/法国）' },
  { value: 'southeast_asia', label: '东南亚（新加坡/泰国/马来西亚）' },
  { value: 'japan_korea', label: '日韩' },
  { value: 'middle_east', label: '中东' },
  { value: 'australia_new_zealand', label: '澳新' },
]

const form = reactive({
  fullName: '',
  gender: '',
  dateOfBirth: '',
  nationality: '',
  phone: '',
  email: '',
  city: '',
  preferredLanguage: '',
  visitPurpose: '',
  careNeed: '',
  careNeedOther: '',
  expectedTreatmentTime: '',
  diagnosis: '',
  stage: '',
  chiefComplaint: '',
  pathologySummary: '',
  imagingSummary: '',
  geneticSummary: '',
  treatmentHistory: '',
  medicationHistory: '',
  comorbidities: '',
  allergyHistory: '',
  budgetRange: '',
  insuranceType: '',
  desiredCity: '',
  urgency: 'routine' as 'routine' | 'priority' | 'urgent',
})

const selectedRegions = ref(['north_america', 'europe', 'southeast_asia', 'japan_korea'])
const files = ref<UploadedFile[]>([])
const aboutDraft = source.value ? takeAboutAssessmentDraft() : undefined
if (aboutDraft) {
  form.fullName = aboutDraft.name
  if (aboutDraft.contact.includes('@')) form.email = aboutDraft.contact
  else form.phone = aboutDraft.contact
  files.value = aboutDraft.files.slice(0, 20).map(file => ({ id: crypto.randomUUID(), file }))
}
const emailEdited=ref(false)
const additionalFields = [['diagnosis','诊断'],['stage','分期'],['pathologySummary','病理摘要'],['imagingSummary','影像摘要'],['geneticSummary','基因检测'],['treatmentHistory','治疗史'],['medicationHistory','用药史'],['comorbidities','合并症'],['allergyHistory','过敏史'],['budgetRange','预算范围'],['insuranceType','保险类型'],['desiredCity','期望城市']] as const
const generating = ref(false)
const errorMessage = ref('')
const errorTone = ref<'error' | 'warning'>('error')
const report = ref<ProfessionalReport | null>(null)
const activeTab = ref('records')
const sourceSubmissionNo = ref('')
const sourceLoadMessage = ref('')
const sourceLoadFailed = ref(false)

const layoutIconMap: Record<string, Component> = {
  Activity,
  Atom,
  Award,
  Building2,
  Calendar,
  CheckCircle,
  ClipboardList,
  DollarSign,
  FileSearch,
  FileText,
  Footprints,
  Globe,
  Headset,
  HeartPulse,
  Hospital,
  Landmark,
  Microscope,
  Plane,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Target,
  TrendingUp,
  Trophy,
  Users,
}

const getLayoutIcon = (icon?: string) => layoutIconMap[icon || ''] || CheckCircle

const toneClass = (tone?: string) => {
  if (tone === 'danger') return 'border-red-500/25 bg-red-500/10'
  if (tone === 'warning') return 'border-amber-500/25 bg-amber-500/10'
  if (tone === 'highlight') return 'border-teal-500/30 bg-teal-500/10'
  return 'border-slate-800 bg-slate-950/40'
}

const toneTextClass = (tone?: string) => {
  if (tone === 'danger') return 'text-red-300'
  if (tone === 'warning') return 'text-amber-300'
  if (tone === 'highlight') return 'text-teal-300'
  return 'text-slate-300'
}

const professionalLayoutTabs = computed(() => report.value?.tabs?.filter(t=>t.key!=='topDoctors') ?? [])
const activeProfessionalLayoutTab = computed(() => (
  professionalLayoutTabs.value.find((tab) => tab.key === activeTab.value) || professionalLayoutTabs.value[0]
))
const isDentalReport = computed(() => (
  form.visitPurpose === 'dental' ||
  report.value?.hospitalRecommendations?.some((item) => /鼎植|口腔|牙科/.test(`${item.hospital}${item.whyFit}${item.department}`)) ||
  /牙|口腔|鼎植/.test(`${report.value?.title || ''}${report.value?.clinicalAssessment?.workingDiagnosis || ''}`)
))
const hospitalSectionTitle = computed(() => (
  isDentalReport.value ? '七、推荐牙科品牌/机构' : '七、国内权威推荐就诊医院'
))
const hospitalGridClass = computed(() => isDentalReport.value ? 'grid gap-4 md:grid-cols-1' : 'grid gap-4 md:grid-cols-3')
const hospitalMatchText = (score: number) => (
  score > 0 ? `匹配度 ${score}/100` : '匹配度待评估'
)

const hasBlockContent = (block: ReportLayoutBlock) => Boolean(
  block.description ||
  block.metrics?.length ||
  block.cards?.length ||
  block.table?.rows?.length ||
  block.timeline?.length ||
  block.items?.length,
)

const tabs = [
  { key: 'diagnosis', label: '诊断解读', icon: Microscope },
  { key: 'assessment', label: '病情评估', icon: Target },
  { key: 'pathway', label: '治疗路径', icon: Stethoscope },
  { key: 'cost', label: '费用明细', icon: DollarSign },
  { key: 'technology', label: '技术优势', icon: Sparkles },
  { key: 'countries', label: '国家对比', icon: Globe },
  { key: 'hospitals', label: '医院推荐', icon: Hospital },
  { key: 'itinerary', label: '行程服务', icon: Plane },
  { key: 'next', label: '风险与下一步', icon: ShieldAlert },
]

const fileTypeCards = [
  { icon: FileText, label: '病理报告', desc: 'PDF/DOCX/JPG/PNG' },
  { icon: Image, label: 'CT/MRI影像资料', desc: 'DICOM/JPG/PNG' },
  { icon: FileSearch, label: '基因检测报告', desc: 'PDF/图片' },
  { icon: ClipboardList, label: '既往治疗记录', desc: 'PDF/图片/文本' },
]

const professionalPackages = [
  {
    name: '标准面诊包',
    nameEn: 'Standard',
    price: '$200-425',
    cny: '约 ¥1,300-3,000',
    tag: '最受欢迎',
    featured: true,
    features: [
      '基础包全部内容',
      '专家1v1视频面诊30分钟',
      '7天无限跟进答疑',
      '病历翻译服务',
      '精准费用到千位',
      '指定专家推荐',
      '治疗时间规划',
    ],
  },
  {
    name: '深度面诊包',
    nameEn: 'Premium',
    price: '$425-1,400',
    cny: '约 ¥3,000-10,000',
    tag: '',
    featured: false,
    features: [
      '标准包全部内容',
      '多学科专家会诊',
      '外科+肿瘤内科+放疗科联合会诊',
      '14天无限跟进答疑',
      '治疗方案第二意见',
      '医疗签证邀请函',
      '防复发随访方案定制',
    ],
  },
]

const careNeedOptions = [
  { value: 'advanced_surgery', label: '寻求前沿手术方案' },
  { value: 'targeted_immunotherapy', label: '寻求靶向/免疫新药治疗' },
  { value: 'second_opinion', label: '寻求第二诊疗意见' },
  { value: 'postoperative_rehab_recurrence_prevention', label: '术后康复与防复发方案' },
  { value: 'other', label: '其他（请补充说明）' },
]

const expectedTreatmentTimeOptions = [
  { value: 'within_1_month', label: '1个月内' },
  { value: '1_to_3_months', label: '1-3个月' },
  { value: '3_to_6_months', label: '3-6个月' },
  { value: 'consult_only', label: '仅咨询方案，暂无赴华计划' },
]

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const fromFreeReport = computed(() => Boolean(sourceSubmissionNo.value && sourceLoadMessage.value && !sourceLoadFailed.value))
const careNeedLabel = computed(() => {
  const option = careNeedOptions.find((item) => item.value === form.careNeed)
  if (form.careNeed === 'other' && form.careNeedOther.trim()) return `其他：${form.careNeedOther.trim()}`
  return option?.label || '-'
})
const expectedTreatmentTimeLabel = computed(() => (
  expectedTreatmentTimeOptions.find((item) => item.value === form.expectedTreatmentTime)?.label || '-'
))
const sourceSummaryItems = computed(() => [
  { label: '患者', value: form.fullName || '-' },
  { label: '科室/就医目的', value: purposeOptions.find((item) => item.value === form.visitPurpose)?.label || form.visitPurpose || '-' },
  { label: '就医诉求', value: careNeedLabel.value },
  { label: '期望治疗时间', value: expectedTreatmentTimeLabel.value },
  { label: '核心诉求', value: form.chiefComplaint || '-' },
])

const validationErrors = computed(() => {
  const errors: string[] = []
  if (form.fullName.trim().length < 2) errors.push('请填写姓名。')
  if (!form.gender) errors.push('请选择性别。')
  if (!isValidReportPhone(form.phone)) errors.push('联系电话格式不正确。')
  if (!form.email.trim() || !emailRegex.test(form.email.trim())) errors.push('请填写有效邮箱。')
  if (!form.visitPurpose) errors.push('请选择科室/就医目的。')
  if (form.careNeed === 'other' && form.careNeedOther.trim().length < 2) errors.push('请补充说明其他就医诉求。')
  if (form.chiefComplaint.trim().length < 6) errors.push('请至少填写6个字的症状、诊断或核心诉求。')
  if (!selectedRegions.value.length) errors.push('请至少选择一个对比地区。')
  if (!files.value.length) errors.push('请上传病历、检查单、影像报告或图片后生成专业报告。')
  return errors
})

const canSubmit = computed(() => validationErrors.value.length === 0 && !generating.value)
const sourceFileSummary = computed(() => {
  if (!sourceSubmissionNo.value) return ''
  return sourceLoadMessage.value || '正在读取简易报告资料。'
})

const addFiles = (fileList: FileList | null) => {
  if (!fileList) return
  const nextFiles = Array.from(fileList).map((file) => ({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    file,
  }))
  if(files.value.length+nextFiles.length>20||nextFiles.some(x=>x.file.size>50*1024*1024||!x.file.size)){
    errorMessage.value=tx('请检查文件数量和大小。')
    return
  }
  errorMessage.value=''
  files.value = [...files.value, ...nextFiles]
}

const removeFile = (id: string) => {
  files.value = files.value.filter((item) => item.id !== id)
}

const formatFileSize = (size: number) => {
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (!axios.isAxiosError(error)) return fallback
  const data = error.response?.data
  if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
    return data.message
  }
  return fallback
}

const getApiErrorTone = (error: unknown): 'error' | 'warning' => {
  if (!axios.isAxiosError(error)) return 'error'
  const code = error.response?.data?.error
  return code === 'PROFESSIONAL_REPORT_GENERATION_FAILED' ? 'warning' : 'error'
}

const normalizeProfessionalReport = (input: ProfessionalReport): ProfessionalReport => ({
  ...input,
  diagnosticConclusion: input.diagnosticConclusion || {
    finalImpression: input.clinicalAssessment?.workingDiagnosis
      ? `当前资料支持围绕“${input.clinicalAssessment.workingDiagnosis}”进行专业预审，最终仍需医生复核原始资料后确认。`
      : '当前资料已生成专业预审报告，仍需医生复核原始资料后确认。',
    severityInterpretation: input.clinicalAssessment?.severity || '当前严重程度需结合补充资料进一步分层评估。',
    indicatorInterpretations: [{
      indicator: '关键指标',
      value: input.patientSnapshot?.diagnosisStatus || '当前资料未见明确数值',
      interpretation: '建议补充病理、影像、基因/实验室或专科检查资料，避免仅凭主诉决定治疗路径。',
    }],
    evidenceBasis: input.clinicalAssessment?.keyFindings?.length
      ? input.clinicalAssessment.keyFindings
      : ['当前主要依据用户填写的主诉和就医目的；建议补充原始报告、影像或既往治疗资料。'],
  },
  prognosisComparison: input.prognosisComparison || {
    positioning: '本节用于结构化说明当前风险、治疗窗口和中国方案价值；不作为疗效承诺。',
    metrics: [{
      metric: '资料完整度',
      currentRisk: '资料不完整会影响治疗路径和费用估算准确性。',
      chinaReference: '可先通过资料复核和专家预审提高决策确定性。',
      note: '最终以医生面诊和医院正式方案为准。',
    }],
    conclusion: '中国方案的核心价值在于资料复核、专家预审、治疗路径排序、费用拆分和跨境服务执行。',
  },
  technologyAdvantages: input.technologyAdvantages?.length ? input.technologyAdvantages : [
    { technology: '专科资料复核', value: '由目标专科复核病理、影像、检查和既往治疗，减少信息误差。', applicability: '适用于所有跨境就医预审。' },
    { technology: '多学科联合评估', value: '把诊断、治疗、康复和并发症管理放在同一决策框架下。', applicability: '适用于疑难、重症、复发或路径不清晰的患者。' },
    { technology: '远程复诊与长期随访', value: '治疗后继续追踪复查结果、用药和康复计划。', applicability: '适用于需要跨国连续管理的患者。' },
  ],
  paymentAndInsurance: input.paymentAndInsurance?.length ? input.paymentAndInsurance : [
    '建议按医院正式报价、平台服务项目和在华生活费用分项确认预算。',
    '如持有国际商业保险，建议提前确认预授权、直付或事后理赔要求。',
  ],
})

const toggleRegion = (region: string) => {
  if (selectedRegions.value.includes(region)) {
    selectedRegions.value = selectedRegions.value.filter((item) => item !== region)
    return
  }
  selectedRegions.value = [...selectedRegions.value, region]
}

const normalizeDateInputValue = (value?: string) => {
  if (!value) return ''
  const trimmed = value.trim()
  const dateOnly = trimmed.match(/^(\d{4}-\d{2}-\d{2})/)
  return dateOnly ? dateOnly[1] : trimmed
}

const buildPayload = (): ProfessionalReportPayload => ({
  locale: ['zh', 'en', 'id', 'ms', 'pt', 'ru', 'mn'].includes(locale.value) ? locale.value : 'zh',
  patient: {
    fullName: form.fullName.trim(),
    gender: form.gender,
    dateOfBirth: normalizeDateInputValue(form.dateOfBirth),
    nationality: form.nationality.trim(),
    phone: form.phone.trim(),
    email: form.email.trim(),
    city: form.city.trim(),
    preferredLanguage: form.preferredLanguage.trim(),
  },
  medical: {
    visitPurpose: form.visitPurpose,
    careNeed: form.careNeed,
    careNeedOther: form.careNeedOther.trim(),
    expectedTreatmentTime: form.expectedTreatmentTime,
    diagnosis: form.diagnosis.trim(),
    stage: form.stage.trim(),
    chiefComplaint: form.chiefComplaint.trim(),
    pathologySummary: form.pathologySummary.trim(),
    imagingSummary: form.imagingSummary.trim(),
    geneticSummary: form.geneticSummary.trim(),
    treatmentHistory: form.treatmentHistory.trim(),
    medicationHistory: form.medicationHistory.trim(),
    comorbidities: form.comorbidities.trim(),
    allergyHistory: form.allergyHistory.trim(),
  },
  preferences: {
    selectedRegions: selectedRegions.value,
    budgetRange: form.budgetRange.trim(),
    insuranceType: form.insuranceType.trim(),
    desiredCity: form.desiredCity.trim(),
    urgency: form.urgency,
  },
  uploadedFiles: [],
  parsedFiles: [],
})

const generateReport = async () => {
  if (!hasConsent.value) return
  errorMessage.value = ''
  errorTone.value = 'error'
  if (!canSubmit.value) {
    errorMessage.value = validationErrors.value[0] || '请检查表单。'
    return
  }

  generating.value = true
  try {
    if (await checkForUpdate({ force: true })) {
      errorMessage.value = '系统已更新，请先刷新页面后再生成专业报告。'
      errorTone.value = 'warning'
      generating.value = false
      return
    }

    const response = await createProfessionalReportSubmission(buildPayload(), files.value.map((item) => item.file),receipt.value?.id)
    if (!response.report) throw new Error('Professional report response did not include report')
    const normalizedReport = normalizeProfessionalReport(response.report)
    generating.value = false
    report.value = normalizedReport
    await openDelivery(response.submissionNo)
    activeTab.value = normalizedReport.tabs?.[0]?.key || 'records'
    await nextTick()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (error) {
    console.error(error)
    errorMessage.value = tx('暂时无法生成，请检查文件后重试，无需重复付款。')
    if(axios.isAxiosError(error)&&(!error.response||error.response.status===403)){
      receipt.value=undefined; gateVersion.value++
    }
    errorTone.value = getApiErrorTone(error)
    generating.value = false
  } finally {
    generating.value = false
  }
}

const loadExistingReport = async () => {
  const querySubmissionNo = typeof route.query.submissionNo === 'string' ? route.query.submissionNo : ''
  if (!querySubmissionNo) return

  errorMessage.value = ''
  errorTone.value = 'error'
  generating.value = true
  try {
    const response = await getProfessionalReportSubmission(querySubmissionNo)
    if (response.status !== 'generated' || !response.report) {
      errorMessage.value = '这份专业报告尚未生成，请稍后打开原链接重试。'
      return
    }
    const normalizedReport = normalizeProfessionalReport(response.report)
    report.value = normalizedReport
    activeTab.value = normalizedReport.tabs?.[0]?.key || 'records'
    await nextTick()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (error) {
    console.error(error)
    errorMessage.value = '专业报告加载失败，请检查报告编号或稍后重试。'
    errorTone.value = 'error'
  } finally {
    generating.value = false
  }
}

const inferDiagnosisFromFreeReport = (value: string) => {
  const normalized = value.trim()
  if (!normalized || normalized === '综合分诊评估') return ''
  return normalized
}

const loadSourceSubmission = async () => {
  const querySourceSubmissionNo = typeof route.query.sourceSubmissionNo === 'string' ? route.query.sourceSubmissionNo : ''
  if (!querySourceSubmissionNo) return

  errorMessage.value = ''
  errorTone.value = 'error'
  sourceSubmissionNo.value = querySourceSubmissionNo
  generating.value = true
  try {
    const response = await getReportSubmission(querySourceSubmissionNo)
    const basicInfo = response.basicInfo
    if (basicInfo) {
      form.fullName = basicInfo.fullName || form.fullName
      form.gender = basicInfo.gender || form.gender
      form.dateOfBirth = normalizeDateInputValue(basicInfo.dateOfBirth) || form.dateOfBirth
      form.nationality = basicInfo.nationality || form.nationality
      form.phone = basicInfo.phone || form.phone
      form.email = basicInfo.email || form.email
      form.city = basicInfo.city || form.city
      form.preferredLanguage = basicInfo.preferredLanguage || form.preferredLanguage
      form.visitPurpose = basicInfo.visitPurpose || form.visitPurpose
      form.careNeed = basicInfo.careNeed || form.careNeed
      form.careNeedOther = basicInfo.careNeedOther || form.careNeedOther
      form.expectedTreatmentTime = basicInfo.expectedTreatmentTime || form.expectedTreatmentTime
      form.chiefComplaint = basicInfo.chiefComplaint || response.report?.need || form.chiefComplaint
    }
    if (response.selectedRegions?.length) selectedRegions.value = response.selectedRegions
    form.diagnosis = inferDiagnosisFromFreeReport(response.report?.disease || form.diagnosis)
    if (!form.chiefComplaint && response.report?.need) form.chiefComplaint = response.report.need
    sourceLoadMessage.value = `已沿用简易报告 ${querySourceSubmissionNo} 的基础信息和症状详情。专业报告需补充上传病历、检查单、影像报告或图片。`
    sourceLoadFailed.value = false
  } catch (error) {
    console.error(error)
    sourceLoadMessage.value = '简易报告资料读取失败，请返回简易报告重新进入，或在本页完整填写信息并上传资料。'
    sourceLoadFailed.value = true
  } finally {
    generating.value = false
  }
}

const initPage = async () => {
  const querySubmissionNo = typeof route.query.submissionNo === 'string' ? route.query.submissionNo : ''
  if (querySubmissionNo) {
    await loadExistingReport()
    return
  }
}

initPage()

const reset = () => {
  report.value = null
  errorMessage.value = ''
  errorTone.value = 'error'
}

const scrollToSection = (key: string) => {
  activeTab.value = key
  document.getElementById(`section-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="professional-report-page min-h-screen" :class="report ? 'bg-slate-950 text-slate-200' : 'bg-slate-50 text-slate-800'">
    <div class="mx-auto max-w-6xl px-4 py-8">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <router-link :to="backLink" class="inline-flex items-center gap-2 text-sm font-semibold text-slate-500"><ArrowLeft class="h-4 w-4" />{{tx('返回')}}</router-link>
      </div>
      <template v-if="!report">
        <div class="mx-auto max-w-2xl rounded-2xl bg-white p-6" v-if="requestedReport || sourceLoadFailed" role="status">
          <p>{{generating?tx('正在读取报告'):tx('暂时无法读取订单，请使用生成报告时的浏览器或联系协调员。')}}</p>
          <a :href="whatsappHref" target="_blank" rel="noopener noreferrer" class="text-teal-700">WhatsApp ↗</a>
          <button v-if="!generating" class="ml-5" @click="sourceLoadFailed=false;gateVersion++;initPage()">{{tx('刷新状态')}}</button>
        </div>
        <ReportOrderGate v-else-if="!receipt" :key="gateVersion" :source="source" @ready="unlock" @delivered="openDelivery" />
        <form v-else class="paid-upload" @submit.prevent="generateReport">
          <p class="verified"><CheckCircle :size="16"/>{{tx('已确认收款')}}</p>
          <h1>{{tx('上传病历')}}</h1>
          <p>{{form.fullName}} · {{source}}</p>
          <label v-if="!form.email || !fromFreeReport || !emailRegex.test(form.email) || emailEdited">{{tx('电子邮箱')}}
            <input v-model="form.email" type="email" required @input="emailEdited=true" autocomplete="email"/>
          </label>
          <label>{{tx('核心诉求')}}<textarea rows="3" v-model="form.chiefComplaint" required minlength="6" maxlength="2000"></textarea></label>
          <label class="drop"><Upload :size="26"/>{{tx('选择病历文件')}}<small>PDF · DOCX · JPEG · PNG · WEBP · DICOM · TXT · ≤ 50 MB × 20</small>
            <input type="file" multiple :disabled="generating" accept=".pdf,.docx,.jpg,.jpeg,.png,.webp,.dcm,.dicom,.txt" @change="addFiles(($event.target as HTMLInputElement).files);($event.target as HTMLInputElement).value=''"/>
          </label>
          <div v-for="f in files" :key="f.id" class="file-row"><span>{{f.file.name}} · {{formatFileSize(f.file.size)}}</span>
            <button type="button" :aria-label="tx('移除文件')" :disabled="generating" @click="removeFile(f.id)"><Trash2 :size="18"/></button></div>
          <details><summary>{{tx('补充资料（选填）')}}</summary>
            <label v-for="field in additionalFields" :key="field[0]">{{tx(field[1])}}<input v-model="form[field[0]]"/></label>
          </details>
          <p v-if="errorMessage" role="alert">{{errorMessage}}</p>
          <p v-else-if="!canSubmit&&!generating" role="status">{{tx(validationErrors[0] || '')}}</p>
          <PatientConsent v-model="hasConsent" />
          <button class="generate" type="submit" :disabled="!hasConsent || !canSubmit">{{generating?tx('正在生成专业报告，请稍候'):tx('生成专业报告')}}</button>
        </form>
      </template>
      <template v-else>
        <section class="mb-6 rounded-lg border border-teal-500/20 bg-slate-900/80 p-6">
          <div class="flex flex-wrap items-start justify-between gap-5">
            <div>
              <div class="mb-3 inline-flex items-center gap-2 rounded-full border border-teal-500/20 bg-teal-500/10 px-3 py-1 text-xs text-teal-300">
                <FileText class="h-3.5 w-3.5" />
                {{ tx('专业评估报告') }}
              </div>
              <h1 class="text-2xl font-bold text-white md:text-3xl">{{ report.title }}</h1>
              <p class="mt-2 text-sm text-slate-400">{{ report.subtitle }}</p>
            </div>
            <div class="text-left md:text-right">
              <div class="text-xs text-slate-500">{{tx('报告编号')}}</div>
              <div class="font-mono text-lg font-semibold text-teal-300">{{ report.id }}</div>
              <div class="mt-1 text-sm text-slate-500">{{ report.date }}</div>
            </div>
          </div>

          <div class="mt-6 grid gap-3 md:grid-cols-4">
            <div class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
              <div class="text-xs text-slate-500">{{tx('患者')}}</div>
              <div class="mt-1 font-semibold text-white">{{ report.patientSnapshot.patient }}</div>
            </div>
            <div class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
              <div class="text-xs text-slate-500">{{tx('诊断状态')}}</div>
              <div class="mt-1 font-semibold text-white">{{ report.patientSnapshot.diagnosisStatus }}</div>
            </div>
            <div class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
              <div class="text-xs text-slate-500">{{tx('资料完整度')}}</div>
              <div class="mt-1 font-semibold text-teal-300">{{ report.patientSnapshot.dataCompleteness }}/100</div>
            </div>
            <div class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
              <div class="text-xs text-slate-500">上传文件</div>
              <div class="mt-1 font-semibold text-white">{{ report.patientSnapshot.uploadedFiles.length }} 个</div>
            </div>
          </div>

          <div v-if="report.patientSnapshot.parsedFiles.length" class="mt-4 rounded-lg border border-slate-800 bg-slate-950/40 p-4">
            <div class="mb-3 text-sm font-semibold text-white">{{tx('资料解析摘要')}}</div>
            <div class="grid gap-3 md:grid-cols-2">
              <div v-for="file in report.patientSnapshot.parsedFiles" :key="file.file" class="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <div class="mb-1 flex items-center justify-between gap-3">
                  <span class="truncate text-sm font-medium text-slate-200">{{ file.file }}</span>
                  <span
                    :class="[
                      'shrink-0 rounded-full px-2 py-0.5 text-[11px]',
                      file.status === 'parsed' ? 'bg-emerald-500/10 text-emerald-300' : file.status === 'partial' ? 'bg-amber-500/10 text-amber-300' : 'bg-slate-800 text-slate-400',
                    ]"
                  >
                    {{ file.status }}
                  </span>
                </div>
                <p class="line-clamp-3 text-xs leading-5 text-slate-400">{{ file.summary }}</p>
              </div>
            </div>
          </div>
        </section>

        <section class="mb-6 grid gap-3 md:grid-cols-3">
          <div v-for="item in report.executiveSummary" :key="item" class="rounded-lg border border-slate-800 bg-slate-900/60 p-4 text-sm leading-6 text-slate-300">
            {{ item }}
          </div>
        </section>

        <section v-if="report.expertMatches?.length" class="unlocked">
          <h2>{{tx('匹配专家')}}</h2>
          <article v-for="expert in report.expertMatches" :key="expert.hospital+expert.name">
            <img v-if="expert.portrait" :src="expert.portrait" alt="" />
            <div><h3>{{expert.name}} · {{expert.title}}</h3>
              <p>{{expert.hospital}} · {{expert.department}}</p>
              <p v-if="expert.focus">{{expert.focus}}</p>
              <div v-for="record in expert.evidence" :key="record.source">
                <a :href="record.source" target="_blank" rel="noopener noreferrer">{{Object.values(record.facts).join(' · ')}} ↗</a>
              </div>
            </div>
          </article>
          <small>{{tx('仅展示已核实的公开记录，具体接诊由医院确认。')}}</small>
        </section>
        <template v-if="professionalLayoutTabs.length">
          <div class="space-y-5">
            <nav class="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-2">
              <button
                v-for="tab in professionalLayoutTabs"
                :key="tab.key"
                :class="[
                  'inline-flex shrink-0 items-center gap-1 rounded-lg border px-3 py-2 text-xs font-medium transition',
                  activeTab === tab.key
                    ? 'border-teal-500/30 bg-teal-500/20 text-teal-300'
                    : 'border-slate-700/30 bg-slate-800/40 text-slate-400 hover:text-slate-200',
                ]"
                :title="`${tab.label}${tab.labelEn ? ' / ' + tab.labelEn : ''}`"
                @click="activeTab = tab.key"
              >
                <component :is="getLayoutIcon(tab.icon)" class="h-3.5 w-3.5" />
                <span>{{ tab.label }}</span>
              </button>
            </nav>

            <div v-if="activeProfessionalLayoutTab" class="-mt-2 flex items-center gap-2 text-xs text-slate-500">
              <ChevronRight class="h-3 w-3" />
              <span class="text-teal-300">{{ activeProfessionalLayoutTab.label }}</span>
              <span v-if="activeProfessionalLayoutTab.labelEn">/</span>
              <span v-if="activeProfessionalLayoutTab.labelEn">{{ activeProfessionalLayoutTab.labelEn }}</span>
            </div>

            <section v-if="activeProfessionalLayoutTab" class="space-y-4">
              <div v-if="activeProfessionalLayoutTab.summary" class="rounded-lg border border-teal-500/20 bg-teal-500/10 p-4 text-sm leading-6 text-teal-100">
                {{ activeProfessionalLayoutTab.summary }}
              </div>

              <article
                v-for="block in activeProfessionalLayoutTab.blocks"
                v-show="hasBlockContent(block)"
                :key="`${activeProfessionalLayoutTab.key}-${block.title}`"
                :class="['rounded-lg border p-4', toneClass(block.tone)]"
              >
                <div class="mb-3">
                  <h3 class="flex items-center gap-2 font-semibold text-white">
                    <component :is="getLayoutIcon(activeProfessionalLayoutTab.icon)" class="h-4 w-4 text-teal-400" />
                    {{ block.title }}
                  </h3>
                  <p v-if="block.titleEn" class="mt-0.5 text-xs text-slate-500">{{ block.titleEn }}</p>
                  <p v-if="block.description" class="mt-2 text-sm leading-6 text-slate-300">{{ block.description }}</p>
                </div>

                <div v-if="block.metrics?.length" class="grid gap-3 md:grid-cols-3">
                  <div
                    v-for="metric in block.metrics"
                    :key="metric.label"
                    :class="['rounded-lg border p-3', toneClass(metric.tone)]"
                  >
                    <div class="text-xs text-slate-500">{{ metric.label }}</div>
                    <div :class="['mt-1 text-lg font-bold', toneTextClass(metric.tone)]">{{ metric.value }}</div>
                    <p v-if="metric.detail" class="mt-2 text-xs leading-5 text-slate-400">{{ metric.detail }}</p>
                  </div>
                </div>

                <div v-if="block.cards?.length" class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  <div
                    v-for="card in block.cards"
                    :key="`${card.title}-${card.subtitle || ''}`"
                    :class="['rounded-lg border p-3', toneClass(card.tone)]"
                  >
                    <div class="mb-2 flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h4 class="text-sm font-semibold text-white">{{ card.title }}</h4>
                        <p v-if="card.subtitle" class="mt-0.5 text-[11px] text-slate-500">{{ card.subtitle }}</p>
                      </div>
                      <span v-if="card.tag" class="rounded-full bg-teal-500/10 px-2 py-0.5 text-[10px] font-medium text-teal-300">{{ card.tag }}</span>
                    </div>
                    <div v-if="card.value" :class="['mb-2 text-sm font-bold', toneTextClass(card.tone)]">{{ card.value }}</div>
                    <p v-if="card.description" class="text-xs leading-5 text-slate-300">{{ card.description }}</p>
                    <p v-if="card.detail" class="mt-2 rounded-lg bg-slate-900/60 p-2 text-[11px] leading-5 text-slate-500">{{ card.detail }}</p>
                  </div>
                </div>

                <div v-if="block.table" class="overflow-x-auto rounded-lg border border-slate-800">
                  <table class="w-full min-w-[720px] text-xs">
                    <thead class="bg-slate-900/80 text-slate-500">
                      <tr>
                        <th v-for="column in block.table.columns" :key="column" class="px-3 py-2 text-left font-medium">{{ column }}</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-800">
                      <tr
                        v-for="(row, rowIndex) in block.table.rows"
                        :key="rowIndex"
                        :class="row.highlight ? 'bg-teal-500/10' : 'hover:bg-slate-900/40'"
                      >
                        <td v-for="(cell, cellIndex) in row.cells" :key="cellIndex" class="px-3 py-2 leading-5 text-slate-300">{{ cell }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div v-if="block.timeline?.length" class="space-y-3">
                  <div v-for="(item, index) in block.timeline" :key="`${item.time}-${item.title}`" class="flex gap-3">
                    <div class="flex shrink-0 flex-col items-center">
                      <div class="flex h-9 w-9 items-center justify-center rounded-full bg-teal-500/20 text-xs font-bold text-teal-300">{{ index + 1 }}</div>
                      <div v-if="index < (block.timeline?.length || 0) - 1" class="my-1 h-full min-h-8 w-px bg-slate-800"></div>
                    </div>
                    <div class="flex-1 rounded-lg border border-slate-800 bg-slate-900/40 p-3">
                      <div class="mb-1 flex flex-wrap items-center justify-between gap-2">
                        <h4 class="text-sm font-semibold text-white">{{ item.title }}</h4>
                        <span class="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-400">{{ item.time }}</span>
                      </div>
                      <p v-if="item.description" class="text-xs leading-5 text-slate-400">{{ item.description }}</p>
                      <ul v-if="item.items?.length" class="mt-2 space-y-1 text-xs leading-5 text-slate-300">
                        <li v-for="task in item.items" :key="task" class="flex gap-2">
                          <CheckCircle class="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-400" />
                          <span>{{ task }}</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <ul v-if="block.items?.length" class="space-y-2 text-sm leading-6 text-slate-300">
                  <li v-for="item in block.items" :key="item" class="flex gap-2">
                    <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400"></span>
                    <span>{{ item }}</span>
                  </li>
                </ul>
              </article>
            </section>
          </div>
        </template>

        <template v-else>
        <nav class="mb-6 flex gap-2 overflow-x-auto border-b border-slate-800 pb-3">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            :class="[
              'inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm transition',
              activeTab === tab.key ? 'bg-teal-500/15 text-teal-300' : 'text-slate-500 hover:bg-slate-900 hover:text-slate-300',
            ]"
            @click="scrollToSection(tab.key)"
          >
            <component :is="tab.icon" class="h-4 w-4" />
            {{ tab.label }}
          </button>
        </nav>

        <section id="section-diagnosis" class="report-panel report-section">
          <h2 class="section-title"><Microscope class="h-5 w-5 text-teal-400" />一、核心诊断结论与资料解读</h2>
          <div class="space-y-4">
            <div class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
              <div class="text-xs text-slate-500">诊断/工作方向</div>
              <p class="mt-2 text-sm leading-7 text-slate-200">{{ report.diagnosticConclusion.finalImpression }}</p>
            </div>
            <div class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
              <div class="text-xs text-slate-500">严重程度解读</div>
              <p class="mt-2 text-sm leading-7 text-slate-200">{{ report.diagnosticConclusion.severityInterpretation }}</p>
            </div>
            <div class="overflow-hidden rounded-lg border border-slate-800 bg-slate-950/40">
              <div class="border-b border-slate-800 px-4 py-3 font-semibold text-white">核心指标解释</div>
              <div class="overflow-x-auto">
                <table class="w-full text-sm">
                  <thead class="bg-slate-900 text-slate-500">
                    <tr>
                      <th class="px-4 py-3 text-left font-medium">指标</th>
                      <th class="px-4 py-3 text-left font-medium">当前信息</th>
                      <th class="px-4 py-3 text-left font-medium">专业解读</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-800">
                    <tr v-for="item in report.diagnosticConclusion.indicatorInterpretations" :key="item.indicator">
                      <td class="px-4 py-3 font-semibold text-slate-200">{{ item.indicator }}</td>
                      <td class="px-4 py-3 text-teal-300">{{ item.value }}</td>
                      <td class="px-4 py-3 leading-6 text-slate-400">{{ item.interpretation }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <ListBlock title="本报告依据" :items="report.diagnosticConclusion.evidenceBasis" />
          </div>
        </section>

        <section id="section-assessment" class="report-panel report-section">
          <h2 class="section-title"><Target class="h-5 w-5 text-teal-400" />二、患者病情综合全面评估</h2>
          <div class="grid gap-4 md:grid-cols-2">
            <div class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
              <div class="text-xs text-slate-500">工作诊断</div>
              <div class="mt-1 text-white">{{ report.clinicalAssessment.workingDiagnosis }}</div>
            </div>
            <div class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
              <div class="text-xs text-slate-500">严重程度</div>
              <div class="mt-1 text-white">{{ report.clinicalAssessment.severity }}</div>
            </div>
          </div>
          <div class="mt-5 grid gap-5 md:grid-cols-2">
            <ListBlock title="关键发现" :items="report.clinicalAssessment.keyFindings" />
            <ListBlock title="关键决策问题" :items="report.clinicalAssessment.decisionQuestions" />
            <ListBlock title="需补充材料" :items="report.clinicalAssessment.missingMaterials" />
            <ListBlock title="风险信号" :items="report.clinicalAssessment.redFlags.length ? report.clinicalAssessment.redFlags : ['当前资料未显示明确急症信号，仍需医生结合检查确认。']" />
          </div>
          <div class="mt-5 overflow-hidden rounded-lg border border-slate-800 bg-slate-950/40">
            <div class="border-b border-slate-800 px-4 py-3 font-semibold text-white">预后/决策参考对比</div>
            <p class="px-4 py-3 text-sm leading-6 text-slate-300">{{ report.prognosisComparison.positioning }}</p>
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead class="bg-slate-900 text-slate-500">
                  <tr>
                    <th class="px-4 py-3 text-left font-medium">指标</th>
                    <th class="px-4 py-3 text-left font-medium">当前风险</th>
                    <th class="px-4 py-3 text-left font-medium">中国方案参考</th>
                    <th class="px-4 py-3 text-left font-medium">说明</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800">
                  <tr v-for="item in report.prognosisComparison.metrics" :key="item.metric">
                    <td class="px-4 py-3 font-semibold text-slate-200">{{ item.metric }}</td>
                    <td class="px-4 py-3 leading-6 text-slate-400">{{ item.currentRisk }}</td>
                    <td class="px-4 py-3 leading-6 text-teal-200">{{ item.chinaReference }}</td>
                    <td class="px-4 py-3 leading-6 text-slate-400">{{ item.note }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="border-t border-slate-800 px-4 py-3 text-sm leading-6 text-slate-300">{{ report.prognosisComparison.conclusion }}</p>
          </div>
        </section>

        <section id="section-pathway" class="report-panel report-section">
          <h2 class="section-title"><Stethoscope class="h-5 w-5 text-teal-400" />三、中国专属标准化治疗路径</h2>
          <p class="mb-5 rounded-lg border border-teal-500/20 bg-teal-500/10 p-4 text-sm leading-6 text-teal-100">{{ report.treatmentPathway.goal }}</p>
          <div class="space-y-4">
            <div v-for="phase in report.treatmentPathway.phases" :key="phase.phase" class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
              <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h3 class="font-semibold text-white">{{ phase.phase }}</h3>
                <span class="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">{{ phase.timeline }}</span>
              </div>
              <ul class="space-y-1.5 text-sm text-slate-300">
                <li v-for="action in phase.actions" :key="action" class="flex gap-2">
                  <CheckCircle class="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                  <span>{{ action }}</span>
                </li>
              </ul>
              <div class="mt-3 text-xs text-slate-500">阶段输出：{{ phase.output }}</div>
            </div>
          </div>
        </section>

        <section id="section-cost" class="report-panel report-section">
          <h2 class="section-title"><DollarSign class="h-5 w-5 text-teal-400" />四、来华就医全套费用明细</h2>
          <p class="mb-4 rounded-lg border border-amber-500/20 bg-amber-500/10 p-4 text-sm leading-6 text-amber-100">{{ report.costBreakdown.currencyNote }}</p>
          <div class="space-y-5">
            <CostTable :category="report.costBreakdown.medical" />
            <CostTable :category="report.costBreakdown.services" />
            <CostTable :category="report.costBreakdown.living" />
          </div>
          <div class="mt-5 rounded-lg border border-teal-500/20 bg-teal-500/10 p-5">
            <div class="text-sm text-teal-200">综合预估总费用</div>
            <div class="mt-1 text-2xl font-bold text-white">{{ report.costBreakdown.grandTotal }}</div>
            <p class="mt-2 text-sm leading-6 text-teal-100">{{ report.costBreakdown.volatilityNote }}</p>
          </div>
        </section>

        <section id="section-technology" class="report-panel report-section">
          <h2 class="section-title"><Sparkles class="h-5 w-5 text-teal-400" />五、中国前沿技术与服务优势</h2>
          <div class="grid gap-4 md:grid-cols-3">
            <div v-for="item in report.technologyAdvantages" :key="item.technology" class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
              <div class="mb-2 flex items-center gap-2 font-semibold text-white">
                <Landmark class="h-4 w-4 text-teal-400" />
                {{ item.technology }}
              </div>
              <p class="text-sm leading-6 text-slate-300">{{ item.value }}</p>
              <p class="mt-3 rounded-lg bg-slate-900 p-3 text-xs leading-5 text-slate-400">{{ item.applicability }}</p>
            </div>
          </div>
        </section>

        <section id="section-countries" class="report-panel report-section">
          <h2 class="section-title"><Globe class="h-5 w-5 text-teal-400" />六、全球国家诊疗方案对比</h2>
          <div class="space-y-3">
            <div
              v-for="country in report.countryComparison"
              :key="country.country"
              :class="['rounded-lg border p-4', country.recommended ? 'border-teal-500/30 bg-teal-500/10' : 'border-slate-800 bg-slate-950/40']"
            >
              <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-2 font-semibold text-white"><span>{{ country.flag }}</span>{{ country.country }}</div>
                <div class="text-sm text-teal-300">匹配度 {{ country.fitScore }}/100</div>
              </div>
              <div class="grid gap-3 text-sm md:grid-cols-2">
                <div><span class="text-slate-500">费用：</span>{{ country.cost }}</div>
                <div><span class="text-slate-500">等待：</span>{{ country.waitTime }}</div>
                <div><span class="text-slate-500">优势：</span>{{ country.strengths }}</div>
                <div><span class="text-slate-500">限制：</span>{{ country.limitations }}</div>
              </div>
            </div>
          </div>
        </section>

        <section id="section-hospitals" class="report-panel report-section">
          <h2 class="section-title"><Hospital class="h-5 w-5 text-teal-400" />{{ hospitalSectionTitle }}</h2>
          <div :class="hospitalGridClass">
            <div v-for="hospital in report.hospitalRecommendations" :key="hospital.hospital" class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
              <div class="mb-2 text-xs text-teal-300">{{ hospital.city }} · {{ hospital.department }}</div>
              <h3 class="font-semibold text-white">{{ hospital.hospital }}</h3>
              <div class="mt-2 text-sm text-slate-300">{{ hospital.whyFit }}</div>
              <div class="mt-3 rounded-lg bg-slate-900 p-3 text-xs leading-5 text-slate-400">{{ hospital.preparation }}</div>
              <div class="mt-3 text-sm text-teal-300">{{ hospitalMatchText(hospital.matchScore) }}</div>
            </div>
          </div>
        </section>

        <section id="section-itinerary" class="report-panel report-section">
          <h2 class="section-title"><Calendar class="h-5 w-5 text-teal-400" />八、外籍患者来华全程行程与服务</h2>
          <div class="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
            <div class="space-y-3">
              <div v-for="item in report.itinerary" :key="item.dayRange" class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
                <div class="mb-2 flex items-center justify-between gap-3">
                  <h3 class="font-semibold text-white">{{ item.stage }}</h3>
                  <span class="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">{{ item.dayRange }}</span>
                </div>
                <ul class="space-y-1.5 text-sm text-slate-300">
                  <li v-for="task in item.tasks" :key="task">· {{ task }}</li>
                </ul>
              </div>
            </div>
            <div class="space-y-3">
              <div v-for="service in report.servicePlan" :key="service.service" class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
                <div class="mb-1 flex items-center gap-2 font-semibold text-white">
                  <Users class="h-4 w-4 text-teal-400" />
                  {{ service.service }}
                </div>
                <p class="text-sm leading-6 text-slate-300">{{ service.value }}</p>
              </div>
            </div>
          </div>
          <div class="mt-5 rounded-lg border border-slate-800 bg-slate-950/40 p-4">
            <h3 class="mb-3 font-semibold text-white">支付与保险保障</h3>
            <ul class="space-y-2 text-sm leading-6 text-slate-300">
              <li v-for="item in report.paymentAndInsurance" :key="item" class="flex gap-2">
                <CheckCircle class="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>
        </section>

        <section id="section-next" class="report-panel report-section">
          <h2 class="section-title"><ShieldAlert class="h-5 w-5 text-teal-400" />九、病情风险提示与下一步就诊流程</h2>
          <div class="grid gap-5 md:grid-cols-2">
            <ListBlock title="风险与免责声明" :items="report.risksAndDisclaimers" />
            <ListBlock title="下一步行动" :items="report.nextSteps" />
            <ListBlock v-if="report.qualityFlags.length" class="md:col-span-2" title="质量提示" :items="report.qualityFlags" />
          </div>
        </section>
        </template>

        <a :href="whatsappHref" target="_blank" rel="noopener noreferrer" class="mt-8 inline-block rounded-xl bg-green-700 py-3 px-6 text-white">WhatsApp · {{tx('人工咨询')}}</a>
      </template>
    </div>
  </div>
</template>

<script lang="ts">
import type { PropType } from 'vue'
import type { ProfessionalCostCategory } from '@/services/reportSubmissions'

export default {
  components: {
    ListBlock: {
      props: {
        title: { type: String, required: true },
        items: { type: Array as PropType<string[]>, required: true },
      },
      template: `
        <div class="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
          <h3 class="mb-3 font-semibold text-white">{{ title }}</h3>
          <ul class="space-y-2 text-sm leading-6 text-slate-300">
            <li v-for="item in items" :key="item" class="flex gap-2">
              <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400"></span>
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>
      `,
    },
    CostTable: {
      props: {
        category: { type: Object as PropType<ProfessionalCostCategory>, required: true },
      },
      template: `
        <div class="overflow-hidden rounded-lg border border-slate-800 bg-slate-950/40">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
            <h3 class="font-semibold text-white">{{ category.title }}</h3>
            <span class="text-sm font-semibold text-teal-300">{{ category.total }}</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-slate-900 text-slate-500">
                <tr>
                  <th class="px-4 py-3 text-left font-medium">项目</th>
                  <th class="px-4 py-3 text-left font-medium">费用</th>
                  <th class="px-4 py-3 text-left font-medium">说明</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800">
                <tr v-for="item in category.items" :key="item.item">
                  <td class="px-4 py-3 text-slate-200">{{ item.item }}</td>
                  <td class="whitespace-nowrap px-4 py-3 font-semibold text-teal-300">{{ item.cost }}</td>
                  <td class="px-4 py-3 text-slate-400">{{ item.note }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      `,
    },
  },
}
</script>

<style scoped>
.paid-upload{margin:0 auto 64px;max-width:680px;padding:clamp(16px,4vw,38px);background:white;border:1px solid #e0eaf1;border-radius:20px;box-shadow:0 6px 26px #112b4310;line-height:1.6}
.paid-upload h1{font-size:26px;font-weight:bold;margin:12px 0;color:#12365b}
.paid-upload p{color:#4c6074;margin:12px 0;font-size:14px}
.paid-upload label,.paid-upload summary{font-weight:600;display:block;margin:18px 0;cursor:pointer}
.paid-upload summary{display:list-item}
.paid-upload input,.paid-upload textarea{width:100%;padding:12px;font-weight:400;border:1px solid #d5e1ec;border-radius:8px;margin-top:8px}
.paid-upload .drop{border:1px dashed #658eaa;background:#f4f9ff;border-radius:12px;text-align:center;padding:18px;position:relative;color:#123c67}
.paid-upload .drop svg{margin:0 auto 8px}.paid-upload small{display:block;font-weight:400}
.drop input{position:absolute;inset:0;opacity:0;height:100%;cursor:pointer}.drop:focus-within{outline:2px solid #13589a}
.paid-upload .verified,.file-row{display:flex;gap:8px;align-items:center;color:#087867;overflow-wrap:anywhere}
.file-row{justify-content:space-between}.file-row button{padding:10px}
.paid-upload .generate{width:100%;background:#113e67;border-radius:10px;padding:14px;color:white;font-weight:bold}.generate:disabled{opacity:.55}
.paid-upload [role=alert]{color:#a43e11}
.unlocked{border-radius:14px;background:#12263a;color:#deebff;padding:22px;margin:24px 0;overflow-wrap:anywhere}
.unlocked h2,.unlocked h3{font-weight:700;color:white;font-size:18px}
.unlocked article{display:flex;gap:16px;align-items:flex-start;padding:16px 0;border-bottom:1px solid #ffffff25;margin-bottom:12px}
.unlocked img{max-width:85px;border-radius:8px}.unlocked a{color:#68e5d3;text-decoration:underline}

.field {
  width: 100%;
  border-radius: 0.75rem;
  border: 1px solid rgba(51, 65, 85, 0.9);
  background: rgba(15, 23, 42, 0.72);
  padding: 0.75rem 1rem;
  color: white;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.field:focus {
  border-color: rgba(20, 184, 166, 0.72);
  box-shadow: 0 0 0 1px rgba(20, 184, 166, 0.18);
}

.field::placeholder {
  color: rgb(100, 116, 139);
}

.report-panel {
  border: 1px solid rgb(30, 41, 59);
  border-radius: 1rem;
  background: rgba(15, 23, 42, 0.74);
  padding: 1.25rem;
}

.report-section {
  scroll-margin-top: 1rem;
  margin-bottom: 1.5rem;
}

.section-title {
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.125rem;
  font-weight: 700;
  color: white;
}

.professional-report-page {
  background: #061725;
}

.professional-report-page > div {
  padding-top: clamp(32px, 5vw, 72px);
  padding-bottom: clamp(56px, 7vw, 112px);
}

.professional-report-page .field {
  min-height: 48px;
}

.professional-report-page button:focus-visible,
.professional-report-page a:focus-visible,
.professional-report-page label:has(input:focus-visible),
.professional-report-page label:has(select:focus-visible),
.professional-report-page label:has(textarea:focus-visible) {
  outline: 2px solid rgba(45, 212, 191, .84);
  outline-offset: 3px;
}

@media (max-width: 640px) {
  .professional-report-page > div {
    padding-top: 24px;
    padding-bottom: 64px;
  }
}
</style>
