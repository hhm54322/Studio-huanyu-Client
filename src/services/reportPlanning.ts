import { translateSiteCopy } from '@/i18n/siteCopy'
import { assessmentScope } from '@/utils/aning'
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
    budget: tx("这次来华评估要花多少钱"),
    world: tx("在各地做评估，分别要多少钱"),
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
    scope: assessmentScope(budget),
    clinic: tx("按行前已完成病历预审和远程会诊估算"),
    centre: tx("为初诊和可能的补查预留，治疗时间另算"),
    stay: tx("视检查安排而定"),
    stayNote: tx("预留等结果和复诊的时间"),
    visitDate: tx("按预约日期面诊"),
    course: tx("治疗周期"),
    decision: tx("尚未确定方案"),
    condition: tx("先看病理类型和分期，再定治疗方案"),
    contact: tx("咨询来华就医方案和费用"),
    mismatch: tx("请核对就诊专科和病情描述"),
    conflict: tx("这份报告的比较项目不一致，无法直接比较费用或疗效。请重新生成评估。"),
    access: tx("就诊安排"),
    table: tx("一张表看懂各地差别"),
  }
  if (budget.screeningOffers) {
    labels.scope = budget.guide?.captions[0] || budget.standard
    labels.fee = tx("自费预算")
    labels.budget = tx("体检筛查") + ' · ' + tx("自费预算")
    labels.items = tx("体检筛查")
  }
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
  const status = basis && 'status' in basis && (basis.status === 'urgent' || basis.status === 'mismatch')
    ? basis.status : report.alert ? 'urgent' : undefined
  // Urgent symptoms add a warning to the same report. Only a specialty
  // mismatch makes that department's treatment and price unsuitable.
  const triage = status === 'mismatch'
  const caution = status === 'urgent'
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
    labels.clinic = tx("行前约好门诊时的参考时间")
    labels.condition = tx("初诊后根据检查结果和就诊目标确定")
  }
  // This reference covers only the first appointment and any testing, even
  // when the treatment itself is also included in the medical estimate.
  const stay = source('consultationStay', 'pre-china-hospital-consult-checklist')?.planningDays
  const tests = review && !planningOnly ? itinerary?.stagingDays : undefined
  // Legacy reports may attach an operation's data to a radiotherapy heading.
  const conflict = world.routes.some(r =>
    /(?:IMRT|SBRT|放疗|radiotherapy|radioterapia)/i.test(r.method) &&
    /(?:肺叶切除|切除肺叶|lobectom)/i.test(r.tech) && !/不含|不适合|无法|不能|ineligible|unfit|instead of|without/i.test(r.tech))
  const focus=basis && 'focus' in basis ? basis.focus : undefined
  const scoreLabel=triage || caution ? tx("当前行程可行性评分") :
    focus==='consultation' ? tx("来华初诊可行性评分") :
    focus==='resources' ? tx("就医资源准备评分") : tx("来华就医可行性评分")
  const scoreNote=triage ? tx("先核对就诊方向再安排行程") :
    caution ? tx("请先及时就医，暂缓跨境行程") :
    focus==='consultation' ? tx("评估专科接诊和初诊安排") :
    focus==='resources' ? tx("先确认相应专科和服务条件") :
    tx("综合评估接诊、技术、流程、费用、时间和服务")
  return { labels, first, stay, tests, conflict, planningOnly, review, triage, caution, scoreLabel, scoreNote }
}
