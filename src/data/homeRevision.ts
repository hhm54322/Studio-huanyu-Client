import type { HomeSourceAction } from '@/components/common/HomeSourceNode.vue'

const yahooFinanceHref = 'https://finance.yahoo.com/healthcare/articles/univadoc-launches-ai-powered-platform-130000829.html'
const streetInsiderHref = 'https://www.streetinsider.com/Globe+Newswire/Univadoc+Launches+AI-Powered+Platform+Connecting+Global+Patients+to+China%27s+Leading+Hospitals/27405500.html'
export const homeRevisionActions: Record<string, HomeSourceAction> = {}
export const homeRevisionAttributes: Record<string, Record<string, string | boolean>> = {}
export const homeDepartmentHeadingIds: Record<string, string> = {
  '4930:4270': '4930:4278',
  '4930:4283': '4930:4289',
  '4930:4294': '4930:4299',
  '4930:4304': '4930:4309',
  '4930:4314': '4930:4321',
  '4930:4326': '4930:4332',
}
const source = (id: number) => `4930:${id}`
export const homeJourneyStages = [
  { no:'01', section:3041, anchor:'home-why', title:'为什么来中国就医？', linkNode:source(3243), circleNode:source(3244) },
  { no:'02', section:3255, anchor:'home-matching', title:'根据需求对接医院与医生', linkNode:source(3246), circleNode:source(3247) },
  { no:'03', section:3386, anchor:'home-cost-planning', title:'提前沟通费用与安排', linkNode:source(3249), circleNode:source(3250) },
  { no:'04', section:3498, anchor:'home-care-contact', title:'从出发到回国保持联系', linkNode:source(3252), circleNode:source(3253) },
]
function links(ids: number[], href: string, external = false) {
  for (const id of ids) homeRevisionActions[source(id)] = { href, external }
}
function action(ids: number[], kind: string) {
  for (const id of ids) homeRevisionActions[source(id)] = { action: kind }
}
function outline(ids: number[]) {
  for (const id of ids) attribute(id, 'data-home-outline')
}
function attribute(id: number, key: string, value: string | boolean = true) {
  homeRevisionAttributes[source(id)] = { ...homeRevisionAttributes[source(id)], [key]: value }
}
action([2951,3635,5171,5179,5205], 'consultation')
homeRevisionActions[source(5333)] = { action:'consultation', label:'问问寰宇小助手' }
links([2958], '#home-process')
links([2989], '#home-why')
links([3002], '#home-assessment')
links([3015], '#home-trust')
links([3028], '#home-cta')
links([3639,4348,5175], '/report')
homeRevisionAttributes[source(3643)] = {
  'data-home-report-preview': true,
  tabindex: '0',
  role: 'region',
  'aria-label': '来华就医可行性报告',
}
links([4686,4693,4700,4707,4715], '/hospitals')
homeRevisionActions[source(4208)] = { href: yahooFinanceHref, external: true, label: '《雅虎财经》' }
homeRevisionActions[source(4229)] = { href: streetInsiderHref, external: true, label: '《华尔街内参》' }
attribute(4208,'data-home-media','yahoo')
attribute(4229,'data-home-media','streetinsider')
links([4338], '/diseases-technologies')
links([4343], '/cases')
for (const [index, id] of [3145,3161,3177,3193,3209,3225].entries()) action([id], `why:${index}`)
for (const [index, id] of [4729,4760,4792,4824].entries()) action([id], `doctor:${index}`)
outline([
  2989, 3002, 3015, 3028,                              // Journey
  3145, 3161, 3177, 3193, 3209, 3225,                  // Why China
  3273, 3278, 3286, 3338, 3362, 3450, 3474, 3562, 3586, // Matching, costs and follow-up
  4208, 4229,                                         // Media
  4270, 4283, 4294, 4304, 4314, 4326,                  // Specialties
  4403, 4456, 4463, 4470,                              // Milestones and leadership
  4637, 4647, 4657, 4667,                              // Coordinators
  4686, 4693, 4700, 4707, 4729, 4760, 4792, 4824,       // Hospitals and experts
])
for (const id of [3145,3161,3177,3193,3209,3225,4208,4229]) attribute(id,'data-home-card-clip','content')
attribute(4403, 'data-home-card-clip', 'background')
for (const id of [4637,4647,4657,4667]) attribute(id,'data-home-card-clip','split')
for (const id of [4686,4693,4700,4707]) attribute(id,'data-home-card-radius')
for (const id of [2996,3009,3022,3035,3155,3171,3187,3203,3219,3235,4224,4245,4754,4786,4818,4849]) {
  attribute(id,'data-home-card-cta')
}
for (const id of [3149,3165,3181,3197,3213,3229]) attribute(id,'data-home-card-copy')
for (const id of [3145,3161,3177,3193,3209,3225,4729,4760,4792,4824]) attribute(id,'aria-haspopup','dialog')
for (const headingId of Object.values(homeDepartmentHeadingIds)) {
  homeRevisionAttributes[headingId] = { id: `home-department-${headingId}` }
}
