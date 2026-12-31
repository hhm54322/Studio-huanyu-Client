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

// Blank or repeated cells are not decision points. Punctuation variants
// from two localizations do not justify another axis in a comparison.
export function distinctAxis(values: (string | undefined)[]) {
  const cells = values.map(value => value?.normalize('NFKC').trim().toLowerCase()
    .replace(/\s+/g, ' ').replace(/[?!。.!]+$/u, ''))
  return cells.every(value => value && !/^(?:[-–—]+|n\/a|tbd|待核实|待确认)$/i.test(value)) &&
    new Set(cells).size > 1
}

export function hasDifferences(rows: Route[]) {
  return (['tech', 'wait', 'outcome', 'experience'] as const)
    .some(k => distinctAxis(rows.map(r => r[k]))) ||
    distinctAxis(rows.map(r => r.usd?.join('–'))) ||
    (rows.every(r => r.scores.length === 5 && r.scores.every(n => n != null)) &&
      new Set(rows.map(r => r.scores.join(','))).size > 1)
}

export function visibleRoutes(data: AningReport) {
  const { routes } = data.world
  if (!data.budget.singlePlan) return routes
  // Only the empty second domestic slot is a placeholder. Other countries
  // can still have two real offers. Keep the original source order intact.
  return routes.filter((r, i) => !(i === 1 && r.country === routes[0]?.country &&
    r.method === data.budget.alternative && !r.local && !r.usd))
}

function positiveRange(values: Route['local']): values is [number, number] {
  return !!values && values.length === 2 && values.every(n => Number.isFinite(n) && n > 0) && values[0] <= values[1]
}

export function pricedRoutes(data: AningReport) {
  const menu = data.budget.screeningOffers
  return visibleRoutes(data).filter(r =>
    r === data.world.routes[1] && menu?.length
      ? menu.every(x => x.cny > 0 && Number.isFinite(x.cny))
      : positiveRange(r.local) || (!r.local && positiveRange(r.usd)),
  )
}

export function marketPrice(r: Route, dollars = false) {
  const local = !dollars && positiveRange(r.local)
  const range = local ? r.local : r.usd
  if (!positiveRange(range)) return ''
  const numbers = range.map(n => n.toLocaleString('en-US', { maximumFractionDigits: 2 }))
  return (local ? r.currency : 'USD') + ' ' + [...new Set(numbers)].join('–') + (r.visitQuote?.from ? '+' : '')
}

// Admissions examples have their own hospital names. Never attach their
// payment conditions to fees published by a different facility.
export function accessRows(data: AningReport) {
  const rows = new Map<string, Route>()
  for (const r of visibleRoutes(data)) {
    const a = r.accessExample
    if (!a?.site?.trim() || !a.arrangement?.trim() || !a.preparation?.trim()) continue
    if (!rows.has(r.country)) rows.set(r.country, r)
  }
  const home = data.world.routes[0]
  return home && rows.get(home.country) === home && rows.size > 1 ? [...rows.values()] : []
}

export function comparisonRows(data: AningReport) {
  const method = methodKey(data.budget.standard)
  const home = data.world.routes[0]
  const matchesScope = (r: Route) => {
    if (r.visitQuote?.from) return false
    if (home?.visitQuote || r.visitQuote) {
      return home?.visitQuote?.scope === 'consultation' && r.visitQuote?.scope === 'consultation' &&
        !!r.visitQuote.facility && !home.visitQuote.from
    }
    return !!method && methodKey(r.method) === method
  }
  const countries = new Map<string, Route[]>()
  for (const r of visibleRoutes(data)) {
    const group = countries.get(r.country) ?? []
    group.push(r)
    countries.set(r.country, group)
  }
  // Section 2 retains each priced example. Section 3 first looks for the same
  // service across countries, including an alternative in a different order.
  const rows = [...countries.values()].map(options => ({
    options,
    match: options.find(r => r.priceComparable === true && matchesScope(r) &&
      positiveRange(r.usd) && (!r.local || positiveRange(r.local)) &&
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
