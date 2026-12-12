export const attributionFields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'source_id'] as const
export type ContactAttribution = Partial<Record<(typeof attributionFields)[number], string>>

export function readAttribution(query: Record<string, unknown>): ContactAttribution | undefined {
  if (!attributionFields.some(key => Object.prototype.hasOwnProperty.call(query, key))) return
  return Object.fromEntries(attributionFields.flatMap(key => {
    const value = query[key]
    const label = typeof value === 'string' ? value.trim() : ''
    return /^[\p{L}\p{N}_. -]{1,80}$/u.test(label) ? [[key, label]] : []
  }))
}
