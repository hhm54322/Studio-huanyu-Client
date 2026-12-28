export type Range = [number, number] | null
export function sum(items: { cny: Range }[]): Range {
  if (!items.length || items.some((row) => !row.cny)) return null
  return items.reduce<[number, number]>(
    (a, b) => [a[0] + b.cny![0], a[1] + b.cny![1]],
    [0, 0],
  )
}
export function mid(r: Range) {
  return r ? (r[0] + r[1]) / 2 : 0
}
export function amount(r: Range, unit = 'CNY') {
  if (!r) return ''
  return (
    unit + ' ' + [...new Set(r.map((n) => Math.round(n).toLocaleString('en-US')))].join(' – ')
  )
}
