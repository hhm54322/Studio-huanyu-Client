import axios from 'axios'

export type ReportSubmissionPayload = {
  locale: string
  basicInfo: {
    fullName: string
    gender: string
    dateOfBirth: string
    nationality: string
    idType?: string
    idNumber?: string
    phone?: string
    email: string
    city: string
    preferredLanguage: string
    visitPurpose: string
    careNeed: string
    careNeedOther?: string
    expectedTreatmentTime: string
    chiefComplaint: string
  }
  selectedRegions: string[]
}

export type ParsedFileSummary = {
  file: string
  status: string
  summary: string
}

export type ReportLayoutMetric = {
  label: string
  value: string
  detail?: string
  tone?: string
}

export type ReportLayoutCard = {
  title: string
  subtitle?: string
  value?: string
  description?: string
  detail?: string
  tag?: string
  tone?: string
}

export type ReportLayoutTable = {
  columns: string[]
  rows: Array<{
    cells: string[]
    highlight?: boolean
  }>
}

export type ReportLayoutTimelineItem = {
  time: string
  title: string
  description?: string
  items?: string[]
}

export type ReportLayoutBlock = {
  type: 'summary' | 'cards' | 'table' | 'timeline' | 'list' | 'cost' | 'notice'
  title: string
  titleEn?: string
  description?: string
  tone?: string
  metrics?: ReportLayoutMetric[]
  cards?: ReportLayoutCard[]
  table?: ReportLayoutTable
  timeline?: ReportLayoutTimelineItem[]
  items?: string[]
}

export type ReportLayoutSection = {
  key: string
  label: string
  labelEn?: string
  icon?: string
  summary?: string
  blocks: ReportLayoutBlock[]
}

export type SimpleCostBreakdownLine = {
  item: string
  cost: string
  note?: string
}

export type SimpleCostBreakdownCategory = {
  title: string
  subtotal: string
  items: SimpleCostBreakdownLine[]
  tip?: string
}

export type SimpleCostBreakdown = {
  currencyNote: string
  coreMedical: SimpleCostBreakdownCategory
  supportServices: SimpleCostBreakdownCategory
  living: SimpleCostBreakdownCategory
  summary: {
    formula: string
    chinaTotal: string
    referenceCountry: string
    referenceCost: string
    savingsPercent: number
    savingsText: string
  }
}

export type AdvancedTherapyRecommendation = {
  name: string
  category: string
  recommendationLevel: string
  summary: string
  applicableFor: string
  mechanism: string
  chinaAccess: string
  estimatedCost: string
  referenceCost?: string
  advantage: string
  evidence: string
  limitations: string
  nextStep: string
  tags?: string[]
}

export type DrugCostComparisonItem = {
  drugName: string
  drugClass: string
  chinaOption: string
  referenceOption: string
  chinaCost: string
  referenceCost: string
  efficacyEquivalence: string
  savingInsight: string
  eligibility: string
  note?: string
}

export type NewDrugCureAssessmentItem = {
  name: string
  type: string
  applicableFor: string
  evidence: string
  chinaAvailability: string
  potentialRole: string
  limitations: string
  nextStep: string
}

export type AdvancedCareInsights = {
  context: string
  currencyNote: string
  therapies: AdvancedTherapyRecommendation[]
  drugCostComparison: {
    title: string
    basis: string
    summary: string
    items: DrugCostComparisonItem[]
    note: string
  }
  newDrugCureAssessment: {
    headline: string
    answer: string
    summary: string
    items: NewDrugCureAssessmentItem[]
    ctaItems: string[]
  }
  disclaimer: string
}

export type ReportComparisonSource = {
  id: string
  title: string
  verifiedOn: string
  url?: string
}

export type ReportComparisonQuote = {
  id: string
  scopeId: string
  scope: string
  currency: string
  min: number
  max: number
  sourceId: string
  items?: Array<{ group: 'medical' | 'support' | 'living'; label: string; min: number; max: number }>
}

export type ReportTreatmentComparison = {
  id: string
  region: string
  treatment: string
  population: string
  hospital?: string
  city?: string
  technologySummary?: string
  sourceId: string
  quote?: ReportComparisonQuote
  wait?: {
    from: 'records_received' | 'preassessment_approved'
    to: 'first_consultation' | 'treatment_start'
    unit: 'calendar_days' | 'business_days'
    min: number
    max: number
    sourceId: string
  }
  outcome?: { metric: string; horizonMonths: number; value: string; sourceId: string }
  assessment?: { reason: string; missingInformation?: string[] }
}

