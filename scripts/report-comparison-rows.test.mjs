import assert from 'node:assert/strict'
import { test } from 'node:test'
import { accessRows, distinctAxis, hasDifferences, marketPrice, pricedRoutes, comparisonRows, hospitalDetails, visibleRoutes } from '../src/services/reportComparisonRows.ts'

test('shared hospital guidance never erases a difference or detaches a clinical recommendation', () => {
  const a = { profile:'Specialist', tech:'Review', fit:'Second opinion', mdt:'Ask which teams', international:'Passport' }
  const b = { ...a, international:'Passport and translation' }
  const c = { ...a, mdt:'Ask which teams first' }
  assert.deepEqual(hospitalDetails([]), { rows:[], shared:[] })
  assert.equal(hospitalDetails([a]).rows[0].length, 5)
  const pair = hospitalDetails([a, b])
  assert.deepEqual(pair.shared, [{ index:2, value:a.mdt }])
  assert.deepEqual(pair.rows.map(row => row.find(v => v.index === 3).value), [a.international,b.international])
  assert.deepEqual(hospitalDetails([a, b, c]).shared, [])
  assert.equal(hospitalDetails([a, a]).rows[0].length, 3)
})

const route = (country, method) => ({ country, method, priceComparable: true, tech: method, usd: [1, 2], local: [2, 4],
  scores: [1, 2, 3, 4, 5], days: [1, 2], outcome: 'test' })
const check = (standard, ...routes) => comparisonRows({ budget: { standard }, world: { routes } })

test('only show actual differences, excluding missing or identical text', () => {
  assert.equal(distinctAxis(['consultation', 'Consultation.']), false)
  assert.equal(distinctAxis(['检查', '检查。']), false)
  assert.equal(distinctAxis(['诊查', '', '会诊']), false)
  assert.equal(distinctAxis(['—', 'consultation']), false)
  const home=route('China','All-on-4'), abroad=route('UK','All-on-4')
  assert.equal(hasDifferences([home,abroad]),false)
  assert.equal(hasDifferences([home,{...abroad,tech:'review only'}]),true)
  assert.equal(hasDifferences([home,{...abroad,usd:[2,3]}]),true)
})

test('only skip an explicitly absent second domestic option, never a real unpriced service', () => {
  const budget = { standard: 'Consultation', alternative: 'None', singlePlan: true }
  const routes = [route('China', 'Consultation'), { ...route('China','None'), local: null, usd: null },
    route('Japan','Consultation'), route('Japan','Review')]
  const data = { budget, world: { routes } }
  assert.deepEqual(visibleRoutes(data), [routes[0], routes[2], routes[3]])
  budget.singlePlan = false
  assert.deepEqual(visibleRoutes(data), routes)
  assert.equal(routes.length, 4)
})

test('finds matching alternatives by procedure, omits unrelated prices', () => {
  const result = check('全髋关节置换',route('中国','全髋置换'),route('英国','全膝置换'),
    route('英国','全髋关节置换'),route('日本','单髁置换'))
  assert.equal(result.comparable,true)
  assert.equal(result.complete,false)
  assert.deepEqual(result.table.map(r=>r.method),['全髋置换','全髋关节置换'])
  assert.equal(check('All-on-4',route('China','All-on-4'),route('UK','All on 4')).complete,true)
})

test('shows actual services without implying comparability of price, time or efficacy', () => {
  const original = route('UK','lobectomy')
  const result = check('IMRT',route('China','IMRT'),original)
  assert.equal(result.comparable,false)
  assert.equal(result.table[1].method,'lobectomy')
  for (const row of result.table) {
    for (const key of ['days','usd','local']) assert.equal(row[key],null)
    assert.deepEqual(row.scores,[])
    assert.equal(row.outcome,'')
  }
  assert.deepEqual(original.usd,[1,2])
  assert.equal(check('All-on-4',route('China','All-on-4'),route('UK','All-on-6')).comparable,false)
  assert.equal(check('A',route('China','A'),{...route('UK','A'),tech:'不宜直接比价'}).comparable,false)
})

test('missing quotes do not turn identical services into different services', () => {
  const pending = { ...route('UK', 'Review'), usd: null, local: null }
  const result = check('Review', route('China', 'Review'), route('UK','Operation'),pending)
  assert.equal(result.sameService, true)
  assert.equal(result.comparable, false)
  assert.deepEqual(result.table.map(r=>r.method), ['Review','Review'])
  assert.deepEqual(result.table.map(r=>r.usd), [[1,2],null])
  assert.equal(result.table[1].outcome,'test')
  assert.equal(check('Review',route('China','Review'),route('UK','Operation')).sameService,false)
  const unknown = check('Review',{...pending,country:'China'},route('UK','Review'))
  assert.ok(unknown.table.every(r=>!r.usd && !r.local && !r.days))
})

test('equal service labels alone cannot authorize comparing two prices', () => {
  for (const flag of [false, undefined]) {
    const foreign = { ...route('UK', 'First consultation'), priceComparable: flag }
    const home = route('China', 'First consultation')
    const result = check(home.method, home, foreign)
    assert.equal(result.comparable, false)
    assert.equal(result.sameService, true)
    assert.equal(result.table[1].usd, null)
    assert.equal(result.table[1].local, null)
    assert.equal(result.table[1].days, null)
    assert.deepEqual(result.table[1].scores, [])
    assert.deepEqual(foreign.usd, [1,2])
    assert.equal(check(home.method, { ...home, priceComparable: flag }, route('UK', home.method)).comparable, false)
  }
})

test('fee tables display genuine amounts only and preserve a lower bound', () => {
  const home = { ...route('China','First visit'), currency:'CNY', local:[600,900] }
  const from = { ...route('UK','First visit'), currency:'GBP', local:[330,330], visitQuote:{from:true} }
  const data = { budget:{standard:'First visit'}, world:{routes:[home,from,
    ...[null,[0,0],[11,10],[-1,3],[NaN,45]].map(local => ({...home,usd:null,local}))]} }
  assert.deepEqual(pricedRoutes(data).map(r=>marketPrice(r)),['CNY 600–900','GBP 330+'])
  assert.equal(comparisonRows(data).comparable,false)
  assert.equal(marketPrice({...home,local:null,usd:[45,45]}),'USD 45')
  assert.equal(marketPrice({...home,local:null,usd:null}),'')
})

test('the decision table does not confuse diagnostic work-ups or planning with a single visit', () => {
  const clinic = (country, scope) => ({...route(country,'First visit'),visitQuote:{scope,facility:country+' clinic'}})
  const data = check('First visit',clinic('China','consultation'),clinic('USA','surgicalPlan'),
    clinic('Singapore','consultation'),clinic('Japan','initialAssessment'))
  assert.deepEqual(data.table.map(x=>x.country),['China','Singapore'])
  assert.equal(data.complete,false)
})

test('admission guidance is complete and distinct from fee examples', () => {
  const china = { ...route('China','Assessment'), accessExample:{site:'Coordination',arrangement:'Book',preparation:'Call first'} }
  const uk = { ...route('UK','Consultation'), accessExample:{site:'Hospital',arrangement:'Referral',preparation:'Bring reports'} }
  const view = (...routes)=>accessRows({budget:{},world:{routes}})
  assert.deepEqual(view(china,china,uk,uk),[china,uk])
  assert.deepEqual(view(china,{...uk,accessExample:{...uk.accessExample,site:''}}),[])
  assert.deepEqual(view({...china,accessExample:undefined},uk),[])
})
