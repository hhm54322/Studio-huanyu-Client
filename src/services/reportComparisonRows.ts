import type { AningReport } from './aning'

type Route = AningReport['world']['routes'][number]

// Limit normalization to punctuation and interchangeable spelling. Laterality,
// number of implants, service scope and the approach are clinically significant.
function methodKey(value: string) {
  return value.normalize('NFKC').toLowerCase()
    .replace(/[-‐‑‒–—]/g, '-')
    .replace(/\s+/g, ' ').trim()
    .replace(/(全(?:膝|髋))关节(置换)/g, '$1$2')
    .replace(/all[ -]?on[ -]?([46])\b/g, 'all-on-$1')
}

export function comparisonRows(data: AningReport) {
  const method = methodKey(data.budget.standard)
  const countries = new Map<string, Route[]>()
  for (const r of data.world.routes) {
    const group = countries.get(r.country) ?? []
    group.push(r)
    countries.set(r.country, group)
  }
  // Section 2 retains every quote. Section 3 first looks for the same
  // service across countries, including an alternative in a different order.
  const rows = [...countries.values()].map(options => ({
    options,
    match: options.find(r => method && (r.usd || r.local) && methodKey(r.method) === method &&
      !/不宜直接比价|不可直接比较|not (?:directly )?comparable/i.test(r.tech)),
  }))
  const matched = rows.flatMap(r => r.match ? [r.match] : [])
  const comparable = !!rows[0]?.match && matched.length > 1
  // With no like-for-like group, show each actual service by name and its
  // logistics, never side-by-side prices, wait estimates, scores or rankings.
  const table = comparable ? matched : rows.flatMap(({options}) => {
    const r = options[0]
    if (!r?.method) return []
    return [{ ...r, usd: null, local: null, scores: [], days: null, outcome: '' }]
  })
  return { table, comparable, complete: comparable && matched.length === rows.length }
}