export type ReportCareTeam = {
  id: string
  hospital: string
  optionIds: string[]
  acceptanceStatus: 'pending'
  roles: Array<{
    step: string
    department: string
    role: string
    responsibility: string
    clinician?: string
    sourceId: string
  }>
}

export type ReportComparisonAxis = 'cost' | 'wait' | 'technology' | 'outcome' | 'experience'

export type GeneratedReport = {
  expertPreviews?: Array<{ hospitalIndex?: number; role: string; department: string; locked: true; upgrade: string; portrait: string | null }>
  aning?: import("./aning").AningReport
  id: string
  date: string
  subtitle: string
  disease: string
  treatment: string
  need: string
  countries: Array<{
    flag: string
    name: string
    fee: string
    wait: string
    prognosis?: string
    feeReview?: boolean
    tech: string
    service: string
    visa: string
    follow: string
    recommended?: boolean
  }>
  score: number | null
  advantages: Array<{ label: string; value: string }>
  concerns: Array<{ concern: string; solution: string }>
  hospitals: Array<{
    city: string
    name: string
    reason: string
    englishName?: string
    department?: string
    matchScore?: number
    rankLabel?: string
    tags?: string[]
    internationalPatients?: string
    waitTime?: string
    detailItems?: Array<{ label: string; value: string }>
    preparation?: string
  }>
  plan: {
    direction: string
    duration: string
    totalCost: string
    breakdown: Array<{ item: string; cost: string }>
    costBreakdown?: SimpleCostBreakdown
    timeline?: Array<{ title: string; description: string; time?: string }>
    preparation?: Array<{ title: string; description?: string }>
  }
  packages: Array<{
    name: string
    subtitle?: string
    price: string
    originalPrice?: string
    badge?: string
    cta?: string
    icon: string
    highlight: boolean
    features: string[]
    featureDetails?: Array<{
      label: string
      status?: 'included' | 'excluded' | 'emphasis'
    }>
    footnote?: string
  }>
  advancedCare?: AdvancedCareInsights
  highlights: string[]
  paymentAndInsurance?: string[]
  layoutSections?: ReportLayoutSection[]
  treatmentComparisons?: ReportTreatmentComparison[]
  careTeams?: ReportCareTeam[]
  comparisonSources?: ReportComparisonSource[]
  radarComparison?: {
    rubricVersion: string
    series: Array<{ optionId: string; scores: Record<ReportComparisonAxis, { value: number | null; sourceIds: string[] }> }>
  }
  verifiedBudget?: { optionId: string; quoteId: string }
  disclaimer: string
  generatedBy: 'llm' | 'rules' | 'knowledge'
  freeAssessmentVersion?: 1
  generatedAt?: string
}

export type UploadedMedicalFile = {
  fieldName: string
  originalName: string
  storedName: string
  relativePath: string
  mimeType: string
  size: number
}

export type ParsedMedicalFile = {
  originalName: string
  mimeType: string
  parser: string
  status: 'parsed' | 'partial' | 'unsupported' | 'failed'
  text: string
  summary: string
  metadata?: Record<string, unknown>
  error?: string
}

export type ReportSubmissionResponse = {
  locale: string
  success: true
  submissionId: string
  submissionNo: string
  status: string
  createdAt: string
  basicInfo?: ReportSubmissionPayload['basicInfo']
  selectedRegions?: string[]
  uploadedFiles?: UploadedMedicalFile[]
  parsedFiles?: ParsedMedicalFile[]
  report: GeneratedReport
}

export type PortalServiceReport = {
  type: 'free' | 'professional'
  submissionNo: string
  createdAt: string
  status?: string
  reply?: string
  ticketId?: string
  planStatus?: string
  profile?: PatientProfile
  estimate?: string
  breakdown?: SimpleCostBreakdown
}

export type PatientProfile = {
  name: string
  contact: string
  email: string
  country: string
  nationality?: string
  gender?: string
  birth?: string
  docType?: string
  docNo?: string
  city?: string
  language?: string
  need: string
  complaint?: string
  insurance?: string
  insuranceOther?: string
}

