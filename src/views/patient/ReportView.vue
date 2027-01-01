<script setup lang="ts">
import PatientConsent from '@/components/common/PatientConsent.vue'
import { infoText } from '@/i18n/patientInfo'
const hasConsent = ref(false)
import { useSiteCopy } from '@/i18n/siteCopy'
import { isValidReportPhone } from '@/utils/reportContact'
import FreeReportResult from '@/components/common/FreeReportResult.vue'
const { tx } = useSiteCopy()

import { publicContacts, siteCopyright } from '@/data/publicContacts'
import { useWhatsAppContact, useWhatsAppTopic } from '@/composables/useWhatsAppContact'
const { whatsappHref } = useWhatsAppContact('footer-report')
import { ref, reactive, computed, nextTick, onMounted, onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave, useRoute } from 'vue-router'
import { ensurePatientLocale } from '@/i18n'
import { resolveLocale, type Locale } from '@/i18n/languages'
import axios from 'axios'
import {
  ArrowRight,
  Check,
  Loader2,
  ChevronDown,
  AlertTriangle,
  Search,
  CheckCircle,
  X,
  Star,
  Shield,
  DollarSign,
  FileText,
  Stethoscope,
  User,
  Globe,
  HeartPulse,
  Building2,
  BookOpen,
  BarChart3,
  Lock,
  Sparkles,
} from 'lucide-vue-next'
import { useAppVersion } from '@/composables/useAppVersion'
import { reportTopics, topics, birthAge, intakeSummary, topicPurpose } from '@/services/reportIntake'
import { reportAccount, readReportJob, saveReportJob, followReportJob, type ReportJob, type ReportStep, portalLogout, createReportSubmission, getReportSubmission, type GeneratedReport } from '@/services/reportSubmissions'
import { channelReferral } from '@/utils/channelReferral'

const { locale } = useI18n()
const route = useRoute()
const say=(zh:string,en:string)=>locale.value==='zh'?zh:en
const historyFields=reactive({age:'',stage:'',therapy:'',pathology:''})
const job=ref<ReportJob>()
const currentAccount=ref('')
let controller=new AbortController()
const age=computed(()=>form.dateOfBirth?birthAge(form.dateOfBirth):historyFields.age)
const accountLabel=computed(()=>currentAccount.value.replace(/^(.).+(@.*)$/,'$1***$2'))
const focusOptions=computed(()=>purposeOptions.filter(o=>!topics.has(o.value)))
const historyText=computed(()=>intakeSummary(form.visitPurpose,form.chiefComplaint,{...historyFields,age:age.value},locale.value==='zh'))
const invalidate=()=>{
  controller.abort()
  controller=new AbortController()
  saveReportJob()
  currentAccount.value=''
  resetWizard()
  generating.value=false
}
function onAccountChange(e:StorageEvent){
  if(e.key==='univadoc.signOut')invalidate()
}
async function refreshIdentity(){
  if(generating.value)return
  const token=controller.signal
  const email=await reportAccount().catch(()=>undefined)
  if(email===undefined || token.aborted || generating.value)return
  if(showReport.value && currentAccount.value && email!==currentAccount.value)invalidate()
  currentAccount.value=email
}
const { checkForUpdate } = useAppVersion()

const defaultSelectedRegions = ['north_america', 'europe', 'southeast_asia', 'japan_korea']
const selectedRegions = ref<string[]>([...defaultSelectedRegions])
const selectedInsurance = ref<number | null>(null)
const progress=ref<ReportStep>('preparing')
const progressMessage=computed(()=>({
  preparing:say('正在整理你提供的资料。','Organising the information you provided.'),
  planning:say('正在核对就医方案、医院和费用。','Checking care options, hospitals and costs.'),
  writing:say('正在整理就诊步骤和常见问题。','Putting together the visit plan and answers to your questions.'),
  checking:say('正在做最后核对。','Completing the final checks.'),
})[progress.value])
const generating = ref(false)
const showReport = ref(false)
const submissionError = ref('')
const submissionErrorTone = ref<'error' | 'warning'>('error')
const submissionNo = ref('')
const generatedReport = ref<GeneratedReport | null>(null)
const showProSampleReport = ref(false)
const activeProSampleTab = ref('pathology')

const generatingLeaveMessage = '报告正在生成中，离开页面可能导致本次生成中断，确定要离开吗？'

const handleBeforeUnload = (event: BeforeUnloadEvent) => {
  if (!generating.value || job.value) return
  event.preventDefault()
  event.returnValue = ''
}

onMounted(() => {
  window.addEventListener('beforeunload', handleBeforeUnload)
  window.addEventListener('storage',onAccountChange)
  window.addEventListener('focus',refreshIdentity)
  void refreshIdentity()
})

onBeforeUnmount(() => {
  controller.abort()
  window.removeEventListener('storage',onAccountChange)
  window.removeEventListener('focus',refreshIdentity)
  window.removeEventListener('beforeunload', handleBeforeUnload)
})

onBeforeRouteLeave(() => {
  if (!generating.value || job.value) return true
  return window.confirm(tx(generatingLeaveMessage))
})

// 基础信息表单
const form = reactive({
  fullName: '',
  gender: '',
  dateOfBirth: '',
  nationality: '',
  idType: '',
  idNumber: '',
  phone: '',
  email: '',
  city: '',
  preferredLanguage: '',
  visitPurpose: '',
  careNeed: '',
  careNeedOther: '',
  expectedTreatmentTime: '',
  chiefComplaint: '',
})
useWhatsAppTopic(computed(() => topicPurpose(form.visitPurpose)))

type FormField = keyof typeof form
type SupportedLocale = 'zh' | 'en' | 'id' | 'ru' | 'mn'
type LocalizedText = Record<SupportedLocale, string>
const supportedLocales: SupportedLocale[] = ['zh', 'en', 'id', 'ru', 'mn']
const activeLocale = computed<SupportedLocale>(() => {
  return supportedLocales.includes(locale.value as SupportedLocale) ? locale.value as SupportedLocale : 'zh'
})
const localText = {
  other: { zh: '其他', en: 'Other', id: 'Lainnya', ru: 'Другое', mn: 'Бусад' },
  selectLanguage: { zh: '请选择首选语言', en: 'Select preferred language', id: 'Pilih bahasa utama', ru: 'Выберите предпочтительный язык', mn: 'Үндсэн хэлээ сонгоно уу' },
  selectPurpose: { zh: '请选择就医目的', en: 'Select medical purpose', id: 'Pilih tujuan medis', ru: 'Выберите цель лечения', mn: 'Эмчилгээний зорилгоо сонгоно уу' },
  year: { zh: '年', en: 'Year', id: 'Tahun', ru: 'Год', mn: 'Жил' },
  month: { zh: '月', en: 'Month', id: 'Bulan', ru: 'Месяц', mn: 'Сар' },
  day: { zh: '日', en: 'Day', id: 'Hari', ru: 'День', mn: 'Өдөр' },
  regionHint: {
    zh: '至少选择一个希望对比的地区，系统会默认加入中国方案作为基准。',
    en: 'Select at least one region for comparison. China will be included as the default baseline.',
    id: 'Pilih minimal satu wilayah untuk dibandingkan. China akan disertakan sebagai acuan utama.',
    ru: 'Выберите хотя бы один регион для сравнения. Китай будет добавлен как базовый вариант.',
    mn: 'Харьцуулах дор хаяж нэг бүсийг сонгоно уу. Хятад улс үндсэн жишиг болгон орно.',
  },
  regionError: { zh: '请至少选择一个国家/地区', en: 'Select at least one country/region', id: 'Pilih minimal satu negara/wilayah', ru: 'Выберите хотя бы одну страну/регион', mn: 'Дор хаяж нэг улс/бүс сонгоно уу' },
  confirmTitle: { zh: '准备生成您的预审报告', en: 'Ready to Generate Your Pre-assessment Report', id: 'Siap Membuat Laporan Pra-asesmen Anda', ru: 'Готово к созданию предварительного отчета', mn: 'Урьдчилсан үнэлгээний тайлан үүсгэхэд бэлэн' },
  confirmPrefix: { zh: '基于您提供的', en: 'Based on your', id: 'Berdasarkan informasi', ru: 'На основе указанной цели', mn: 'Таны оруулсан' },
  confirmMiddle: { zh: '就医信息，我们将对比', en: 'information, we will compare', id: 'Anda, kami akan membandingkan', ru: 'мы сравним', mn: 'мэдээлэлд үндэслэн бид' },
  confirmSuffix: { zh: '与中国就医方案', en: 'with medical options in China', id: 'dengan opsi perawatan di China', ru: 'с вариантами лечения в Китае', mn: 'болон Хятадын эмчилгээний хувилбарыг харьцуулна' },
  selectedRegionsFallback: { zh: '所选地区', en: 'selected regions', id: 'wilayah yang dipilih', ru: 'выбранные регионы', mn: 'сонгосон бүсүүд' },
  globalDestinations: { zh: '全球主要医疗目的地', en: 'Major global medical destinations', id: 'Destinasi medis global utama', ru: 'Ключевые мировые медицинские направления', mn: 'Дэлхийн гол эмчилгээний чиглэлүүд' },
  coreNeed: { zh: '核心诉求', en: 'Primary Need', id: 'Kebutuhan Utama', ru: 'Основной запрос', mn: 'Гол хэрэгцээ' },
  compareRegions: { zh: '对比地区', en: 'Comparison Regions', id: 'Wilayah Perbandingan', ru: 'Регионы сравнения', mn: 'Харьцуулах бүсүүд' },
  costItem: { zh: '费用项目', en: 'Cost Item', id: 'Komponen Biaya', ru: 'Статья расходов', mn: 'Зардлын зүйл' },
  estimatedCost: { zh: '预估费用', en: 'Estimated Cost', id: 'Estimasi Biaya', ru: 'Ориентировочная стоимость', mn: 'Тооцоолсон зардал' },
  popular: { zh: '最受欢迎', en: 'Most Popular', id: 'Paling Populer', ru: 'Самый популярный', mn: 'Хамгийн түгээмэл' },
  choosePackage: { zh: '选择此套餐', en: 'Choose Package', id: 'Pilih Paket Ini', ru: 'Выбрать пакет', mn: 'Энэ багцыг сонгох' },
  highlights: { zh: '专业版核心亮点', en: 'Pro Edition Highlights', id: 'Keunggulan Edisi Pro', ru: 'Ключевые преимущества Pro', mn: 'Pro хувилбарын онцлох зүйлс' },
  contactHint: { zh: '对报告有疑问？我们的医学顾问随时为您解答', en: 'Questions about the report? Our medical advisors are ready to help.', id: 'Ada pertanyaan tentang laporan? Konsultan medis kami siap membantu.', ru: 'Есть вопросы по отчету? Наши медицинские консультанты готовы помочь.', mn: 'Тайлангийн талаар асуулт байна уу? Манай эмнэлгийн зөвлөхүүд туслахад бэлэн.' },
  submitFailed: {
    zh: '信息提交失败，请稍后重试。',
    en: 'Failed to submit your information. Please try again later.',
    id: 'Gagal mengirim informasi. Silakan coba lagi nanti.',
    ru: 'Не удалось отправить информацию. Попробуйте позже.',
    mn: 'Мэдээлэл илгээхэд алдаа гарлаа. Дараа дахин оролдоно уу.',
  },
  validation: {
    passport: { zh: '护照号码通常为6-18位字母或数字', en: 'Passport number is usually 6-18 letters or digits', id: 'Nomor paspor biasanya 6-18 huruf atau angka', ru: 'Номер паспорта обычно содержит 6-18 букв или цифр', mn: 'Паспортын дугаар ихэвчлэн 6-18 үсэг эсвэл тооноос бүрдэнэ' },
    idCard: { zh: '请输入18位有效身份证号码', en: 'Enter a valid 18-digit national ID number', id: 'Masukkan nomor identitas nasional 18 digit yang valid', ru: 'Введите действительный 18-значный номер удостоверения личности', mn: '18 оронтой хүчинтэй иргэний үнэмлэхийн дугаар оруулна уу' },
    otherId: { zh: '请输入4-40位有效证件号码，可含字母、数字、空格、-、/、.', en: 'Enter a valid 4-40 character ID number. Letters, digits, spaces, -, /, . are allowed.', id: 'Masukkan nomor dokumen 4-40 karakter. Huruf, angka, spasi, -, /, . diperbolehkan.', ru: 'Введите номер документа длиной 4-40 символов. Допустимы буквы, цифры, пробелы, -, /, .', mn: '4-40 тэмдэгтийн хүчинтэй баримтын дугаар оруулна уу. Үсэг, тоо, зай, -, /, . ашиглаж болно.' },
    fullName: { zh: '请输入至少2个字符的姓名', en: 'Enter a name with at least 2 characters', id: 'Masukkan nama minimal 2 karakter', ru: 'Введите имя минимум из 2 символов', mn: 'Дор хаяж 2 тэмдэгттэй нэр оруулна уу' },
    gender: { zh: '请选择性别', en: 'Select gender', id: 'Pilih jenis kelamin', ru: 'Выберите пол', mn: 'Хүйсээ сонгоно уу' },
    dateOfBirth: { zh: '请选择有效出生日期', en: 'Select a valid date of birth', id: 'Pilih tanggal lahir yang valid', ru: 'Выберите действительную дату рождения', mn: 'Хүчинтэй төрсөн огноо сонгоно уу' },
    nationality: { zh: '请选择国籍', en: 'Select nationality', id: 'Pilih kewarganegaraan', ru: 'Выберите гражданство', mn: 'Иргэншлээ сонгоно уу' },
    phone: { zh: '请输入有效手机号，建议包含国家/地区区号', en: 'Enter a valid phone number, preferably with country/region code', id: 'Masukkan nomor telepon yang valid, sebaiknya dengan kode negara/wilayah', ru: 'Введите действительный номер телефона, желательно с кодом страны/региона', mn: 'Улс/бүсийн кодтой хүчинтэй утасны дугаар оруулна уу' },
    email: { zh: '请输入有效邮箱地址', en: 'Enter a valid email address', id: 'Masukkan alamat email yang valid', ru: 'Введите действительный адрес электронной почты', mn: 'Хүчинтэй имэйл хаяг оруулна уу' },
    city: { zh: '请输入常住城市', en: 'Enter your city of residence', id: 'Masukkan kota tempat tinggal', ru: 'Введите город проживания', mn: 'Оршин суугаа хотоо оруулна уу' },
    preferredLanguage: { zh: '请选择首选语言', en: 'Select preferred language', id: 'Pilih bahasa utama', ru: 'Выберите предпочтительный язык', mn: 'Үндсэн хэлээ сонгоно уу' },
    visitPurpose: { zh: '请选择就医目的', en: 'Select medical purpose', id: 'Pilih tujuan medis', ru: 'Выберите цель лечения', mn: 'Эмчилгээний зорилгоо сонгоно уу' },
    careNeed: { zh: '请选择就医诉求', en: 'Select care need', id: 'Pilih kebutuhan perawatan', ru: 'Выберите запрос на лечение', mn: 'Эмчилгээний хэрэгцээгээ сонгоно уу' },
    careNeedOther: { zh: '请补充说明其他就医诉求', en: 'Describe your other care need', id: 'Jelaskan kebutuhan lain', ru: 'Опишите другой запрос', mn: 'Бусад хэрэгцээгээ тайлбарлана уу' },
    expectedTreatmentTime: { zh: '请选择期望治疗时间', en: 'Select expected treatment timing', id: 'Pilih waktu perawatan yang diharapkan', ru: 'Выберите желаемые сроки лечения', mn: 'Хүсэж буй эмчилгээний хугацаагаа сонгоно уу' },
    chiefComplaint: { zh: '请至少填写6个字，便于生成更准确的预审报告', en: 'Enter at least 6 characters so we can generate a more accurate pre-assessment report', id: 'Masukkan minimal 6 karakter agar laporan pra-asesmen lebih akurat', ru: 'Введите не менее 6 символов для более точного предварительного отчета', mn: 'Илүү нарийвчилсан урьдчилсан тайлан гаргахын тулд дор хаяж 6 тэмдэгт оруулна уу' },
  },
} satisfies Record<string, LocalizedText | Record<string, LocalizedText>>

