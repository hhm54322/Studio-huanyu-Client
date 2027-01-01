export type Range = [number, number] | null

// Describe exactly the priced service, without adding records review or
// examinations to a consultation. Multi-item totals refer to the named plan.
export function assessmentScope(budget: { standard: string; medical: { item: string }[] }) {
  return budget.medical.length === 1 ? budget.medical[0]!.item : budget.standard
}

// An absent price is neither a free service nor an amount to include in a
// subtotal. Keep each explanation with the line(s) to which it belongs.
export function chargeLines<T extends { item: string; cny: Range; note: string }>(items: T[]) {
  const priced: T[] = []
  const separate = new Map<string, string[]>()
  for (const item of items) {
    if (item.cny) priced.push(item)
    else {
      const note = item.note.replace(/https?:\/\/\S+/gi, '').trim()
      const names = separate.get(note) ?? []
      names.push(item.item)
      separate.set(note, names)
    }
  }
  return { priced, separate: Array.from(separate, ([note, names]) => ({ note, names })) }
}

export function sum(items: { cny: Range }[]): Range {
  if (!items.length || items.some((row) => !row.cny)) return null
  // Sum in fen so an itemised bill, a package price and the headline agree.
  const fen = items.reduce<[number, number]>(
    (a, b) => [a[0] + Math.round(b.cny![0] * 100), a[1] + Math.round(b.cny![1] * 100)],
    [0, 0],
  )
  return [fen[0] / 100, fen[1] / 100]
}
export function mid(r: Range) {
  return r ? (r[0] + r[1]) / 2 : 0
}

// Only the legend is rounded. Allocate the remaining percentage points to
// the largest remainders and keep a small, positive charge visible.
export function medicalShares(items: { cny: Range }[], locale: string) {
  const total = mid(sum(items))
  if (!total) return []
  const percentages = items.map(({ cny }) => (100 * mid(cny)) / total)
  const smallest = Math.min(...percentages.filter(value => value > 0))
  const decimals = Math.min(12, Math.max(0, Math.ceil(-Math.log10(smallest))))
  const scale = 10 ** decimals
  const exact = percentages.map(value => value * scale)
  const units = exact.map(Math.floor)
  const left = 100 * scale - units.reduce((sum, value) => sum + value, 0)
  const order = exact.map((value, index) => ({ index, remainder: value - units[index] }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index)
  for (const { index } of order.slice(0, left)) units[index]++
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: decimals })
  return units.map(value => format.format(value / scale) + '%')
}

export function amount(r: Range, unit = 'CNY') {
  if (!r) return ''
  const values = r.map((n) => unit === 'CNY' ? listedAmount(n, '') : Math.round(n).toLocaleString('en-US'))
  return unit + ' ' + [...new Set(values)].join(' – ')
}

export function planAmount(r: Range) {
  return amount(r).replace(/^CNY /, '¥').replace(' – ', ' – ¥')
}

// These are individual published totals, not a price range. Preserve fen.
export function listedAmount(n: number, unit = '¥') {
  return unit + n.toLocaleString('en-US', { maximumFractionDigits: 2 })
}