export type ServiceTicket = {
  id: string
  number: string
  created: string
  type: 'assessment' | 'consult' | 'followup'
  status: string
  assessment?: string
  planStatus?: string
  profile?: PatientProfile
  topic?: string
  question?: string
  note?: string
  project?: string
  diagnosis?: string
  order?: string
  replies?: Array<{ at: string; status: string; reply: string }>
}

export type ServiceMeeting = {
  id: string
  number: string
  status: string
  date: string
  slot: string
  language: string
  need: string
  note?: string
  instructions?: string
  url?: string
  completion?: string
  request?: { type: string; note: string; date?: string; slot?: string }
  events: Array<{ at: string; status: string; note?: string }>
}

export type ServiceOrder = {
  id: string
  number: string
  version: number
  title: string
  city: string
  period: string
  status: string
  stage: number
  createdAt: string
  items?: number[]
  total: number
  deposit: number
  terms: string
  refund?: string
  depositState?: '已到账' | '到账确认中' | '支付失败' | '支付已取消'
  pending?: string
  simulated?: boolean
  reason?: string
  discharge?: string
  handover?: string
  balance: {
    paid: number
    depositPaid: number
    tailPaid: number
    tailDue: number
    tailState: '未支付' | '部分支付' | '已支付' | '无需尾款' | '已停止'
    net: number
    due: number
    refund: number
  }
  payments: Array<{ id: string; type: string; ref: string; date: string; amount: number; simulated?: boolean; file?: string; proofs?: string[] }>
  tasks: Array<{
    title: '签证' | '机票酒店' | '医院预约' | '地陪'
    by?: string
    date?: string
    status: '待处理' | '进行中' | '待补资料' | '已完成' | '无需办理'
    external?: string
  }>
  events?: Array<{ at: string; stage: string; note: string }>
}

export type ServiceDocument = {
  id: string
  parent: string
  kind?: string
  taskIndex?: number
  name: string
  file: string
  status: string
  note?: string
}

export type PortalServicesResponse = {
  signedIn: boolean
  email?: string
  simulatePayments?: boolean
  patient?: PatientProfile
  reports?: PortalServiceReport[]
  orders?: ServiceOrder[]
  stages?: Array<'签证办理中' | '待启程' | '已启程' | '已抵达' | '治疗中' | '已回国' | '已结案'>
  meetings?: ServiceMeeting[]
  tickets?: ServiceTicket[]
  documents?: ServiceDocument[]
  consultations?: Array<{ at: string; note: string }>
  refunds?: Array<{ id: string; order: string; status: string; type: string; note: string; reply?: string; amount?: number }>
}

export type ProfessionalReportPayload = {
  locale: string
  patient: {
    fullName: string
    gender: string
    dateOfBirth?: string
    nationality?: string
    phone?: string
    email: string
    city?: string
    preferredLanguage?: string
  }
  medical: {
    visitPurpose: string
    careNeed: string
    careNeedOther?: string
    expectedTreatmentTime: string
    diagnosis?: string
    stage?: string
    chiefComplaint: string
    pathologySummary?: string
    imagingSummary?: string
    geneticSummary?: string
    treatmentHistory?: string
    medicationHistory?: string
    comorbidities?: string
    allergyHistory?: string
  }
  preferences: {
    selectedRegions: string[]
    budgetRange?: string
    insuranceType?: string
    desiredCity?: string
    urgency?: 'routine' | 'priority' | 'urgent'
  }
  uploadedFiles?: UploadedMedicalFile[]
  parsedFiles?: ParsedMedicalFile[]
}