// UI localization is independent of the report language sent to the existing
// generation API. In particular, never machine-translate a generated diagnosis.
const lt = (entry: LocalizedText) => {
  const translated = tx(entry.zh)
  return locale.value === 'zh' || translated !== entry.zh || ['ms','pt'].includes(locale.value)
    ? translated : entry[activeLocale.value] || entry.zh
}

// The stored language owns both the generated text and the report's UI.
const reportLocale = ref<Locale>()
async function prepareReportLocale(language: string) {
  const saved = resolveLocale(language)
  if (!saved) throw new Error('Missing or unsupported report language')
  await ensurePatientLocale(saved, 'report')
  reportLocale.value = saved
}
const accountIssue = ref<'EMAIL_MISMATCH' | 'ACCOUNT_UNAVAILABLE'>()
const reportMessages = computed(() => {
  return {
    email: tx('填写的邮箱与当前账号不一致。请改用当前账号邮箱，或退出后用所填邮箱重新提交。'),
    unavailable: tx('当前账号不可用，请退出后重试。'),
    logout: tx('退出登录并保留表单'),
  }
})
async function signOutKeepingForm() {
  if (generating.value) return
  generating.value = true
  try {
    await portalLogout()
    currentAccount.value=''
    job.value=undefined
    accountIssue.value = undefined
    submissionError.value = ''
  } catch {
    accountIssue.value = undefined
    submissionError.value = lt(localText.submitFailed)
  } finally {
    generating.value = false
  }
}
const touched = reactive<Record<FormField, boolean>>({
  fullName: false,
  gender: false,
  dateOfBirth: false,
  nationality: false,
  idType: false,
  idNumber: false,
  phone: false,
  email: false,
  city: false,
  preferredLanguage: false,
  visitPurpose: false,
  careNeed: false,
  careNeedOther: false,
  expectedTreatmentTime: false,
  chiefComplaint: false,
})
const submitAttempted = ref(false)

// The Chinese catalogue uses source text verbatim. Legacy bilingual option
// keys still identify the four translations, but only one label is displayed.
const optionText = (value: string) =>
  locale.value === 'zh' ? value.replace(/^.*?\s+\/\s+(?=[\u3400-\u9fff])/, '') : tx(value)
