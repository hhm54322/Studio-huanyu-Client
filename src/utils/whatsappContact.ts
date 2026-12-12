import { resolveLocale, type Locale } from '@/i18n/languages'
import { resolveContactTopic, type ContactTopic } from '@/data/contactTopics'
import { readLeadAcquisition, type LeadAcquisition } from '@/utils/leadAcquisition'
import { readAttribution, type ContactAttribution } from '@/utils/contactAttribution'

export { attributionFields, readAttribution, type ContactAttribution } from '@/utils/contactAttribution'

export const contactAttributionKey = 'huanyu.contact-attribution.v1'
export function parseStoredAttribution(value: string | null): ContactAttribution {
  try { const saved: unknown = JSON.parse(value || '{}'); return saved && typeof saved === 'object' && !Array.isArray(saved) ? readAttribution(saved as Record<string, unknown>) || {} : {} } catch { return {} }
}
export const contactCountry = (value: unknown) => typeof value === 'string' && /^[A-Za-z]{2}$/.test(value) ? value.toUpperCase() : undefined
export interface WhatsAppContext {
  locale: Locale
  topic: ContactTopic
  country?: string
  page: string
  contactPath?: string
  entry: string
  attribution: ContactAttribution
  acquisition?: LeadAcquisition
}
export function contactSource(context: WhatsAppContext, options: { includeSearchQuery?: boolean } = {}): string {
  const acquisition = readLeadAcquisition(context.acquisition)
  const parameters = acquisition ? acquisition.campaign : readAttribution(context.attribution)
  return [
    'HY1', `lang=${resolveLocale(context.locale) || 'zh'}`, `topic=${resolveContactTopic(context.topic) || 'general'}`,
    `page=${context.page}`, `entry=${context.entry}`,
    ...(contactCountry(context.country) ? [`country=${contactCountry(context.country)}`] : []),
    ...(acquisition ? [`channel=${acquisition.channel}`] : []),
    ...(acquisition?.landing ? [`landing=${acquisition.landing}`] : []),
    ...(acquisition?.landingLanguage ? [`landing_lang=${acquisition.landingLanguage}`] : []),
    ...(acquisition?.referrer ? [`ref=${acquisition.referrer}`] : []),
    ...(acquisition?.referrerPath ? [`ref_path=${acquisition.referrerPath}`] : []),
    ...(acquisition?.paidPlatform ? [`ads=${acquisition.paidPlatform}`] : []),
    ...(context.contactPath ? [`contact_path=${context.contactPath}`] : []),
    ...(options.includeSearchQuery && acquisition?.searchQuery ? [`search_query=${acquisition.searchQuery}`] : []),
    ...Object.entries(parameters || {}).map(([key, value]) => `${key}=${value}`),
  ].join(' | ')
}
export function whatsAppPrefillUrl(base: string, message: string): string {
  const url = new URL(base)
  // Both supported official contact URL shapes accept the text parameter.
  // URLSearchParams owns all encoding (including accents, newlines and &).
  url.searchParams.set('text', message)
  return url.href
}
