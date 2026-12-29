import assert from 'node:assert/strict'
import { test } from 'node:test'
import { commonClinicalText, comparisonRows, hospitalDetails, visibleRoutes } from '../src/services/reportComparisonRows.ts'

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

test('share a clinical explanation only when every country describes the same service identically', () => {
  const a=route('China','All-on-4'), b=route('UK','All-on-4')
  assert.equal(commonClinicalText([a,b],'tech'),a.tech)
  assert.equal(commonClinicalText([a,{...b,method:'All-on-6'}],'outcome'),'')
  assert.equal(commonClinicalText([a,{...b,tech:'review only'}],'tech'),'')
  assert.equal(commonClinicalText([a,b,{...a,tech:''}],'tech'),'')
  assert.equal(commonClinicalText([a],'outcome'),'')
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