const languageCodes = ['english', 'chinese', 'japanese', 'korean', 'russian']
const purposeOptions = [
  { value: 'breast_cancer', display: 'Breast Cancer / 乳腺癌', label: { zh: '乳腺癌', en: 'Breast Cancer', id: 'Breast Cancer', ru: 'Breast Cancer', mn: 'Breast Cancer' } },
  { value: 'lung_cancer', display: 'Lung Cancer / 肺癌', label: { zh: '肺癌', en: 'Lung Cancer', id: 'Lung Cancer', ru: 'Lung Cancer', mn: 'Lung Cancer' } },
  { value: 'nasopharyngeal_cancer', display: 'Nasopharyngeal Cancer / 鼻咽癌', label: { zh: '鼻咽癌', en: 'Nasopharyngeal Cancer', id: 'Nasopharyngeal Cancer', ru: 'Nasopharyngeal Cancer', mn: 'Nasopharyngeal Cancer' } },
  { value: 'liver_cancer', display: 'Liver Cancer / 肝癌', label: { zh: '肝癌', en: 'Liver Cancer', id: 'Liver Cancer', ru: 'Liver Cancer', mn: 'Liver Cancer' } },
  { value: 'cardiovascular_tumor', display: 'Cardiovascular Tumor / 心血管肿瘤', label: { zh: '心血管肿瘤', en: 'Cardiovascular Tumor', id: 'Cardiovascular Tumor', ru: 'Cardiovascular Tumor', mn: 'Cardiovascular Tumor' } },
  { value: 'neurosurgery', display: 'Neurosurgery / 神经外科', label: { zh: '神经外科', en: 'Neurosurgery', id: 'Neurosurgery', ru: 'Neurosurgery', mn: 'Neurosurgery' } },
  { value: 'spine_surgery', display: 'Spine Surgery / 脊柱外科', label: { zh: '脊柱外科', en: 'Spine Surgery', id: 'Spine Surgery', ru: 'Spine Surgery', mn: 'Spine Surgery' } },
  { value: 'cardiology_cardiothoracic', display: 'Cardiology & Cardiothoracic / 心内科与心胸外科', label: { zh: '心内科与心胸外科', en: 'Cardiology & Cardiothoracic', id: 'Cardiology & Cardiothoracic', ru: 'Cardiology & Cardiothoracic', mn: 'Cardiology & Cardiothoracic' } },
  { value: 'endocrinology_metabolism', display: 'Endocrinology & Metabolism / 内分泌与代谢科', label: { zh: '内分泌与代谢科', en: 'Endocrinology & Metabolism', id: 'Endocrinology & Metabolism', ru: 'Endocrinology & Metabolism', mn: 'Endocrinology & Metabolism' } },
  { value: 'dental', display: 'Dental / 口腔牙科', label: { zh: '口腔牙科', en: 'Dental', id: 'Dental', ru: 'Dental', mn: 'Dental' } },
  { value: 'checkup', display: 'Health Checkup / 健康体检', label: { zh: '健康体检', en: 'Health Checkup', id: 'Health Checkup', ru: 'Health Checkup', mn: 'Health Checkup' } },
  { value: 'other', display: 'Other / Diagnosis Unclear / 其他/诊断未明', label: { zh: '其他/诊断未明', en: 'Other / Diagnosis Unclear', id: 'Other / Diagnosis Unclear', ru: 'Other / Diagnosis Unclear', mn: 'Other / Diagnosis Unclear' } },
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

const visitPurposeAliases: Record<string, string> = {
  heart_surgery: 'cardiology_cardiothoracic',
  orthopedic: 'spine_surgery',
  checkup: 'premium_checkup',
}

const insuranceOptions = ['Aetna (美国)', 'Cigna Global (美国)', 'Bupa (英国)', 'Allianz Care (德国)', 'AXA PPP (法国)', 'AIA (亚太)', 'Prudential (英国)', '新加坡MediShield', '澳大利亚Medicare', '无保险/自费'].map(name=>({name}))
const selectedInsuranceOption=computed(()=>selectedInsurance.value===null?null:insuranceOptions[selectedInsurance.value])
const insuranceQuestions=computed(()=>[
  [say('治疗地点','Location'),say('是否保障在中国的计划性就医','Is planned care in China covered?')],
  [say('医院与科室','Provider'),say('院区及国际部是否在网络内','Are the campus and international clinic in network?')],
  [say('门诊与住院','Care setting'),say('检查、手术和用药各自的限额','What limits apply to tests, surgery and medication?')],
  [say('治疗前审批','Prior approval'),say('哪些项目要先获书面批准','Which services need prior written approval?')],
  [say('个人负担','Out of pocket'),say('免赔额和个人分担比例','What are the deductible and your share?')],
  [say('结算方式','Billing'),say('可否直付或需要先垫付','Is direct billing available or do you pay first?')],
])

const reportPreviewItems = computed(()=>[
  { title: say('不同地区的就医费用','Costs by destination'), desc: say('对比所选地区同类服务的自费预算','Compare self-pay costs for comparable services in your chosen regions'), icon: Globe },
  { title: '技术对比', desc: '先进的医疗设备与技术的可用性', icon: Stethoscope },
  { title: say('治疗目标','Treatment goals'), desc: say('了解治疗选择及影响预后的因素','Explore treatment options and factors affecting prognosis'), icon: Star },
  { title: '来华就医可行性评估', desc: '医疗旅游的可行性及需求评估', icon: FileText },
  { title: '医院推荐详情', desc: say('了解医院的诊疗方向和就诊安排','See clinical services and visit arrangements'), icon: Building2 },
  { title: '医院专家推荐', desc: say('了解适合咨询的科室和团队，专业版可进一步查看医生信息','Find the right specialty and team. Doctor profiles are available in the professional report'), icon: Shield },
  { title: '下一步行动建议', desc: '行动计划及升级至专业版的建议', icon: ArrowRight },
  { title: '专业版升级', desc: '获取您的个性化精准评估报告', icon: Sparkles },
])

const proSampleTabs = [
  { key: 'pathology', label: '核心病理诊断', asset: '/images/figma/report/pro-tab-pathology.svg', nodeId: '43:6206' },
  { key: 'assessment', label: '病情综合评估', asset: '/images/figma/report/pro-tab-assessment.svg', nodeId: '43:6215' },
  { key: 'treatment', label: '治疗路径方案', asset: '/images/figma/report/pro-tab-treatment.svg', nodeId: '43:6219' },
  { key: 'cost', label: '费用明细', asset: '/images/figma/report/pro-tab-cost.svg', nodeId: '43:6227' },
  { key: 'technology', label: '前沿新技术新药物', asset: '/images/figma/report/pro-tab-technology.svg', nodeId: '43:6232' },
  { key: 'countries', label: '全球该疾病费用对比', asset: '/images/figma/report/pro-tab-countries.svg', nodeId: '43:6238' },
  { key: 'journey', label: '21天行程规划', asset: '/images/figma/report/pro-tab-journey.svg', nodeId: '43:6244' },
  { key: 'cases', label: '相似患者案例', asset: '/images/figma/report/pro-tab-cases.svg', nodeId: '43:6251' },
  { key: 'experts', label: '专家推荐TOP10', asset: '/images/figma/report/pro-tab-experts.svg', nodeId: '43:6258' },
  { key: 'service', label: '专属服务包', asset: '/images/figma/report/pro-tab-service.svg', nodeId: '43:6266' },
  { key: 'risk', label: '风险与预后', asset: '/images/figma/report/pro-tab-risk.svg', nodeId: '43:6271' },
  { key: 'hospitals', label: '推荐医院Top3', asset: '/images/figma/report/pro-tab-hospitals.svg', nodeId: '43:6277' },
  { key: 'process', label: '就诊流程', asset: '/images/figma/report/pro-tab-process.svg', nodeId: '43:6285' },
]

const activeProSampleTabDefinition = computed(() => (
  proSampleTabs.find((tab) => tab.key === activeProSampleTab.value) ?? proSampleTabs[0]
))

const proSamplePackages = [
  {
    name: '标准面诊包',
    price: '$200-425',
    originalPrice: '¥1,300-3,000',
    summary: '含1次专家1v1视频面诊30分钟',
    badge: '最受欢迎',
    features: ['基础包全部内容', '专家1v1视频面诊30分钟', '7天无限跟进答疑', '病历翻译服务', '精准费用到千位', '指定专家推荐', '治疗时间规划'],
    action: '预约面诊',
    footnote: '价格因专家级别而异 / Price varies by expert level',
    featured: true,
  },
  {
    name: '深度面诊包 / Premium',
    price: '$425-1,400',
    originalPrice: '¥3,000-10,000',
    summary: '多学科专家会诊（MDT）/ Multi-disciplinary team',
    features: ['标准包全部内容', '多学科专家会诊', '外科+肿瘤内科+放疗科联合会诊', '14天无限跟进答疑', '治疗方案第二意见', '医疗签证邀请函', '防复发随访方案定制'],
    action: '预约深度面诊',
    footnote: '价格因疾病复杂度和专家数量而异',
    featured: false,
  },
]

const proSampleReport = computed(()=>({
  meta: {
    badge: 'DEMO示例 / DEMO Sample',
    title: '脊髓星形细胞瘤 WHO 4级 专业评估报告 / Spinal Astrocytoma WHO Grade IV Professional Assessment Report',
    patient: 'DEMO示例报告 / DEMO Sample Report',
    note: '报告编号 / Report ID: DEMO-20260530-SP-001 · 生成时间 / Generated: 2026年05月30日（北京时间）',
  },
  analysis: {
    basics: [
      { label: '最终确诊结果 / Final Diagnosis', value: '脊髓星形细胞瘤（高级别神经胶质瘤）' },
      { label: 'Tumor type', value: 'Spinal Astrocytoma (High-grade Glioma)' },
      { label: '肿瘤分级 / Tumor Grade', value: 'WHO 4级（世界卫生组织IV级）— 最高恶性级别' },
      { label: 'WHO classification', value: 'WHO Grade IV — Highest Malignancy' },
    ],
    groups: [
      {
        title: 'Ki67 · 20%-30%',
        items: [
          '中高水平增殖状态，提示肿瘤细胞分裂活跃，恶性程度较高',
          'Moderately-high proliferation rate indicating active tumor cell division',
        ],
      },
      {
        title: 'IDH · 野生型 (IDH-wildtype)',
        items: [
          '关键基因检测结果：IDH野生型为预后不良因素，对常规放化疗敏感性较低',
          'IDH-wildtype is a poor prognostic factor with lower sensitivity to conventional chemoradiotherapy',
        ],
      },
    ],
    warning: '说明 / Disclaimer：以上分析基于您提供的病理报告和影像资料 / Analysis based on pathology reports and imaging data provided by you',
  },
  treatment: {
    steps: [
      {
        title: '保乳手术 + 前哨淋巴结活检',
        details: [
          '主刀医生：张XX 主任医师（复旦大学附属肿瘤医院乳腺外科，20年经验，年手术量400+）',
          '手术方案：保留乳头乳晕复合体的保乳手术，术中快速冰冻病理确认切缘阴性',
          '预计住院：5-7天 | 预计费用：¥28,000-35,000（$4,000-5,000）',
        ],
        badge: say('专科评估后确认手术方式','Surgical options after specialist review'),
      },
      {
        title: '术后辅助治疗',
        details: [
          '放射治疗：TOMO螺旋断层放疗 25次（保护心肺），预计费用 ¥18,000-25,000',
          '内分泌治疗：来曲唑口服5年，预计费用 ¥500-800/月',
          '化疗评估：因Ki-67 25%，建议4周期TC方案（多西他赛+环磷酰胺）',
        ],
      },
      {
        title: '术后随访防复发方案',
        details: [
          '出院后1周：首次视频复诊（评估伤口）',
          '1/3/6/12个月：定期复查（血检+乳腺超声+必要时CT）',
          '持续5年：内分泌治疗期间每6个月复查',
          '终身：专属微信群随访，复发预警',
        ],
      },
    ],
    outcome: [
      { value: say('病理','Pathology'), label: say('分型与风险因素','Subtype and risk factors') },
      { value: say('分期','Stage'), label: say('病灶范围','Extent of disease') },
      { value: say('随访','Follow-up'), label: say('复查与疗效评估','Response to treatment') },
    ],
    source: say('个人预后取决于实际分期、治疗反应和随访结果。','Individual outlook depends on stage, treatment response and follow-up.'),
  },
  cost: {
    core: [
      ['手术费（主刀医生）', '¥28,000', '$4,000'],
      ['麻醉费', '¥4,500', '$640'],
      ['手术室使用费', '¥6,000', '$850'],
      ['住院费（7天标准病房）', '¥7,000', '$1,000'],
      ['术后药品费', '¥3,500', '$500'],
      ['放疗费（TOMO 25次）', '¥22,000', '$3,150'],
      ['化疗费（4周期TC方案）', '¥8,000', '$1,140'],
    ],
    support: [
      '医学翻译（中英，全程陪同）',
      '病历翻译整理',
      '院内生活管家/陪诊',
      '术后远程随访（6个月）',
      '中医康复咨询',
      '营养膳食方案',
      '专属医疗顾问全程跟进',
    ],
    living: [
      ['酒店（医院附近，10晚）', '¥6,000', '$850'],
      ['餐饮（15天）', '¥2,250', '$320'],
      ['机场接送+交通', '¥1,400', '$200'],
      ['签证费（M字医疗签证）', '¥800', '$115'],
    ],
    totals: {
      core: '¥79,000（~$11,280）',
      support: '¥0（全免费）',
      living: '¥10,450（~$1,485）',
      total: '¥89,450（~$12,765）',
      note: '以上为预估费用，实际可能因病情、个体差异浮动±15-25%。治疗前会提供逐项签字确认清单。',
    },
  },
  insurance: {
    name: say('就医前需要核对的保障条件','Policy checks before treatment'),
    coverages: insuranceQuestions.value.map(([label,detail])=>[label,detail,false] as const),
    suggestions: [say('用医院和拟做项目的名称申请书面确认，保留费用明细。','Ask for written confirmation using the provider and service names. Keep the itemised bill.')],
  },
  followup: {
    reason: '乳腺癌术后2-3年是复发高峰期。许多国际患者回国后因与国内医生信息断层，导致复查不规范、复发信号被忽视。Univadoc的随访体系确保您无论身在何处，都能获得持续的专业监护。',
    timeline: [
      { time: '术后1周', title: '首次视频复诊', desc: '主治医生评估伤口愈合、引流管拔除' },
      { time: '术后1月', title: '复查套餐A', desc: '血常规+肝肾功能+乳腺超声，评估化疗耐受性' },
      { time: '术后3月', title: '复查套餐B', desc: '乳腺钼靶+胸部CT+肿瘤标志物，评估放疗效果' },
      { time: '术后6月', title: '疗效全面评估', desc: '全身评估+治疗方案调整+复发风险评分' },
      { time: '术后12月', title: '年度大复查', desc: '全身PET-CT+骨扫描+妇科超声（他莫昔芬监测）' },
      { time: '术后2-5年', title: '持续随访期', desc: '每6个月复查，内分泌治疗监测，生活方式指导' },
      { time: '5年后', title: '康复期管理', desc: '每年复查，关注远期副作用（心血管、骨密度）' },
    ],
    services: [
      { title: '复发预警系统', items: ['AI监测复查指标异常趋势', '肿瘤标志物动态追踪', '异常时48小时内专家会诊', '紧急回国治疗绿色通道'] },
      { title: '跨国医疗衔接', items: ['中英文病历互译（国内医生可读懂）', '协助联系您当地的合作医院', '国内医生远程沟通桥梁', '影像资料云端共享'] },
      { title: '康复管理', items: ['康复支持', '营养师定制抗癌饮食方案', '运动康复指导（渐进式）', '心理支持小组'] },
      { title: '数据追踪', items: ['个人健康档案终身保存', '复查报告云端归档', '对比分析工具（追踪变化趋势）', '家属同步查看权限'] },
    ],
    fee: '随访费用：前6个月免费；6个月后：¥200/次视频复诊（$28/次）；vs 美国复查 $300-500/次 | 英国 £200-400/次',
  },
}))

const displayNames = computed(() => new Intl.DisplayNames([locale.value], { type: 'region' }))
const normalizeDateInputValue = (value?: string) => {
  if (!value) return ''
  return value.includes('T') ? value.slice(0, 10) : value
}

const nationalityLabel = computed(() => {
  if (!form.nationality) return '-'
  if (form.nationality === '其他') return lt(localText.other)
  const regionCode = form.nationality.trim()
  if (!/^[A-Za-z]{2}$/.test(regionCode)) return form.nationality
  try {
    return displayNames.value.of(regionCode.toUpperCase()) || form.nationality
  } catch {
    return form.nationality
  }
})
const languageOptions = computed(() => {
  const labels: Record<string, string> = {
    english: 'English / 英语',
    chinese: 'Chinese / 中文',
    japanese: 'Japanese / 日语',
    korean: 'Korean / 韩语',
    russian: 'Russian / 俄语',
  }
  return languageCodes.map((code) => ({ value: code, label: labels[code] || code }))
})
// 表单验证
const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
const validateDateOfBirth = (value: string) => {
  if (!value) return true
  const date = new Date(`${value}T00:00:00`)
  const now = new Date()
  const earliest = new Date(now.getFullYear() - 120, now.getMonth(), now.getDate())
  return !Number.isNaN(date.getTime()) && date <= now && date >= earliest
}

const validationErrors = computed<Record<FormField, string>>(() => {
  const email = form.email.trim()
  return {
    fullName: form.fullName.trim().length >= 2 ? '' : lt(localText.validation.fullName),
    gender: form.gender ? '' : lt(localText.validation.gender),
    dateOfBirth: validateDateOfBirth(form.dateOfBirth) ? '' : lt(localText.validation.dateOfBirth),
    nationality: '',
    idType: '',
    idNumber: '',
    phone: isValidReportPhone(form.phone) ? '' : lt(localText.validation.phone),
    email: email && validateEmail(email) ? '' : lt(localText.validation.email),
    city: '',
    preferredLanguage: '',
    visitPurpose: form.visitPurpose ? '' : lt(localText.validation.visitPurpose),
    careNeed: '',
    careNeedOther: form.careNeed !== 'other' || form.careNeedOther.trim().length >= 2 ? '' : lt(localText.validation.careNeedOther),
    expectedTreatmentTime: '',
    chiefComplaint: historyText.value.length <= 3000 && (!age.value || (/^\d{1,3}$/.test(age.value) && +age.value<=120)) ? '' : say('请核对年龄和病史长度。','Check your age and the length of your history.'),
  }
})

const isStep0Valid = computed(() => {
  return Object.values(validationErrors.value).every((message) => !message)
})
const markTouched = (field: FormField) => {
  touched[field] = true
}

const markAllTouched = () => {
  ;(Object.keys(touched) as FormField[]).forEach((field) => {
    touched[field] = true
  })
}

const shouldShowError = (field: FormField) => {
  return Boolean(validationErrors.value[field] && (touched[field] || submitAttempted.value))
}

const openProSampleReport = () => {
  activeProSampleTab.value = 'pathology'
  showProSampleReport.value = true
}
const openConsultation = () => {
  window.dispatchEvent(new CustomEvent('open-consultation', { detail: { intent: 'report' } }))
}
const closeProSampleReport = () => {
  showProSampleReport.value = false
}
const professionalReportLink = computed(() => (
  submissionNo.value
    ? { path: '/professional-report', query: { sourceSubmissionNo: submissionNo.value } }
    : '/professional-report'
))
const reportSubmissionPayload = computed(() => ({
  locale: locale.value,
  basicInfo: {
    fullName: form.fullName.trim(),
    gender: form.gender,
    dateOfBirth: form.dateOfBirth,
    nationality: form.nationality,
    insurance: selectedInsuranceOption.value?.name || '',
    idType: '',
    idNumber: '',
    phone: form.phone.trim(),
    email: form.email.trim(),
    city: form.city.trim(),
    preferredLanguage: form.preferredLanguage,
    visitPurpose: visitPurposeAliases[form.visitPurpose] || topicPurpose(form.visitPurpose),
    careNeed: form.careNeed,
    careNeedOther: form.careNeedOther.trim(),
    expectedTreatmentTime: form.expectedTreatmentTime,
    chiefComplaint: historyText.value,
  },
  selectedRegions: selectedRegions.value.length ? selectedRegions.value : defaultSelectedRegions,
  channelRef: channelReferral(),
}))

const scrollToPageTop = async () => {
  await nextTick()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const getApiErrorMessage = (error: unknown, fallback: string) => {
  if(error instanceof Error && error.message==='ASSESSMENT_IN_PROGRESS')return say('另一个窗口正在提交报告，请在原窗口查看进度。','Another tab is processing a report. Check progress in that tab.')
  if(error instanceof Error && error.message==='REPORT_TASK_CHANGED')return say('报告编号不一致，请从我的服务重新打开。','The report reference changed. Reopen it from My services.')
  const data=axios.isAxiosError(error)?error.response?.data:undefined
  if(data?.error==='NOT_FOUND'||data?.category==='account')return say('请使用原提交账号打开报告，或联系顾问核对编号。','Open the report with the submitting account or ask an adviser to check your reference.')
  if(data?.category==='budget')return say('费用范围还需要核对，请凭编号联系顾问继续处理。','The costs need further review. Give your reference to an adviser to continue.')
  if(data?.category==='providers')return say('医院和科室还需要核对，请凭编号联系顾问。','The specialty needs further review. Contact an adviser with your reference.')
  if(data?.category==='timeout')return say('本次整理超时，请凭编号联系顾问继续处理。','Processing timed out. Contact an adviser with your reference.')
  if(data?.error==='REPORT_GENERATION_FAILED')return say('报告未通过复核，请凭编号联系顾问继续处理。','Your report needs further review. Contact an adviser with your reference.')
  if(job.value)return say('连接中断，可继续查看原任务的进度。','Connection interrupted. Resume checking the existing request.')
  return fallback
}

const openReport = async (mode:'new'|'resume'|'saved') => {
  if(generating.value)return
  const number=typeof route.query.submissionNo==='string'?route.query.submissionNo:''
  const payload=reportSubmissionPayload.value
  if(mode==='new'){
    if(!hasConsent.value)return
    submitAttempted.value=true
    markAllTouched()
    if(!isStep0Valid.value)return
    if(currentAccount.value && currentAccount.value.toLowerCase()!==payload.basicInfo.email.toLowerCase()){
      accountIssue.value='EMAIL_MISMATCH'
      submissionError.value=reportMessages.value.email
      return
    }
    job.value=undefined
    submissionNo.value=''
  }
  const signal=controller.signal
  progress.value='preparing'
  const onStep=(step:ReportStep)=>{if(!signal.aborted)progress.value=step}
  accountIssue.value=undefined
  submissionError.value=''
  submissionErrorTone.value='error'
  generating.value=true
  try{
    if(mode==='new' && await checkForUpdate({force:true})){
      submissionError.value=say('网站已更新，请刷新后再提交。','The site has been updated. Refresh before submitting.')
      return
    }
    if(signal.aborted)return
    const response=mode==='new'?await createReportSubmission(payload,next=>{
      job.value=next
      submissionNo.value=next.submissionNo
    },signal,onStep):mode==='resume' && job.value?await followReportJob(job.value,signal,onStep):await getReportSubmission(number)
    if(signal.aborted)return
    if(response.status!=='generated'||!response.report?.aning)throw new Error('REPORT_UNAVAILABLE')
    const email=response.basicInfo?.email
    if(mode==='new' && email && email.toLowerCase()!==payload.basicInfo.email.toLowerCase())throw new Error('REPORT_TASK_CHANGED')
    await prepareReportLocale(response.locale || payload.locale)
    if(signal.aborted || (mode==='saved' && route.query.submissionNo!==number))return
    if(email)currentAccount.value=email
    if(response.basicInfo){
      Object.assign(form,response.basicInfo)
      form.dateOfBirth=normalizeDateInputValue(response.basicInfo.dateOfBirth)
    }
    if(response.selectedRegions?.length)selectedRegions.value=response.selectedRegions
    submissionNo.value=response.submissionNo
    job.value=undefined
    generatedReport.value=response.report
    showReport.value=true
    await scrollToPageTop()
  }catch(error){
    if(signal.aborted)return
    const code=axios.isAxiosError(error) && error.response?.data?.error
    if(code==='EMAIL_MISMATCH'||code==='ACCOUNT_UNAVAILABLE')accountIssue.value=code
    if(code==='REPORT_GENERATION_FAILED'||code==='NOT_FOUND'||(axios.isAxiosError(error)&&error.response?.status===403))job.value=undefined
    submissionError.value=getApiErrorMessage(error,lt(localText.submitFailed))
    submissionErrorTone.value=code==='REPORT_GENERATION_FAILED'?'warning':'error'
  }finally{
    if(!signal.aborted)generating.value=false
  }
}

const generateFreeReport=()=>openReport(job.value?'resume':'new')
// The router can reuse this component between two report links.
// Clear the old record before the next request, including while it is pending.
watch(()=>route.query.submissionNo,number=>{
  invalidate()
  if(typeof number==='string' && number)void openReport('saved')
  else void refreshIdentity()
},{flush:'sync'})
onMounted(()=>{
  if(typeof route.query.submissionNo==='string'&&route.query.submissionNo)void openReport('saved')
  else{
    job.value=readReportJob()
    if(job.value){
      submissionNo.value=job.value.submissionNo
      void openReport('resume')
    }
  }
})

const resetWizard = () => {
  Object.assign(historyFields,{age:'',stage:'',therapy:'',pathology:''})
  job.value=undefined
  showReport.value = false
  accountIssue.value = undefined
  submissionError.value = ''
  submissionErrorTone.value = 'error'
  submissionNo.value = ''
  reportLocale.value = undefined
  generatedReport.value = null
  selectedRegions.value = [...defaultSelectedRegions]
  selectedInsurance.value = null
  submitAttempted.value = false
  hasConsent.value = false
  ;(Object.keys(touched) as FormField[]).forEach((field) => {
    touched[field] = false
  })
  Object.assign(form, {
    fullName: '', gender: '', dateOfBirth: '', nationality: '',
    idType: '', idNumber: '', phone: '', email: '',
    city: '', preferredLanguage: '', visitPurpose: '',
    careNeed: '', careNeedOther: '', expectedTreatmentTime: '',
    chiefComplaint: '',
  })
}
</script>

<template>
  <FreeReportResult
    v-if="showReport && generatedReport && reportLocale"
    :report="generatedReport"
    :report-locale="reportLocale"
    :patient-name="form.fullName"
    :patient-region="nationalityLabel"
    :upgrade="professionalReportLink"
    my-service="/my-services"
    @back="resetWizard"
    @consultation="openConsultation"
    @sample="openProSampleReport"
  />

  <!-- Redesigned collection page -->
  <div v-else class="collection-page min-h-screen bg-[#f6f8fb] text-slate-900">
    <div class="report-form-shell mx-auto max-w-4xl px-4">
      <div class="report-form-intro text-center">
        <div class="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-medium text-[#123F67]">
          <img class="h-4 w-4" src="/images/figma/report/input-preview-sparkles.svg" data-figma-node="2:1925" alt="" aria-hidden="true" />
          <span>{{ tx("报告样例预览") }}</span>
        </div>
        <h1 class="mb-3 text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">{{ tx("海外就医可行性评估报告") }}</h1>
        <p class="text-sm text-slate-500">{{ tx("填写以下表单生成您的专属报告") }}</p>
      </div>

      <div class="report-form-card mb-8 rounded-2xl bg-white p-6 md:p-8">
        <h2 class="report-form-section-title mb-6 flex items-center gap-2 text-xl font-semibold text-slate-950">
          <User class="h-5 w-5 text-[#1685C3]" />{{ tx(" 基本信息 ") }}</h2>

        <div class="report-form-grid grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-slate-700">{{ tx("姓名 *") }}</label>
            <input
              v-model="form.fullName"
              type="text"
              :placeholder="tx('您的名字')"
              class="w-full rounded-lg border bg-white px-4 py-3 text-slate-900 placeholder-slate-400 outline-none transition focus:ring-1"
              :class="shouldShowError('fullName') ? 'border-red-400 focus:border-red-400 focus:ring-red-400/30' : 'border-slate-200 focus:border-[#1685C3] focus:ring-sky-200'"
              @blur="markTouched('fullName')"
            />
            <p v-if="shouldShowError('fullName')" class="mt-1 text-xs text-red-400">{{ tx(validationErrors.fullName) }}</p>
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-medium text-slate-700">{{ tx("性别 *") }}</label>
            <select
              v-model="form.gender"
              class="w-full rounded-lg border bg-white px-4 py-3 text-slate-900 outline-none transition"
              :class="shouldShowError('gender') ? 'border-red-400 focus:border-red-400' : 'border-slate-200 focus:border-[#1685C3]'"
              @change="markTouched('gender')"
              @blur="markTouched('gender')"
            >
              <option value="">{{ optionText("Select / 请选择") }}</option>
              <option value="male">{{ optionText("Male / 男") }}</option>
              <option value="female">{{ optionText("Female / 女") }}</option>
              <option value="other">{{ optionText("Other / 其他") }}</option>
            </select>
            <p v-if="shouldShowError('gender')" class="mt-1 text-xs text-red-400">{{ tx(validationErrors.gender) }}</p>
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-medium text-slate-700">{{ tx("出生日期") }}</label>
            <input
              v-model="form.dateOfBirth"
              type="date"
              class="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-[#1685C3]"
              @blur="markTouched('dateOfBirth')"
            />
            <p v-if="shouldShowError('dateOfBirth')" class="mt-1 text-xs text-red-400">{{ tx(validationErrors.dateOfBirth) }}</p>
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-medium text-slate-700">{{ tx("国籍") }}</label>
            <input
              v-model="form.nationality"
              type="text"
              :placeholder="tx('美国')"
              class="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1685C3]"
              @blur="markTouched('nationality')"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-medium text-slate-700">{{ tx("电话") }}</label>
            <input
              v-model="form.phone"
              type="tel"
              :placeholder="infoText(resolveLocale(locale) || 'en', 'phone')"
              inputmode="tel"
              class="w-full rounded-lg border bg-white px-4 py-3 text-slate-900 placeholder-slate-400 outline-none transition focus:ring-1"
              :class="shouldShowError('phone') ? 'border-red-400 focus:border-red-400 focus:ring-red-400/30' : 'border-slate-200 focus:border-[#1685C3] focus:ring-sky-200'"
              @blur="markTouched('phone')"
            />
            <p v-if="shouldShowError('phone')" class="mt-1 text-xs text-red-400">{{ tx(validationErrors.phone) }}</p>
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-medium text-slate-700">{{ tx("邮箱") }} *</label>
            <input
              v-model="form.email"
              type="email"
              :placeholder="tx('您的邮箱')"
              autocomplete="email"
              class="w-full rounded-lg border bg-white px-4 py-3 text-slate-900 placeholder-slate-400 outline-none transition focus:ring-1"
              :class="shouldShowError('email') ? 'border-red-400 focus:border-red-400 focus:ring-red-400/30' : 'border-slate-200 focus:border-[#1685C3] focus:ring-sky-200'"
              @blur="markTouched('email')"
            />
            <p v-if="shouldShowError('email')" class="mt-1 text-xs text-red-400">{{ tx(validationErrors.email) }}</p>
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-medium text-slate-700">{{ tx("所在城市") }}</label>
            <input
              v-model="form.city"
              type="text"
              :placeholder="tx('您的城市')"
              class="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1685C3]"
              @blur="markTouched('city')"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-medium text-slate-700">{{ tx("首选语言") }}</label>
            <select
              v-model="form.preferredLanguage"
              class="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-[#1685C3]"
              @change="markTouched('preferredLanguage')"
              @blur="markTouched('preferredLanguage')"
            >
              <option value="">{{ optionText("Select / 请选择") }}</option>
              <option v-for="l in languageOptions" :key="l.value" :value="l.value">{{ optionText(l.label) }}</option>
            </select>
          </div>
        </div>

        <h2 class="report-form-section-title mb-6 mt-8 flex items-center gap-2 text-xl font-semibold text-slate-950">
          <Stethoscope class="h-5 w-5 text-[#1685C3]" />{{ tx(" 就医信息 ") }}</h2>
        <div class="report-form-grid report-form-grid--medical grid grid-cols-1 gap-5 md:grid-cols-2">
          <div class="md:col-span-2">
            <label class="mb-1.5 block text-sm font-medium text-slate-700">{{ tx("就医目的 *") }}</label>
            <select
              v-model="form.visitPurpose"
              class="w-full rounded-lg border bg-white px-4 py-3 text-slate-900 outline-none transition"
              :class="shouldShowError('visitPurpose') ? 'border-red-400 focus:border-red-400' : 'border-slate-200 focus:border-[#1685C3]'"
              @change="markTouched('visitPurpose')"
              @blur="markTouched('visitPurpose')"
            >
              <option value="">{{ optionText("Select / 请选择") }}</option>
              <option v-for="p in focusOptions" :key="p.value" :value="p.value">
                {{ optionText(p.display) }}
              </option>
              <optgroup v-for="group in reportTopics" :key="group[0]" :label="say(group[1],group[2])">
                <option v-for="topic in group[3]" :key="topic[0]" :value="topic[0]">{{ say(topic[1],topic[2]) }}</option>
              </optgroup>
            </select>
            <p v-if="shouldShowError('visitPurpose')" class="mt-1 text-xs text-red-400">{{ tx(validationErrors.visitPurpose) }}</p>
          </div>

          <details class="md:col-span-2">
            <summary class="cursor-pointer text-sm font-medium text-slate-700">{{ say('补充年龄、分期和治疗史（选填）','Age, stage and treatment history (optional)') }}</summary>
            <div class="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              <label class="text-sm">{{ say('年龄','Age') }}
                <input type="number" min="0" max="120" :readonly="!!form.dateOfBirth" :value="age" @input="historyFields.age=($event.target as HTMLInputElement).value" class="mt-1 w-full rounded-lg border border-slate-200 px-4 py-3 text-base" />
              </label>
              <label class="text-sm">{{ say('分期（如已知）','Stage, if known') }}
                <input v-model.trim="historyFields.stage" maxlength="48" class="mt-1 w-full rounded-lg border border-slate-200 px-4 py-3 text-base" />
              </label>
              <label class="text-sm">{{ say('病理及检测结果','Pathology and test results') }}
                <input v-model.trim="historyFields.pathology" maxlength="320" class="mt-1 w-full rounded-lg border border-slate-200 px-4 py-3 text-base" />
              </label>
              <label class="text-sm">{{ say('已经接受的治疗','Previous treatment') }}
                <input v-model.trim="historyFields.therapy" maxlength="320" class="mt-1 w-full rounded-lg border border-slate-200 px-4 py-3 text-base" />
              </label>
            </div>
          </details>
          <div class="md:col-span-2">
            <label class="mb-1.5 block text-sm font-medium text-slate-700">{{ tx("症状及病史") }}</label>
            <textarea
              v-model="form.chiefComplaint"
              rows="4"
              maxlength="2000"
              :placeholder="tx('请描述您的症状、诊断和当前治疗情况...')"
              class="w-full resize-none rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1685C3]"
              @blur="markTouched('chiefComplaint')"
            />
            <div class="mt-1 flex items-center justify-between gap-3 text-xs text-slate-500">
              <p v-if="shouldShowError('chiefComplaint')" class="text-red-400">{{ tx(validationErrors.chiefComplaint) }}</p>
              <p v-else>{{ say('最多 2000 字','Up to 2,000 characters') }}</p>
              <span>{{ form.chiefComplaint.length }} / 2000</span>
            </div>
          </div>

        </div>

        <div class="report-disclaimer mt-8 rounded-[14px] p-5">
          <div class="flex items-start gap-3">
            <AlertTriangle class="mt-0.5 h-5 w-5 flex-shrink-0 text-[#1685C3]" />
            <div>
              <h3 class="mb-2 font-semibold text-[#123F67]">{{ tx("费用透明声明") }}</h3>
              <ul class="list-inside list-disc space-y-1.5 text-sm leading-6 text-[#9A4A1E]">
                <li>{{ tx("报告按所列服务范围估算费用。初诊或评估费用不代表全程治疗费用。") }}</li>
                <li>{{ tx("医疗费用和在华食宿、交通费用分别列出。") }}</li>
                <li>{{ tx("实际收费取决于检查结果、治疗方案和住院安排，以医院正式报价为准。") }}</li>
                <li>{{ tx("如需进一步核对费用，可申请专业版评估报告。") }}</li>
              </ul>
            </div>
          </div>
        </div>

        <div class="report-insurance-card mt-8 rounded-[14px] border border-slate-300 bg-white p-6">
          <h3 class="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-950">
            <Shield class="h-5 w-5 text-[#1685C3]" />{{ tx(" 保险覆盖自检 ") }}</h3>
          <div class="relative">
            <select
              :value="selectedInsurance ?? ''"
              class="w-full appearance-none rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-[#1685C3]"
              @change="selectedInsurance = ($event.target as HTMLSelectElement).value === '' ? null : Number(($event.target as HTMLSelectElement).value)"
            >
              <option value="">{{ optionText("Select your insurance company / 选择您的保险公司") }}</option>
              <option v-for="(ins, i) in insuranceOptions" :key="ins.name" :value="i">{{ tx(ins.name) }}</option>
            </select>
            <ChevronDown class="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
          </div>

          <div v-if="selectedInsuranceOption && selectedInsuranceOption.name !== '无保险/自费'" class="mt-5 rounded-lg border border-slate-100 bg-slate-50 p-5">
            <h4 class="mb-4 flex items-center gap-2 font-semibold text-slate-950">
              <Search class="h-4 w-4 text-[#1685C3]" />
              {{ say('请按具体保单向保险公司确认','Check your specific policy with') }} · {{ tx(selectedInsuranceOption.name) }}
            </h4>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div v-for="[title,question] in insuranceQuestions" :key="title" class="rounded-lg border border-slate-100 bg-white p-3">
                <div class="text-xs text-slate-500">{{ title }}</div>
                <div class="text-sm font-medium text-slate-700">{{ question }}</div>
              </div>
            </div>
          </div>
        </div>

        <p v-if="accountLabel" class="mt-4 text-sm text-slate-600">{{ say('当前账号','Signed in as') }} · {{ accountLabel }}</p>
        <p v-if="submissionNo" class="mt-4 break-words text-sm text-slate-700" role="status">
          {{ say('报告编号','Reference') }} · {{ submissionNo }}
          <span v-if="generating">{{ progressMessage }} {{ say('刷新页面可继续查看进度。','You can refresh this page to check progress.') }}</span>
          <a v-else-if="submissionError" :href="whatsappHref" data-contact-entry="footer-report" target="_blank" rel="noopener noreferrer" class="ml-2 underline">{{ say('联系顾问','Contact an adviser') }}</a>
        </p>
        <p
          v-if="submissionError"
          :class="[
            'mt-6 rounded-lg border px-4 py-3 text-sm',
            submissionErrorTone === 'warning'
              ? 'border-amber-300/40 bg-amber-50 text-[#9A4A1E]'
              : 'border-red-400/30 bg-red-500/10 text-red-700',
          ]"
        >
          {{ accountIssue ? (accountIssue === 'EMAIL_MISMATCH' ? reportMessages.email : reportMessages.unavailable) : tx(submissionError) }}
          <button v-if="accountIssue" type="button" :disabled="generating" class="block py-2 font-semibold underline" @click="signOutKeepingForm">{{ reportMessages.logout }}</button>
        </p>

        <PatientConsent v-model="hasConsent" />
        <div class="report-form-actions mt-8 flex flex-col justify-center gap-4 sm:flex-row">
          <button
            :disabled="generating || (!hasConsent && !job)"
            class="inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#C05621] px-8 py-4 font-semibold text-white transition-all hover:bg-[#9A3412] disabled:cursor-not-allowed disabled:opacity-50"
            @click="generateFreeReport"
          >
            <Loader2 v-if="generating" class="h-5 w-5 animate-spin" />
            <FileText v-else class="h-5 w-5" />
            {{ job && !generating ? say('继续查看进度','Check progress') : tx(generating ? '生成报告中...' : '生成评估报告') }}
          </button>
          <router-link
            to="/cases"
            class="inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#334155] px-8 py-4 font-semibold text-white transition-all hover:bg-slate-600"
          >
            <BookOpen class="h-5 w-5" />{{ tx(" 查看案例 ") }}</router-link>
        </div>
      </div>

      <div class="report-preview-card rounded-2xl bg-white p-6 md:p-8">
        <h2 class="mb-6 flex items-center gap-2 text-xl font-semibold text-slate-950">
          <BarChart3 class="h-5 w-5 text-[#1685C3]" />{{ tx(" 报告预览样例 ") }}</h2>
        <p class="mb-6 text-sm text-slate-500">{{ tx("以下为基于乳腺癌中国治疗的样例报告。您的实际报告将根据您的病情定制。") }}</p>
        <div class="report-preview-list space-y-4">
          <div
            v-for="item in reportPreviewItems"
            :key="item.title"
            class="report-preview-item flex items-center gap-4 rounded-[14px] border border-slate-300 bg-white p-4 transition-all hover:border-orange-300 hover:bg-orange-50/40"
          >
            <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-[#1685C3]">
              <component :is="item.icon" class="h-5 w-5" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="font-medium text-slate-950">{{ tx(item.title) }}</div>
              <div class="text-sm text-slate-500">{{ tx(item.desc) }}</div>
            </div>
            <Lock class="h-4 w-4 flex-shrink-0 text-slate-600" />
          </div>
        </div>
      </div>
    </div>
  </div>

  <div
    v-if="showProSampleReport"
    class="pro-report-page fixed inset-x-0 bottom-0 top-[65px] z-50 overflow-y-auto bg-[#0f172a]"
    @click="closeProSampleReport"
  >
    <div
      class="pro-report-shell mx-auto flex min-h-full w-full max-w-[992px] flex-col"
      @click.stop
    >
      <div class="pro-report-header px-5 pb-5 pt-6 md:px-0">
        <div class="pro-report-kicker">
          <span>{{ tx("报告体验") }}</span>
          <ArrowRight class="h-3.5 w-3.5" />
          <strong>{{ tx("专业版报告生成") }}</strong>
        </div>
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0">
            <div class="pro-report-demo-badge">
              <img class="pro-report-figma-icon pro-report-figma-icon--demo" src="/images/figma/report/pro-demo-file.svg" data-figma-node="43:6180" alt="" aria-hidden="true" />
              {{ tx(proSampleReport.meta.badge) }}
            </div>
            <h2 class="pro-report-title">{{ tx(proSampleReport.meta.title) }}</h2>
            <p class="pro-report-patient">{{ tx(proSampleReport.meta.patient) }}</p>
          </div>
          <button
            type="button"
            class="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            :aria-label="tx('关闭示例报告')"
            @click="closeProSampleReport"
          >
            <X class="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div class="pro-report-body flex-1 bg-[#0f172a] px-5 md:px-0">
        <div class="pro-report-meta-grid">
          <div><span>{{ tx("报告编号 / Report ID:") }}</span><strong>DEMO-20260530-SP-001</strong></div>
          <div><span>{{ tx("患者编号 / Patient ID:") }}</span><strong>{{ tx("国际患者专属编码 / International Patient ID") }}</strong></div>
          <div><span>{{ tx("生成时间 / Generated:") }}</span><strong>{{ tx("2026年05月30日（北京时间） / May 30, 2026 (Beijing Time)") }}</strong></div>
          <div><span>{{ tx("版本 / Version:") }}</span><strong>{{ tx("专业完整版V1.0 / Professional Full Version V1.0") }}</strong></div>
        </div>

        <div class="pro-report-tabs flex gap-2 overflow-x-auto pb-1">
          <button
            v-for="tab in proSampleTabs"
            :key="tab.key"
            type="button"
            :class="[
              'inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors',
              activeProSampleTab === tab.key
                ? 'border-teal-400/40 bg-teal-400/10 text-teal-200'
                : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500 hover:text-white',
            ]"
            :aria-pressed="activeProSampleTab === tab.key"
            @click="activeProSampleTab = tab.key"
          >
            <span
              class="pro-report-tab-icon"
              :style="{ '--pro-report-tab-icon': `url(${tab.asset})` }"
              :data-figma-node="tab.nodeId"
              aria-hidden="true"
            />
            {{ tx(tab.label) }}
          </button>
        </div>

        <div class="pro-report-section-label">
          <img class="pro-report-section-chevron" src="/images/figma/report/pro-section-chevron.svg" data-figma-node="43:6292" alt="" aria-hidden="true" />
          <span>{{ tx(activeProSampleTabDefinition.label) }}</span>
          <span>/</span>
          <span>{{ tx(activeProSampleTab === 'pathology' ? 'Core Pathology' : 'Professional Report') }}</span>
        </div>

        <section v-if="activeProSampleTab === 'pathology'" class="space-y-4">
          <div class="pro-pathology-panel rounded-[14px] border border-slate-700 bg-slate-900/80 p-5 shadow-sm md:p-8">
            <h3 class="mb-4 flex items-center gap-2 font-bold text-white">
              <img class="pro-pathology-heading-icon" src="/images/figma/report/pro-pathology-heading.svg" data-figma-node="43:6299" alt="" aria-hidden="true" />{{ tx(" 核心病理诊断 / Core Pathology Diagnosis ") }}</h3>
            <div class="pro-diagnosis-grid grid gap-4 md:grid-cols-2">
              <div
                v-for="(pair, pairIndex) in [proSampleReport.analysis.basics.slice(0, 2), proSampleReport.analysis.basics.slice(2, 4)]"
                :key="pairIndex"
                class="pro-diagnosis-card rounded-lg border border-slate-700 bg-slate-950/70 p-6"
              >
                <div class="text-xs font-semibold text-slate-400">{{ tx(pair[0]?.label) }}</div>
                <div class="mt-1 text-sm font-bold leading-5 text-white">{{ tx(pair[0]?.value) }}</div>
                <div class="mt-1 text-xs leading-4 text-slate-400">{{ tx(pair[1]?.value) }}</div>
              </div>
            </div>

          <div class="pro-indicator-list mt-5 grid gap-3">
            <h4 class="text-sm font-semibold text-slate-200">{{ tx("核心病理指标解读 / Core Pathology Indicators") }}</h4>
            <article
              v-for="group in proSampleReport.analysis.groups"
              :key="group.title"
              class="rounded-lg border border-slate-700 bg-slate-950/50 p-4 shadow-sm"
            >
              <h4 class="mb-3 font-bold text-teal-200">{{ tx(group.title) }}</h4>
              <ul class="space-y-2 text-sm leading-6 text-slate-300">
                <li v-for="item in group.items" :key="item" class="flex gap-2">
                  <CheckCircle class="mt-1 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{{ tx(item) }}</span>
                </li>
              </ul>
            </article>
          </div>

          <div class="mt-5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-5 text-amber-200">
            {{ tx(proSampleReport.analysis.warning) }}
          </div>
          </div>
        </section>

        <section v-else-if="activeProSampleTab === 'treatment'" class="space-y-4">
          <div class="rounded-lg border border-sky-100 bg-white p-5 shadow-sm">
            <h3 class="mb-5 flex items-center gap-2 font-bold text-slate-950">
              <Stethoscope class="h-5 w-5 text-[#1685C3]" />{{ tx(" 二、治疗路径方案（预估） ") }}</h3>
            <div class="space-y-4">
              <div v-for="(step, index) in proSampleReport.treatment.steps" :key="step.title" class="flex gap-3">
                <div class="flex shrink-0 flex-col items-center">
                  <div class="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-[#123F67]">{{ tx(index + 1) }}</div>
                  <div v-if="index < proSampleReport.treatment.steps.length - 1" class="my-1 h-full min-h-10 w-px bg-sky-100"></div>
                </div>
                <div class="flex-1 rounded-lg border border-slate-100 bg-slate-50 p-4">
                  <h4 class="font-bold text-slate-950">{{ tx(step.title) }}</h4>
                  <ul class="mt-2 space-y-1 text-sm leading-6 text-slate-600">
                    <li v-for="detail in step.details" :key="detail" class="flex gap-2">
                      <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1685C3]"></span>
                      <span>{{ tx(detail) }}</span>
                    </li>
                  </ul>
                  <div v-if="step.badge" class="mt-3 inline-flex rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {{ tx(step.badge) }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="rounded-lg border border-emerald-100 bg-white p-5 shadow-sm">
            <h4 class="mb-4 font-bold text-slate-950">{{ say('影响预后的因素','Factors affecting prognosis') }}</h4>
            <div class="grid grid-cols-3 gap-3 text-center">
              <div v-for="item in proSampleReport.treatment.outcome" :key="item.label" class="rounded-lg bg-emerald-50 p-4">
                <div class="text-2xl font-black text-emerald-600">{{ tx(item.value) }}</div>
                <div class="mt-1 text-xs leading-5 text-slate-500">{{ tx(item.label) }}</div>
              </div>
            </div>
            <p class="mt-3 text-xs leading-5 text-slate-500">{{ tx(proSampleReport.treatment.source) }}</p>
          </div>
        </section>

        <section v-else-if="activeProSampleTab === 'cost'" class="space-y-4">
          <div class="rounded-lg border border-sky-100 bg-white p-5 shadow-sm">
            <h3 class="mb-4 flex items-center gap-2 font-bold text-slate-950">
              <DollarSign class="h-5 w-5 text-[#1685C3]" />{{ tx(" 三、费用明细 - 0猫腻透明报价 ") }}</h3>
            <div class="overflow-x-auto rounded-lg border border-slate-100">
              <table class="w-full min-w-[560px] text-sm">
                <thead class="bg-slate-50 text-slate-500">
                  <tr>
                    <th class="px-4 py-3 text-left font-semibold">{{ tx("第一类：核心医疗费用") }}</th>
                    <th class="px-4 py-3 text-right font-semibold">{{ tx("人民币") }}</th>
                    <th class="px-4 py-3 text-right font-semibold">{{ tx("美元") }}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 bg-white">
                  <tr v-for="row in proSampleReport.cost.core" :key="row[0]">
                    <td class="px-4 py-3 text-slate-700">{{ tx(row[0]) }}</td>
                    <td class="px-4 py-3 text-right font-semibold text-slate-700">{{ tx(row[1]) }}</td>
                    <td class="px-4 py-3 text-right font-semibold text-[#123F67]">{{ tx(row[2]) }}</td>
                  </tr>
                  <tr class="bg-sky-50">
                    <td class="px-4 py-3 font-bold text-slate-950">{{ tx("核心医疗小计") }}</td>
                    <td class="px-4 py-3 text-right font-bold text-slate-950">¥79,000</td>
                    <td class="px-4 py-3 text-right font-bold text-[#123F67]">~$11,280</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="grid gap-4 md:grid-cols-2">
            <div class="rounded-lg border border-emerald-100 bg-emerald-50 p-5">
              <h4 class="mb-3 font-bold text-emerald-800">{{ tx("第二类：配套服务（全免费）") }}</h4>
              <ul class="space-y-2 text-sm leading-6 text-emerald-800">
                <li v-for="item in proSampleReport.cost.support" :key="item" class="flex gap-2">
                  <CheckCircle class="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{{ tx(item) }}</span>
                </li>
              </ul>
              <div class="mt-3 font-bold text-emerald-700">{{ tx("小计：") }}{{ tx(proSampleReport.cost.totals.support) }}</div>
            </div>

            <div class="rounded-lg border border-amber-100 bg-amber-50 p-5">
              <h4 class="mb-3 font-bold text-amber-800">{{ tx("第三类：生活预估（自理）") }}</h4>
              <div class="space-y-2 text-sm">
                <div v-for="row in proSampleReport.cost.living" :key="row[0]" class="flex items-center justify-between gap-3 rounded-lg bg-white/70 px-3 py-2">
                  <span class="text-slate-700">{{ tx(row[0]) }}</span>
                  <span class="shrink-0 font-semibold text-[#123F67]">{{ tx(row[1]) }} / {{ tx(row[2]) }}</span>
                </div>
              </div>
              <div class="mt-3 font-bold text-amber-800">{{ tx("小计：") }}{{ tx(proSampleReport.cost.totals.living) }}</div>
            </div>
          </div>

          <div class="rounded-lg border border-sky-200 bg-sky-50 p-5">
            <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div class="font-bold text-slate-950">{{ tx("预估总费用") }}</div>
                <p class="mt-1 text-sm text-[#9A4A1E]">{{ tx("核心医疗 + 配套服务（免费）+ 生活预估") }}</p>
              </div>
              <div class="text-2xl font-black text-[#123F67]">{{ tx(proSampleReport.cost.totals.total) }}</div>
            </div>
            <p class="mt-3 text-sm leading-6 text-[#9A4A1E]">{{ tx(proSampleReport.cost.totals.note) }}</p>
          </div>
        </section>

        <section v-else-if="activeProSampleTab === 'insurance'" class="space-y-4">
          <div class="rounded-lg border border-sky-100 bg-white p-5 shadow-sm">
            <h3 class="mb-4 flex items-center gap-2 font-bold text-slate-950">
              <Shield class="h-5 w-5 text-[#1685C3]" />{{ tx(" 四、保险报销评估 ") }}</h3>
            <h4 class="mb-3 font-semibold text-slate-950">{{ tx(proSampleReport.insurance.name) }}</h4>
            <div class="grid gap-3 md:grid-cols-2">
              <div
                v-for="coverage in proSampleReport.insurance.coverages"
                :key="String(coverage[0])"
                :class="[
                  'flex items-center justify-between rounded-lg border px-3 py-2 text-sm',
                  coverage[2] ? 'border-emerald-100 bg-emerald-50 text-emerald-800' : 'border-slate-100 bg-slate-50 text-slate-600',
                ]"
              >
                <span>{{ tx(coverage[0]) }}</span>
                <span class="font-bold">{{ tx(coverage[1]) }}</span>
              </div>
            </div>
          </div>

          <div class="rounded-lg border border-amber-100 bg-amber-50 p-5">
            <h4 class="mb-3 font-bold text-amber-800">{{ tx("报销建议") }}</h4>
            <ul class="space-y-2 text-sm leading-6 text-amber-800">
              <li v-for="item in proSampleReport.insurance.suggestions" :key="item" class="flex gap-2">
                <CheckCircle class="mt-1 h-4 w-4 shrink-0 text-amber-600" />
                <span>{{ tx(item) }}</span>
              </li>
            </ul>
          </div>
        </section>

        <section v-else-if="activeProSampleTab === 'service'" class="space-y-4">
          <div class="rounded-lg border border-red-100 bg-red-50 p-5">
            <h3 class="mb-2 flex items-center gap-2 font-bold text-red-700">
              <HeartPulse class="h-5 w-5" />{{ tx(" 五、术后防复发随访体系 ") }}</h3>
            <p class="text-sm leading-6 text-red-700">{{ tx(proSampleReport.followup.reason) }}</p>
          </div>

          <div class="rounded-lg border border-sky-100 bg-white p-5 shadow-sm">
            <h4 class="mb-4 font-bold text-slate-950">{{ tx("随访时间线") }}</h4>
            <div class="space-y-3">
              <div v-for="item in proSampleReport.followup.timeline" :key="`${item.time}-${item.title}`" class="flex gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
                <div class="w-20 shrink-0 text-sm font-bold text-[#123F67]">{{ tx(item.time) }}</div>
                <div>
                  <div class="font-semibold text-slate-950">{{ tx(item.title) }}</div>
                  <p class="mt-1 text-sm leading-6 text-slate-600">{{ tx(item.desc) }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="grid gap-4 md:grid-cols-2">
            <article
              v-for="service in proSampleReport.followup.services"
              :key="service.title"
              class="rounded-lg border border-sky-100 bg-white p-5 shadow-sm"
            >
              <h4 class="mb-3 font-bold text-[#123F67]">{{ tx(service.title) }}</h4>
              <ul class="space-y-2 text-sm leading-6 text-slate-700">
                <li v-for="item in service.items" :key="item" class="flex gap-2">
                  <CheckCircle class="mt-1 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{{ tx(item) }}</span>
                </li>
              </ul>
            </article>
          </div>

          <div class="rounded-lg border border-emerald-100 bg-emerald-50 p-5 text-center font-bold text-emerald-700">
            {{ tx(proSampleReport.followup.fee) }}
          </div>
        </section>

        <section v-else class="rounded-lg border border-slate-700 bg-slate-900/80 p-6 text-slate-300">
          <h3 class="text-lg font-bold text-white">{{ tx(proSampleTabs.find((tab) => tab.key === activeProSampleTab)?.label) }}</h3>
          <p class="mt-3 text-sm leading-6">{{ tx("该模块将在真实专业报告中根据完整病历、影像与专家审核结果生成。") }}</p>
        </section>

        <section class="pro-package-section">
          <div class="pro-package-heading">
            <h3>{{ tx("选择您的评估报告套餐 / Choose Your Assessment Package") }}</h3>
            <p>{{ tx("所有费用均以美元标价 / All prices displayed in USD") }}</p>
          </div>

          <div class="pro-package-grid">
            <article
              v-for="pkg in proSamplePackages"
              :key="pkg.name"
              :class="['pro-package-card', { 'pro-package-card--featured': pkg.featured }]"
            >
              <span v-if="pkg.badge" class="pro-package-badge">{{ tx(pkg.badge) }}</span>
              <h4>{{ tx(pkg.name) }}</h4>
              <div class="pro-package-price">{{ tx(pkg.price) }}</div>
              <div class="pro-package-original">{{ tx(pkg.originalPrice) }}</div>
              <p class="pro-package-summary"><CheckCircle class="h-4 w-4" />{{ tx(pkg.summary) }}</p>
              <ul>
                <li v-for="feature in pkg.features" :key="feature">
                  <Check class="h-4 w-4" />
                  <span>{{ tx(feature) }}</span>
                </li>
              </ul>
              <router-link :to="professionalReportLink">{{ tx(pkg.action) }}</router-link>
              <p class="pro-package-footnote">{{ tx(pkg.footnote) }}</p>
            </article>
          </div>

          <div class="pro-upgrade-cta">
            <div>
              <h4><Sparkles class="h-5 w-5" />{{ tx("想要获得属于您的专业版精准评估报告？") }}</h4>
              <p>{{ tx('Want your own professional assessment report?') }}</p>
              <p>{{ tx("联系客服升级，享受副主任医师1v1面诊、精准费用预估、个性化治疗方案") }}</p>
            </div>
            <div class="pro-upgrade-actions">
              <button type="button" @click="openConsultation">{{ tx("联系客服 / Contact") }}</button>
              <a :href="publicContacts.emailHref">{{ tx("邮件咨询 / Email") }}</a>
            </div>
            <small>{{ tx("已有 2,847 位国际患者通过专业版报告成功规划了海外就医行程 / 2,847 international patients have successfully planned their medical travel") }}</small>
          </div>

          <button type="button" class="pro-report-back" @click="closeProSampleReport">{{ tx(" 返回重新上传 / Back to Upload ") }}</button>
        </section>
      </div>
    </div>

    <footer class="pro-report-footer">
      <div class="pro-report-footer__inner">
        <div>
          <router-link to="/" class="pro-report-footer__logo" aria-label="Univadoc" />
          <p>{{ tx("全球患者来华就医首选平台") }}</p>
          <span>{{ tx("蚂蚁集团技术保障 × 好大夫94万医生") }}</span>
        </div>
        <div>
          <strong>{{ tx("服务") }}</strong>
          <router-link to="/diseases-technologies">{{ tx("疾病中心") }}</router-link>
          <router-link to="/cost">{{ tx("费用对比") }}</router-link>
          <router-link to="/report">{{ tx("报告体验") }}</router-link>
          <router-link to="/visa">{{ tx("签证办理") }}</router-link>
        </div>
        <div>
          <strong>{{ tx("资源") }}</strong>
          <router-link to="/cases">{{ tx("患者案例") }}</router-link>
          <router-link to="/insurance">{{ tx("保险指南") }}</router-link>
          <router-link to="/steps">{{ tx("就医步骤") }}</router-link>
          <router-link to="/about">{{ tx("关于我们") }}</router-link>
        </div>
        <div>
          <strong>{{ tx("联系") }}</strong>
          <a :href="publicContacts.emailHref">{{ publicContacts.email }}</a>
          <a :href="publicContacts.phoneHref">{{ publicContacts.phoneDisplay }}</a>
          <a :href="publicContacts.instagramHref" class="pro-report-footer__instagram" target="_blank" rel="noopener noreferrer">Instagram: {{ publicContacts.instagram }}</a>
          <div class="pro-report-footer__social">
            <a :href="publicContacts.facebookHref" target="_blank" rel="noopener noreferrer">Facebook</a>
          </div>
          <a :href="whatsappHref" class="pro-report-footer__whatsapp" data-contact-entry="footer-report" target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </div>
      </div>
      <p class="pro-report-footer__copyright">{{ siteCopyright }}</p>
    </footer>
  </div>
</template>

<style scoped>
.collection-page,
.report-form-shell {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding-top: 32px;
  padding-bottom: 32px;
}

.report-form-card,
.report-preview-card,
.report-form-grid > * {
  min-width: 0;
}

.report-form-intro {
  display: flex;
  min-height: 122px;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-bottom: 32px;
}

.report-form-intro > :is(div, h1, p) {
  margin: 0;
}

.report-form-intro > div:first-child {
  height: 38px;
  padding: 8px 16px;
  border-color: rgba(245, 158, 11, .3);
  background: rgba(245, 158, 11, .1);
  color: #dd6b20;
}

.report-form-intro h1 {
  min-height: 48px;
  font-family: "PingFang SC", Inter, sans-serif;
  font-size: 35.4px;
  font-weight: 600;
  line-height: 40px;
  letter-spacing: 0;
}

.report-form-intro p {
  font-size: 13.3px;
  line-height: 20px;
}

.report-form-card,
.report-preview-card {
  border: 1px solid #ffedd5;
  box-shadow: 0 0 4px rgba(0, 0, 0, .1);
}

.report-form-card {
  min-height: 1712px;
}

.report-preview-card {
  min-height: 898px;
}

.report-form-section-title {
  min-height: 28px;
  font-family: Inter, "PingFang SC", sans-serif;
  font-size: 19.8px;
  font-weight: 700;
  line-height: 28px;
  letter-spacing: 0;
}

.report-form-card > .report-form-section-title:nth-of-type(2) {
  margin-top: 24px;
}

.report-form-grid {
  column-gap: 20px;
  row-gap: 18px;
}

.report-form-grid label {
  margin-bottom: 6px;
  color: #0f172a;
  font-family: Inter, "PingFang SC", sans-serif;
  font-size: 13.3px;
  font-weight: 400;
  line-height: 20px;
}

.collection-page input,
.collection-page select,
.collection-page textarea {
  width: 100%;
  max-width: 100%;
  border-color: #d1d5dc;
  border-radius: 14px;
  font-size: 15px;
  letter-spacing: 0;
}

.collection-page input {
  height: 52px;
}

.collection-page select {
  height: 44px;
  min-height: 44px;
}

.collection-page textarea {
  min-height: 98px;
}

.report-form-grid--medical {
  row-gap: 20px;
}

.report-disclaimer {
  margin-top: 24px;
  border: 1px solid rgba(245, 158, 11, .3);
  background: rgba(245, 158, 11, .1);
}

.report-disclaimer :is(svg, h3) {
  color: #dd6b20;
}

.report-disclaimer ul {
  color: #9a4a1e;
}

.report-insurance-card {
  min-height: 534px;
  margin-top: 24px;
}

.report-insurance-card > .relative select {
  height: 50px;
}

.report-insurance-card > div:nth-of-type(2) {
  min-height: 374px;
  margin-top: 16px;
  border-color: #d1d5dc;
  border-radius: 14px;
  background: #fff;
}

.report-form-actions {
  min-height: 64px;
  margin-top: 24px;
}

.report-form-actions > * {
  height: 56px;
}

.report-preview-list {
  gap: 16px;
}

.report-preview-item {
  min-height: 78px;
}

.pro-report-page {
  background: #0f172b;
}

.pro-report-shell {
  gap: 40px;
  padding-bottom: 24px;
}

.pro-report-header {
  position: relative;
  min-height: 190px;
  padding-bottom: 0;
}

.pro-report-kicker {
  display: flex;
  height: 34px;
  align-items: center;
  gap: 8px;
  color: #94a3b8;
  font-size: 14px;
  line-height: 20px;
}

.pro-report-kicker strong {
  color: #cbd5e1;
  font-weight: 500;
}

.pro-report-demo-badge {
  display: inline-flex;
  height: 34px;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  padding: 5px 13px;
  border: 1px solid rgba(20, 184, 166, .2);
  border-radius: 9999px;
  background: rgba(20, 184, 166, .1);
  color: #5eead4;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
}
.pro-report-figma-icon { width: 16px; height: 16px; flex: 0 0 16px; object-fit: contain; }
.pro-report-figma-icon--demo { width: 24px; height: 24px; flex-basis: 24px; }
.pro-report-section-chevron,
.pro-pathology-heading-icon { width: 24px; height: 24px; flex: 0 0 24px; object-fit: contain; }

.pro-report-title {
  max-width: 915px;
  margin-top: 10px;
  color: #fff;
  font-family: Helvetica, Arial, sans-serif;
  font-size: 30px;
  font-weight: 700;
  line-height: 36px;
  letter-spacing: 0;
}

.pro-report-patient {
  margin-top: 10px;
  color: #94a3b8;
  font-size: 14px;
  line-height: 20px;
}

.pro-report-body {
  min-width: 0;
}

.pro-report-meta-grid {
  display: grid;
  box-sizing: border-box;
  height: 68.5px;
  min-height: 68.5px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2.5px 24px;
  padding: 16px;
  border: 1px solid rgba(51, 65, 85, .5);
  border-radius: 14px;
  background: linear-gradient(90deg, rgba(30, 41, 59, .6), rgba(30, 41, 59, .3));
  color: #94a3b8;
  font-size: 12px;
  line-height: 16px;
}

.pro-report-meta-grid > div {
  display: flex;
  min-width: 0;
  gap: 6px;
}

.pro-report-meta-grid span {
  flex: 0 0 auto;
  white-space: nowrap;
}

.pro-report-meta-grid strong {
  min-width: 0;
  overflow: hidden;
  color: #cbd5e1;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pro-report-tabs {
  margin-top: 24px;
  scrollbar-width: thin;
}

.pro-report-tabs > button {
  height: 40px;
  padding-top: 0;
  padding-bottom: 0;
}

.pro-report-tab-icon {
  display: block;
  width: 14px;
  height: 14px;
  flex: 0 0 14px;
  background: #94a3b8;
  mask: var(--pro-report-tab-icon) center / contain no-repeat;
}

.pro-report-tabs > button[aria-pressed="true"] .pro-report-tab-icon {
  background: #2dd4bf;
}

.pro-report-section-label {
  display: flex;
  min-height: 24.5px;
  align-items: center;
  gap: 8px;
  margin-top: 24px;
  margin-bottom: 24px;
  color: #5eead4;
  font-size: 12px;
  line-height: 16px;
}

.pro-pathology-panel {
  box-sizing: border-box;
  height: 573.5px;
  min-height: 573.5px;
}

.pro-diagnosis-grid,
.pro-diagnosis-card {
  min-height: 108px;
}

.pro-indicator-list article {
  padding-top: 12px;
  padding-bottom: 12px;
}

.pro-package-section {
  margin-top: 40px;
}

.pro-package-heading {
  text-align: center;
}

.pro-package-heading h3 {
  color: #fff;
  font-size: 20px;
  font-weight: 700;
  line-height: 28px;
}

.pro-package-heading p {
  margin-top: 4px;
  color: #94a3b8;
  font-size: 14px;
  line-height: 20px;
}

.pro-package-grid {
  display: grid;
  grid-template-columns: repeat(2, 336px);
  justify-content: center;
  gap: 24px;
  margin-top: 32.25px;
  padding-top: 16px;
}

.pro-package-card {
  position: relative;
  display: flex;
  min-height: 490px;
  flex-direction: column;
  gap: 12px;
  padding: 24px;
  border: 1px solid rgba(51, 65, 85, .7);
  border-radius: 14px;
  background: rgba(15, 23, 42, .66);
  color: #cbd5e1;
}

.pro-package-card--featured {
  border-color: rgba(45, 212, 191, .5);
  background: rgba(20, 184, 166, .06);
}

.pro-package-badge {
  position: absolute;
  top: -12px;
  left: 50%;
  padding: 4px 16px;
  transform: translateX(-50%);
  border-radius: 9999px;
  background: #14b8a6;
  color: #052e2b;
  font-size: 12px;
  font-weight: 700;
  line-height: 16px;
  white-space: nowrap;
}

.pro-package-card h4 {
  color: #e2e8f0;
  font-size: 14px;
  line-height: 20px;
}

.pro-package-price {
  color: #fff;
  font-size: 32px;
  font-weight: 800;
  line-height: 36px;
}

.pro-package-original {
  color: #64748b;
  font-size: 14px;
  line-height: 14px;
  text-decoration: line-through;
}

.pro-package-summary {
  display: flex;
  min-height: 32px;
  align-items: flex-start;
  gap: 8px;
  color: #99f6e4;
  font-size: 12px;
  line-height: 16px;
}

.pro-package-summary svg,
.pro-package-card li svg {
  flex: 0 0 auto;
  color: #2dd4bf;
}

.pro-package-card ul {
  display: grid;
  flex: 1;
  gap: 10px;
}

.pro-package-card li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 14px;
  line-height: 20px;
}