export type ProfessionalReport = {
  expertMatches?: Array<{
    name: string
    hospital: string
    department: string
    title: string
    focus?:string
    portrait: string | null
    evidence: Array<{source: string; checkedAt: string; facts: Record<string,string>}>
    source: 'partner_directory'
    availabilityConfirmed: false
  }>
  id: string
  date: string
  title: string
  subtitle: string
  patientSnapshot: {
    patient: string
    profile: string
    primaryNeed: string
    diagnosisStatus: string
    dataCompleteness: number
    uploadedFiles: string[]
    parsedFiles: Array<{
      file: string
      status: string
      summary: string
    }>
  }
  executiveSummary: string[]
  diagnosticConclusion: {
    finalImpression: string
    severityInterpretation: string
    indicatorInterpretations: Array<{
      indicator: string
      value: string
      interpretation: string
    }>
    evidenceBasis: string[]
  }
  clinicalAssessment: {
    workingDiagnosis: string
    severity: string
    keyFindings: string[]
    redFlags: string[]
    missingMaterials: string[]
    decisionQuestions: string[]
  }
  treatmentPathway: {
    goal: string
    phases: Array<{
      phase: string
      timeline: string
      actions: string[]
      output: string
    }>
  }
  prognosisComparison: {
    positioning: string
    metrics: Array<{
      metric: string
      currentRisk: string
      chinaReference: string
      note: string
    }>
    conclusion: string
  }
  technologyAdvantages: Array<{
    technology: string
    value: string
    applicability: string
  }>
  costBreakdown: {
    currencyNote: string
    medical: ProfessionalCostCategory
    services: ProfessionalCostCategory
    living: ProfessionalCostCategory
    grandTotal: string
    volatilityNote: string
  }
  countryComparison: Array<{
    flag: string
    country: string
    cost: string
    waitTime: string
    strengths: string
    limitations: string
    fitScore: number
    recommended?: boolean
  }>
  hospitalRecommendations: Array<{
    city: string
    hospital: string
    department: string
    whyFit: string
    preparation: string
    matchScore: number
  }>
  itinerary: Array<{
    dayRange: string
    stage: string
    tasks: string[]
  }>
  servicePlan: Array<{
    service: string
    value: string
  }>
  paymentAndInsurance: string[]
  risksAndDisclaimers: string[]
  nextSteps: string[]
  tabs?: ReportLayoutSection[]
  qualityFlags: string[]
  generatedBy: 'llm' | 'rules'
}

export type ProfessionalCostCategory = {
  title: string
  total: string
  items: Array<{
    item: string
    cost: string
    note: string
  }>
}

export type ProfessionalReportSubmissionResponse = {
  success: true
  submissionId: string
  submissionNo: string
  status: string
  createdAt: string
  report: ProfessionalReport
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 600000,
  withCredentials: true,
})

export type ReportStep = 'preparing' | 'planning' | 'writing' | 'checking'
type OnStep = (step:ReportStep)=>void
export type ReportJob = Pick<ReportSubmissionResponse, 'submissionId'|'submissionNo'>
const jobKey = 'univadoc.pendingAssessment'
export const readReportJob = (): ReportJob | undefined => {
  try {
    const job = JSON.parse(sessionStorage.getItem(jobKey) || 'null')
    if (job && typeof job.submissionId==='string' && typeof job.submissionNo==='string') return job
  } catch { /* Private mode may block session storage. */ }
}
export function saveReportJob(job?:ReportJob) {
  try {
    if (job) sessionStorage.setItem(jobKey,JSON.stringify({submissionNo:job.submissionNo,submissionId:job.submissionId}))
    else sessionStorage.removeItem(jobKey)
  } catch { /* A live request still works without browser storage. */ }
}
export async function reportAccount(){
  const {data}=await api.get<{email:string|null}>('/portal/identity',{timeout:10000})
  return data.email || ''
}
function matchSubmission(result:ReportSubmissionResponse,number:string,job?:string){
  if(result.submissionNo!==number || (job && result.submissionId!==job))throw new Error('REPORT_TASK_CHANGED')
  return result
}
export async function followReportJob(job: ReportJob, signal?:AbortSignal, onStep?:OnStep){
  const {submissionNo,submissionId}=job
  const deadline=Date.now()+600000
  let failures=0
  while(Date.now()<deadline && !signal?.aborted){
    await new Promise(resolve=>setTimeout(resolve,3000))
    try{
      const progress=await api.get<ReportSubmissionResponse>(
        '/report-submissions/'+encodeURIComponent(submissionNo),
        {headers:{'X-Report-Job':submissionId},timeout:20000,signal})
      failures=0
      if(progress.status===202){
        const step=(progress.data as {step?:string}).step
        if(step==='planning' || step==='writing' || step==='checking')onStep?.(step)
        continue
      }
      const result=matchSubmission(progress.data,submissionNo,submissionId)
      saveReportJob()
      return result
    }catch(error){
      if(!axios.isAxiosError(error) || signal?.aborted)throw error
      const code=error.response?.status
      if(error.response?.data?.error==='REPORT_GENERATION_FAILED'||code===404||code===403){
        saveReportJob()
        throw error
      }
      if((code && code<500) || ++failures>=3)throw error
    }
  }
  throw new Error('REPORT_POLL_TIMEOUT')
}

