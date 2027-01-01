import assert from 'node:assert/strict'
import { test } from 'node:test'
import { amount, assessmentScope, chargeLines, listedAmount, medicalShares, planAmount, sum } from '../src/utils/aning.ts'

const charge = (low, high = low) => ({ cny: [low, high] })

test('an assessment card describes only the selected service, in the report language', () => {
  for (const item of ['专科门诊初诊', 'Consultation and records review', 'Konsultasi opini kedua',
    'Lawatan pertama ke klinik pakar', 'Consulta de oftalmologia']) {
    assert.equal(assessmentScope({ standard: 'A', medical: [{ item }] }), item)
  }
  const standard = '第二意见评估与病理会诊'
  assert.equal(assessmentScope({ standard, medical: [{ item: '会诊' }, { item: '病理复核' }] }), standard)
})

test('printed package totals keep the stated fractional amounts', () => {
  assert.equal(listedAmount(4864.8), '¥4,864.8')
  assert.equal(listedAmount(5817.8, 'CNY '), 'CNY 5,817.8')
  assert.equal(listedAmount(103.05), '¥103.05')
})

test('both ends of a plan use the same currency and a missing charge stays unpriced', () => {
  assert.equal(planAmount([89600, 269800]), '¥89,600 – ¥269,800')
  assert.equal(planAmount([2000, 2000]), '¥2,000')
  assert.equal(planAmount(null), '')
  assert.equal(amount([89600, 269800]), 'CNY 89,600 – 269,800')
  assert.deepEqual(medicalShares([charge(1), { cny: null }], 'en'), [])
  assert.deepEqual(medicalShares([], 'en'), [])
})

test('fen survive itemisation, the plan, and addition before whole-dollar conversion', () => {
  const range = sum([charge(4864.8, 4864.99), charge(0.1, 2.02)])
  assert.deepEqual(range, [4864.9, 4867.01])
  assert.equal(planAmount([4864.8, 4864.8]), listedAmount(4864.8))
  assert.equal(planAmount(range), '¥4,864.9 – ¥4,867.01')
  assert.equal(amount(range), 'CNY 4,864.9 – 4,867.01')
  assert.equal(amount([0.01, 0.05]), 'CNY 0.01 – 0.05')
  assert.equal(amount(range.map(n => n / 6.6665), 'USD'), 'USD 730')
  assert.equal(amount([100.49, 100.5], 'USD'), 'USD 100 – 101')
})

test('unpriced items keep their scope without creating a zero charge or a whole-treatment total', () => {
  const review = { item: 'Review', note: 'Once', cny: [200, 400] }
  const product = { item: 'Product', note: 'Depends on eligibility', cny: null }
  const stay = { item: 'Stay', note: 'Ask about admission', cny: null }
  const testing = { item: 'Testing', note: 'Ask about admission', cny: null }
  const lines = [stay, review, product, testing]
  const { priced, separate } = chargeLines(lines)
  assert.deepEqual(priced, [review])
  assert.deepEqual(sum(priced), [200, 400])
  assert.equal(sum(lines), null)
  assert.deepEqual(medicalShares(lines, 'en'), [])
  assert.deepEqual(separate, [
    { names: ['Stay', 'Testing'], note: stay.note },
    { names: ['Product'], note: product.note },
  ])
  assert.deepEqual(chargeLines([review]).separate, [])
  assert.deepEqual(chargeLines([product]).priced, [])
  assert.deepEqual(chargeLines([]), { priced: [], separate: [] })
})

test('ties keep the order of the report and range sizes use midpoints', () => {
  assert.deepEqual(medicalShares([charge(3), charge(1, 5), charge(2, 4)], 'zh'), ['34%', '33%', '33%'])
  assert.deepEqual(medicalShares([charge(200, 600), charge(100)], 'en'), ['80%', '20%'])
  assert.deepEqual(medicalShares([charge(1), charge(249)], 'pt'), ['0,4%', '99,6%'])
})

for (const locale of ['zh', 'en', 'pt', 'ms', 'id']) {
  test(locale + ' · medical shares add to 100% without rounding a positive charge down to zero', () => {
    for (const items of [
      [charge(800, 2000), charge(1200, 3000), charge(30000, 60000), charge(6000, 15000),
        charge(30000, 90000), charge(8000, 20000)],
      [charge(10), charge(52000), charge(80000, 98500)],
      [charge(1), charge(20000000)],
      ...Array.from({ length: 12 }, (_, n) => Array.from({ length: n + 1 }, () => charge(100))),
    ]) {
      const saved = structuredClone(items)
      const shares = medicalShares(items, locale).map(x => Number(x.slice(0, -1).replace(',', '.')))
      assert.equal(shares.length, items.length)
      assert.ok(shares.every(x => x > 0))
      assert.ok(Math.abs(shares.reduce((a, b) => a + b, 0) - 100) < 1e-10)
      const total = sum(items).reduce((a, b) => a + b)
      items.forEach(({ cny }, i) => {
        assert.ok(Math.abs(shares[i] - 100 * (cny[0] + cny[1]) / total) < 1)
      })
      assert.deepEqual(items, saved)
    }
  })
}
