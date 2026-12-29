import type { AningReport } from './aning'

type Route = AningReport['world']['routes'][number]

type Hospital = AningReport['team']['hospitals'][number]
const details = ['profile', 'tech', 'mdt', 'international', 'fit'] as const

// Keep recommendations, qualifications, prices and timing attached to
// their hospital. Share a note only if every visible centre says the same.
export function hospitalDetails(hospitals: Hospital[]) {
  const common = new Set<typeof details[number]>()
  const first = hospitals[0]
  if (first && hospitals.length > 1) {
    for (const field of ['mdt', 'international'] as const) {
      if (first[field]?.trim() && hospitals.every(h => h[field]?.trim() === first[field].trim())) {
        common.add(field)
      }
    }
  }
  const lines = (site: Hospital, shared: boolean) => details.flatMap((field, index) =>
    common.has(field) === shared ? [{ index, value: site[field] }] : [],
  )
  return { rows: hospitals.map(site => lines(site, false)), shared: first ? lines(first, true) : [] }
}

// Limit normalization to punctuation and interchangeable spelling. Laterality,
// number of implants, service scope and the approach are clinically significant.
function methodKey(value: string) {
  return value.normalize('NFKC').toLowerCase()
    .replace(/[-‐‑‒–—]/g, '-')
    .replace(/\s+/g, ' ').trim()
    .replace(/(全(?:膝|髋))关节(置换)/g, '$1$2')
    .replace(/all[ -]?on[ -]?([46])\b/g, 'all-on-$1')
}

// One explanation across identical procedures. Prices, timing, scores and
// hospital experience always retain their separate country columns.
export function commonClinicalText(routes: Route[], field: 'tech' | 'outcome') {
  const first = routes[0]
  if (!first?.method || routes.length < 2 || !first[field]?.trim() || first[field].trim() === '—') return ''
  const method = methodKey(first.method)
  return routes.every(r => methodKey(r.method) === method && r[field] === first[field]) ? first[field] : ''
}

export function visibleRoutes(data: AningReport) {
  const { routes } = data.world
  if (!data.budget.singlePlan) return routes
  // Only the empty second domestic slot is a placeholder. Other countries
  // can still have two real offers. Keep the original source order intact.
  return routes.filter((r, i) => !(i === 1 && r.country === routes[0]?.country &&
    r.method === data.budget.alternative && !r.local && !r.usd))
}

export function comparisonRows(data: AningReport) {
  const method = methodKey(data.budget.standard)
  const countries = new Map<string, Route[]>()
  for (const r of visibleRoutes(data)) {
    const group = countries.get(r.country) ?? []
    group.push(r)
    countries.set(r.country, group)
  }
  // Section 2 retains every quote. Section 3 first looks for the same
  // service across countries, including an alternative in a different order.
  const rows = [...countries.values()].map(options => ({
    options,
    match: options.find(r => r.priceComparable === true && method && (r.usd || r.local) && methodKey(r.method) === method &&
      !/不宜直接比价|不可直接比较|not (?:directly )?comparable/i.test(r.tech)),
  }))
  // A missing quote says nothing about the identity of the service. Keep
  // descriptive rows aligned even when the alternative was listed first.
  const same = rows.map(({ options }) =>
    options.find(r => method && methodKey(r.method) === method),
  )
  const sameService = same.length > 1 && same.every(Boolean)
  const matched = rows.flatMap(r => r.match ? [r.match] : [])
  const comparable = !!rows[0]?.match && matched.length > 1
  // With no like-for-like group, show each actual service by name and its
  // logistics, never side-by-side prices, wait estimates, scores or rankings.
  const table = comparable ? matched : rows.flatMap(({options}, i) => {
    const r = sameService ? same[i] : options[0]
    if (!r?.method) return []
    // A single domestic estimate can be repeated, never charted against
    // unrelated or unsupported foreign prices.
    const quote = sameService && i === 0 && rows[i]?.match === r
    return [{ ...r, usd: quote ? r.usd : null, local: quote ? r.local : null,
      scores: [], days: null, outcome: sameService ? r.outcome : '' }]
  })
  return { table, comparable, sameService, complete: comparable && matched.length === rows.length }
}