.pro-package-card > a {
  display: flex;
  height: 40px;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(45, 212, 191, .5);
  border-radius: 10px;
  color: #5eead4;
  font-size: 14px;
  font-weight: 700;
}

.pro-package-card--featured > a {
  border-color: #2dd4bf;
  background: #2dd4bf;
  color: #042f2e;
}

.pro-package-footnote {
  color: #64748b;
  font-size: 12px;
  line-height: 16px;
  text-align: center;
}

.pro-upgrade-cta {
  display: grid;
  min-height: 224.5px;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 16px 24px;
  margin-top: 32px;
  padding: 32px;
  border: 1px solid rgba(20, 184, 166, .2);
  border-radius: 14px;
  background: linear-gradient(90deg, rgba(20, 184, 166, .1), rgba(16, 185, 129, .1));
}

.pro-upgrade-cta h4 {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  line-height: 28px;
}

.pro-upgrade-cta h4 svg {
  color: #5eead4;
}

.pro-upgrade-cta p {
  margin-top: 8px;
  color: #94a3b8;
  font-size: 14px;
  line-height: 20px;
}

.pro-upgrade-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pro-upgrade-actions :is(button, a) {
  display: flex;
  height: 40px;
  align-items: center;
  justify-content: center;
  padding: 0 20px;
  border: 1px solid rgba(45, 212, 191, .45);
  border-radius: 10px;
  color: #ccfbf1;
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
}

