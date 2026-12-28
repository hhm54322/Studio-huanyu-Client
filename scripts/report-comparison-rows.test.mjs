import assert from 'node:assert/strict'
import { test } from 'node:test'
import { comparisonRows } from '../src/services/reportComparisonRows.ts'

const route = (country, method) => ({ country, method, tech: method, usd: [1, 2], local: [2, 4],
  scores: [1, 2, 3, 4, 5], days: [1, 2], outcome: 'test' })
const check = (standard, ...routes) => comparisonRows({ budget: { standard }, world: { routes } })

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
