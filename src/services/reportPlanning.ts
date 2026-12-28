import { translateSiteCopy } from '@/i18n/siteCopy'
import type { Locale } from '@/i18n/languages'
import type { AningReport } from './aning'

// The locale belongs to the generated document, even after a site language change.
export function planning(report: AningReport, locale: Locale) {
  const { budget, pricing, world } = report
  const tx = (s: string) => translateSiteCopy(s, locale)
  const labels = {
    tests: tx("补充分期检查要多久"),
    included: tx("如需补查，已计入在华停留时间"),
    optional: tx("初诊时，医生会判断你是否需要补查"),
    budget: tx("来华看一次门诊要花多少钱"),
    world: tx("在不同国家看初诊，分别要多少钱"),
    dimensions: tx("费用 · 看诊内容 · 就诊安排"),
    countries: tx("先看同一项服务在各地要花多少钱。机票和住宿另算。"),
    service: tx("就诊项目"),
    contents: tx("看诊内容"),
    result: tx("能弄清什么"),
    takeaway: tx("这张表怎么看，阿宁帮你划重点"),
    specialist: tx("初诊时，哪些医生能帮到你"),
    path: tx("从准备初诊到回国复查，一共分四步"),
    itinerary: tx("出发前准备什么、到院看什么、回国后怎么复查"),
    fee: tx("初诊评估预算"),
    items: tx("评估与检查"),
    total: tx("评估费用合计"),
    scope: tx("含初诊和已有资料复核，补查另计"),
    clinic: tx("以行前完成病历预审和远程会诊为前提"),
    centre: tx("含初诊和按需补查，不含后续治疗"),
    stay: tx("暂无可核实区间"),
    stayNote: tx("需核对检查和复诊日期"),
    course: tx("治疗周期"),
    decision: tx("尚未确定方案"),
    condition: tx("先看病理类型和分期，再定治疗方案"),
    insufficient: tx("缺少可核实的对应服务或方案依据，暂不评分。"),
    urgent: tx("需先处理紧急情况，暂不评分。"),
    mismatch: tx("需先确认就诊专科，暂不评分。"),
    conflict: tx("这份报告的比较项目不一致，无法直接比较费用或疗效。请重新生成评估。"),
    access: tx("就诊安排"),
    table: tx("一张表看懂各地差别"),
  }
  if (budget.medical.length > 1) labels.scope = tx("初诊及检查按明细估算，后续治疗另计")
  const planningOnly = budget.schedule?.planningOnly ??
    (/仅评估与计划|planning only/i.test(budget.standardNote) &&
      /不含治疗实施|excludes treatment/i.test(budget.standardNote))
  if (planningOnly) {
    labels.fee = tx("评估与计划预算")
    labels.budget = tx("来华评估与制定计划要花多少钱")
    labels.items = tx("评估与计划")
    labels.total = tx("评估与计划费用合计")
    labels.scope = tx("含评估与计划设计，后续治疗另计")
  }
  if (planningOnly || (budget.schedule?.reviewOnly && world.routes.some(r => r.method !== budget.standard && r.method !== budget.alternative))) {
    labels.world = tx("各地有哪些就诊项目，分别要多少钱")
    labels.countries = tx("请先核对就诊项目和费用范围，初诊与治疗不能直接比价。")
  }
  const basis = budget.scoreBasis
  const status = basis && 'status' in basis ? basis.status : undefined
  const triage = status === 'urgent' || status === 'mismatch'
  const evidence = triage ? [] : pricing?.references ?? []
  const review = !!(budget.schedule?.reviewOnly || planningOnly) && !triage
  const source = (id: string, page: string) => evidence.find(r =>
    r.id === id && r.checkedAt && r.url === 'https://chinamedservices.com/' + page + '/' &&
    r.planningDays && r.planningDays[0] > 0 && r.planningDays[1] >= r.planningDays[0],
  )
  const itinerary = source('oncologyArrival', 'cancer-treatment-wait-times-china')
  const general = source('consultationArrival', 'china-medical-visa-faq')
  const first = itinerary?.planningDays ?? general?.planningDays
  // A coordinated itinerary describes a planning interval, never an available slot.
  if (!itinerary) {
    labels.clinic = tx("行前已预约，具体日期以医院确认为准")
    labels.condition = tx("初诊后根据检查结果和就诊目标确定")
  }
  const stay = review && !planningOnly ? source('consultationStay', 'pre-china-hospital-consult-checklist')?.planningDays : undefined
  const tests = review && !planningOnly ? itinerary?.stagingDays : undefined
  // Legacy reports may attach an operation's data to a radiotherapy heading.
  const conflict = world.routes.some(r =>
    /(?:IMRT|SBRT|放疗|radiotherapy|radioterapia)/i.test(r.method) &&
    /(?:肺叶切除|切除肺叶|lobectom)/i.test(r.tech) && !/不含|不适合|无法|不能|ineligible|unfit|instead of|without/i.test(r.tech))
  return { labels, first, stay, tests, conflict, planningOnly, review, reason: triage ? labels[status] : labels.insufficient }
}