export const createReportSubmission = async (payload: ReportSubmissionPayload,
  accepted?:(job:ReportJob)=>void,signal?:AbortSignal,onStep?:OnStep) => {
  const send=async()=>{
    const response=await api.post<ReportSubmissionResponse>('/report-submissions',payload,{
      headers:{Prefer:'respond-async'},signal})
    if(response.status!==202)return response.data
    const {submissionNo,submissionId}=response.data
    if(!submissionNo||!submissionId)throw new Error('REPORT_TASK_CHANGED')
    const job={submissionNo,submissionId}
    saveReportJob(job)
    accepted?.(job)
    return followReportJob(job,signal,onStep)
  }
  // A pending automatic sign-in shares a cookie across tabs. Never queue a
  // second POST against an identity that may change while the first runs.
  if(typeof navigator!=='undefined' && navigator.locks){
    return navigator.locks.request('univadoc-assessment',{ifAvailable:true},lock=>{
      if(!lock)throw new Error('ASSESSMENT_IN_PROGRESS')
      return send()
    })
  }
  return send()
}

export const getPortalServices = async () => {
  const response = await api.get<PortalServicesResponse>('/portal/me')
  return response.data
}

export const portalFile = (id: string, preview = false) =>
  `${api.defaults.baseURL}/files/${encodeURIComponent(id)}?space=portal${preview ? '&preview=1' : ''}`

export async function portalAction(
  op: string,
  payload: Record<string, unknown>,
  files: File[],
  key: string,
) {
  const body = new FormData()
  if (files.length) {
    body.append('payload', JSON.stringify(payload))
    for (const file of files) body.append('file', file)
  }
  await api.post(`/actions/${op}?space=portal`, files.length ? body : payload, {
    headers: { 'X-HY': '1', 'Idempotency-Key': key },
  })
}

export async function portalLogout() {
  await api.post('/portal/logout', undefined, { headers: { 'X-HY': '1' } })
  saveReportJob()
  try { localStorage.setItem('univadoc.signOut',String(Date.now())) } catch { /* No shared storage */ }
}

export const getReportSubmission = async (submissionNo: string) => {
  const response = await api.get<ReportSubmissionResponse>(`/report-submissions/${encodeURIComponent(submissionNo)}`)
  return matchSubmission(response.data,submissionNo)
}

export const createProfessionalReportSubmission = async (
  payload: ProfessionalReportPayload,
  files: File[],
  orderId?: string,
) => {
  if (!orderId) throw new Error('PAYMENT_REQUIRED')
  const formData = new FormData()
  formData.append('payload', JSON.stringify(payload))
  files.forEach((file) => {
    formData.append('files', file)
  })

  const response = await api.post<ProfessionalReportSubmissionResponse>(
    '/professional-report-submissions',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data', 'X-Report-Order': orderId } },
  )
  return response.data
}

export const getProfessionalReportSubmission = async (submissionNo: string) => {
  const response = await api.get<ProfessionalReportSubmissionResponse>(
    `/professional-report-submissions/${encodeURIComponent(submissionNo)}`,
  )
  return response.data
}


export type ReportOrder = {
  id: string
  free_no: string
  status: 'pending' | 'reported' | 'paid' | 'uploading' | 'generating' | 'failed' | 'completed' | 'cancelled'
  amount: string | null
  currency: string | null
  paid_at: string | null
  professional_no: string | null
  created_at: string
  updated_at: string
}

export async function startReportUpgrade(submissionNo: string) {
  return (await api.post<ReportOrder>('/report-orders', { submissionNo })).data
}

export async function readReportOrder(id: string) {
  return (await api.get<ReportOrder>('/report-orders/' + encodeURIComponent(id))).data
}

export async function notifyOfflinePayment(id: string) {
  await api.post('/report-orders/' + encodeURIComponent(id) + '/paid-notice', {})
  return readReportOrder(id)
}