.pro-upgrade-actions button {
  background: #2dd4bf;
  color: #042f2e;
}

.pro-upgrade-cta small {
  grid-column: 1 / -1;
  align-self: end;
  color: #5eead4;
  font-size: 12px;
  line-height: 16px;
}

.pro-report-back {
  display: block;
  margin: 40px auto 0;
  color: #64748b;
  font-size: 14px;
  line-height: 20px;
}

.pro-report-footer {
  min-height: 353px;
  padding: 48px 80px 24px;
  background: linear-gradient(135deg, #9a3412 0%, #c05621 54%, #dd6b20 100%);
  color: rgba(255, 255, 255, .82);
}

.pro-report-footer__inner {
  display: grid;
  width: 100%;
  max-width: 1280px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 32px;
  margin: 0 auto;
}

.pro-report-footer__inner > div {
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 13px;
  line-height: 20px;
}

.pro-report-footer__inner strong {
  margin-bottom: 6px;
  color: #fff;
  font-size: 15px;
  line-height: 24px;
}

.pro-report-footer__inner > div:first-child strong {
  font-size: 20px;
  line-height: 28px;
}

.pro-report-footer__inner a {
  transition: color .2s ease;
}

.pro-report-footer__inner a:hover {
  color: #fff;
}

.pro-report-footer__social { display:flex; flex-wrap:wrap; gap:8px 16px; }
.pro-report-footer__logo { display:block; width:148px; height:48px; background:url('/images/brand/univadoc-2026-11-30-light.png') left center / contain no-repeat; }
.pro-report-footer__instagram { overflow-wrap:anywhere; }
.pro-report-footer__whatsapp { align-self:flex-start; display:inline-flex; align-items:center; justify-content:center; min-height:36px; border:1px solid rgba(255,255,255,.8); border-radius:6px; padding:7px 14px; background:#fff; color:#9a3412; font-weight:600; }
.pro-report-footer__inner .pro-report-footer__whatsapp:hover { color:#7c2d12; }

.pro-report-footer__copyright {
  max-width: 1216px;
  margin: 40px auto 0;
  padding-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, .18);
  color: rgba(255, 255, 255, .68);
  font-size: 12px;
  line-height: 20px;
  text-align: center;
}

.collection-page button:focus-visible,
.collection-page a:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 3px;
}

@media (max-width: 900px) {
  .collection-page input,
  .collection-page select,
  .collection-page textarea {
    font-size: 16px;
  }
  .pro-report-header,
  .pro-report-body { padding-inline:20px; }
  .pro-report-meta-grid { height:auto; min-height:0; gap:12px; }
  .pro-report-meta-grid > div { flex-direction:column; gap:2px; }
  .pro-report-meta-grid strong { overflow:visible; white-space:normal; overflow-wrap:anywhere; text-overflow:clip; }
  .pro-pathology-panel { height:auto; min-height:0; }
  .pro-package-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .pro-upgrade-cta { height:auto; min-height:0; grid-template-columns:1fr; padding:24px; }
  .pro-upgrade-actions { flex-wrap:wrap; }
}

@media (max-width: 640px) {
  .report-form-shell {
    padding-top: 24px;
    padding-bottom: 24px;
  }

  .report-form-intro {
    min-height: auto;
    margin-bottom: 24px;
  }

  .report-form-intro h1 {
    min-height: auto;
    font-size: 28px;
    line-height: 36px;
    max-width: 100%;
    white-space: normal;
    overflow-wrap: anywhere;
    word-break: break-word;
  }

  .report-form-card,
  .report-preview-card,
  .report-insurance-card {
    min-height: 0;
  }

  .pro-report-shell {
    gap: 24px;
  }

  .pro-report-header {
    min-height: auto;
  }

  .pro-report-title {
    font-size: 24px;
    line-height: 32px;
  }

  .pro-report-meta-grid {
    height: auto;
    min-height: 0;
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .pro-report-meta-grid > div {
    flex-direction: column;
    gap: 2px;
  }

  .pro-report-meta-grid strong {
    white-space: normal;
  }

  .pro-pathology-panel {
    height: auto;
    min-height: 0;
  }

  .pro-package-grid {
    grid-template-columns: 1fr;
  }

  .pro-package-card {
    min-height: 0;
  }

  .pro-upgrade-cta {
    grid-template-columns: 1fr;
    padding: 24px;
  }

  .pro-upgrade-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .pro-report-footer {
    min-height: 0;
    padding: 36px 24px 24px;
  }

  .pro-report-footer__inner {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
