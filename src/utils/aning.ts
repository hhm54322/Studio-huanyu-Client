import type { GeneratedReport } from '@/services/reportSubmissions'
import type { AningReport } from '@/services/aning'
import { comparison } from './reportComparison'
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
// Preserve historical wording and partial amounts; never infer a missing currency.
// Only read saved snapshots. Never called when creating a report.
export function readArchivedSnapshot(r: GeneratedReport): AningReport {
  const c = r.plan.costBreakdown
  const items = (lines: { item: string; cost: string; note?: string }[]) =>
    lines.map((l) => {
      const range = archivedCny(l.cost)
      return { item: l.item, cny: range, note: [range ? '' : l.cost, l.note].filter(Boolean).join(' · ') }
    })
  const empty = { role: '', department: '', duty: '', why: '' }
  return {
    rate: 7.2,
    budget: {
      disease: r.disease,
      message: r.treatment,
      score: r.score,
      next: r.plan.direction,
      uncertainty: r.disclaimer,
      stay: r.plan.duration,
      firstVisit: '',
      course: '',
      standard: r.plan.direction,
      standardNote: c?.coreMedical.tip || '',
      alternative: r.advancedCare?.therapies?.[0]?.name || '',
      alternativeNote: r.advancedCare?.therapies?.[0]?.limitations || '',
      alternativeCny: null,
      medical: items(c?.coreMedical.items || r.plan.breakdown),
      living: items(c?.living.items || []),
      costAdvice: c?.currencyNote || '',
      reminders: r.concerns.slice(0, 3).map((x) => x.solution),
    },
    world: {
      routes: comparison(r).rows.map((row) => ({
        country: row.flag + ' ' + row.name,
        method: '',
        currency: '',
        local: null,
        usd: null,
        tech: row.tech,
        wait: row.wait,
        days: null,
        outcome: row.prognosis || '',
        experience: row.service,
        scores: Array(5).fill(null),
      })),
      warning: '',
      interpretation: [],
    },
    team: {
      hospitals: r.hospitals.map((h) => ({
        name: h.name,
        city: h.city,
        level: h.rankLabel || '',
        volume: '',
        wait: h.waitTime || '',
        fee: '',
        profile: h.reason,
        tech: h.department || '',
        mdt: '',
        international: h.internationalPatients || '',
        fit: '',
        reason: '',
        doctors: h.department ? [{ ...empty, department: h.department }] : [],
      })),
      selection: '',
      roles: [],
      support: [],
      duration: r.plan.duration,
      timeline: (r.plan.timeline || []).map((x) => ({
        ...x,
        time: x.time || '',
      })),
      preparation: (r.plan.preparation || []).map((x) => ({
        ...x,
        description: x.description || '',
      })),
      optional: '',
      background: '',
      upgrade: '',
      advancedQuestion: '',
      advancedAnswer: '',
      family: '',
    },
  }
}

// Only unambiguous CNY totals. Never sum rates per tooth, visit or day.
function archivedCny(value: string): Range {
  const match = /^(?:CNY|￥|¥)\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\s*[-–]\s*(?:CNY|￥|¥)?\s*(\d{1,3}(?:,\d{3})+|\d+))?(?:（约\$[\d,$ –-]+）)?$/i.exec(value.trim())
  if (!match) return null
  const lo = Number(match[1]!.replace(/,/g, ''))
  const hi = Number((match[2] || match[1]!).replace(/,/g, ''))
  return lo > 0 && hi >= lo && hi <= 1e10 ? [lo, hi] : null
}
