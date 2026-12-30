import { isPrivatePatientUrl, publicSeoPath, seoOrigin, seoPublicPaths } from '@/seo/metadata'
import { directoryLocale, resolveSiteLocale, resolveLocale, savedLocale, type Locale } from '@/i18n/languages'
import { attributionFields, readAttribution, type ContactAttribution } from '@/utils/contactAttribution'

const storageKey = 'huanyu.lead-acquisition.v1'
const publicPaths = new Set(seoPublicPaths)
const channels = ['organic-search', 'paid', 'campaign', 'referral', 'unknown'] as const
type DetectedChannel = typeof channels[number]
type Channel = DetectedChannel | 'meta'

export type LeadAcquisition = {
  channel: Channel
  landing?: string
  landingLanguage?: Locale
  referrer?: string
  referrerPath?: string
  searchQuery?: string
  paidPlatform?: 'google' | 'bing'
  campaign?: ContactAttribution
}

const siteHosts = new Set(['huanyumedical.com', 'www.huanyumedical.com', new URL(seoOrigin).hostname, new URL(seoOrigin).hostname.replace(/^www\./, '')])
const hostPattern = /^(?=.{1,160}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/
const googleHost = /^(?:www\.)?google\.(?:com|[a-z]{2}|(?:co|com)\.[a-z]{2})$/
const searchHost = /^(?:(?:(?:www|cn)\.)?bing\.com|(?:www\.)?(?:duckduckgo\.com|baidu\.com|so\.com|sogou\.com|ecosia\.org)|(?:[a-z]{2}\.)?search\.yahoo\.com|search\.naver\.com|(?:www\.)?yandex\.(?:com|ru))$/
const paidQueryKeys = ['gclid', 'dclid', 'gbraid', 'wbraid', 'msclkid']
const paidMedium = /^(?:cpc|ppc|cpm|cpa|paid|display|retargeting)(?:$|[_ -])/i
const organicMedium = /^(?:organic(?:[_ -]search)?|seo)$/i
const publicReferrerPath = /^(?!.*\/(?:account|admin|auth|login|mail|messages?|patients?|payments?|private|records?|reports?|sessions?|tokens?)(?:\/|$))(?:\/[\p{L}\p{N}][\p{L}\p{M}\p{N}._-]{0,79}){1,8}\/?$/iu
const opaquePathPart = /(?:^|\/)(?:[a-f0-9]{16,}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}|\d{10,})(?:\/|$)/i
const readableSearchQuery = /^[\p{L}\p{M}\p{N} .'-]{1,80}$/u

export function publicAcquisitionPath(url: URL): string | undefined {
  const path = publicSeoPath(url)
  return !isPrivatePatientUrl(url) && publicPaths.has(path) ? path : undefined
}

function searchQueryFor(url: URL) {
  const key = googleHost.test(url.hostname) && /^\/search\/?$/.test(url.pathname) ? 'q'
    : /^(?:(?:www|cn)\.)?bing\.com$/.test(url.hostname) && /^\/search\/?$/.test(url.pathname) ? 'q'
    : /^(?:www\.)?baidu\.com$/.test(url.hostname) && /^\/s\/?$/.test(url.pathname) ? 'wd'
    : /^(?:[a-z]{2}\.)?search\.yahoo\.com$/.test(url.hostname) && /^\/search\/?$/.test(url.pathname) ? 'p'
    : /^(?:www\.)?duckduckgo\.com$/.test(url.hostname) && url.pathname === '/' ? 'q' : undefined
  return key ? url.searchParams.get(key)?.trim() : undefined
}

function referrerUrl(value: string) {
  try {
    const url = new URL(value)
    if (/^https?:$/.test(url.protocol) && hostPattern.test(url.hostname)) return url
  } catch { return undefined }
}

function decodedPath(url: URL | undefined) {
  if (!url) return
  try { return decodeURI(url.pathname) } catch { return undefined }
}

function channelFor(url: URL, referrer: URL | undefined, campaign: ContactAttribution | undefined): DetectedChannel {
  const query = url.searchParams
  const medium = campaign?.utm_medium || ''
  const tagged = Boolean(campaign && Object.keys(campaign).length)
  if (paidMedium.test(medium) || paidQueryKeys.some(key => query.has(key))) return 'paid'
  if (tagged && !organicMedium.test(medium)) return 'campaign'
  if (referrer && (searchHost.test(referrer.hostname) ||
      (googleHost.test(referrer.hostname) && /^\/(?:search\/?|url\/?|webhp\/?)?$/.test(referrer.pathname)))) return 'organic-search'
  if (tagged) return 'campaign'
  return referrer ? 'referral' : 'unknown'
}

export function readLeadAcquisition(value: unknown, allowMetaSource = false): LeadAcquisition | undefined {
  if (!value || typeof value !== 'object') return
  const { channel, landing, landingLanguage: language, referrer, paidPlatform, referrerPath, searchQuery, campaign } = value as Partial<LeadAcquisition>
  if (!channel || (channel === 'meta' ? !allowMetaSource : !channels.includes(channel))) return
  const safeLanding = typeof landing === 'string' && publicPaths.has(landing) ? landing : undefined
  const landingLanguage = safeLanding ? resolveLocale(language) : undefined
  const safeReferrer = typeof referrer === 'string' && hostPattern.test(referrer) && !siteHosts.has(referrer) ? referrer : undefined
  const tags = campaign && typeof campaign === 'object' ? readAttribution(campaign) : undefined
  return {
    channel,
    ...(safeLanding ? { landing: safeLanding } : {}),
    ...(landingLanguage ? { landingLanguage } : {}),
    ...(safeReferrer ? { referrer: safeReferrer } : {}),
    ...(safeReferrer && typeof referrerPath === 'string' && referrerPath.length <= 120 && publicReferrerPath.test(referrerPath) && !opaquePathPart.test(referrerPath) ? { referrerPath } : {}),
    ...(safeReferrer && channel === 'organic-search' && typeof searchQuery === 'string' && readableSearchQuery.test(searchQuery) && !/(?:\d[\s.-]?){6}/.test(searchQuery) ? { searchQuery } : {}),
    ...(channel === 'paid' && (paidPlatform === 'google' || paidPlatform === 'bing') ? { paidPlatform } : {}),
    ...(tags && Object.keys(tags).length ? { campaign: tags } : {}),
  }
}

export function captureLeadAcquisition(href: string, referrer: string, storage?: Storage, restore = false, defaultLanguage?: Locale): LeadAcquisition {
  const url = new URL(href)
  const source = referrerUrl(referrer)
  const internal = source && (source.hostname === url.hostname || siteHosts.has(source.hostname))
  const external = internal ? undefined : source
  if (restore || internal) {
    try {
      const existing = readLeadAcquisition(JSON.parse(storage?.getItem(storageKey) || 'null'))
      if (existing) return existing
    } catch { /* Storage is optional. */ }
  }
  const campaign = readAttribution(Object.fromEntries(attributionFields.map(key => [key, url.searchParams.get(key)])))
  const channel = channelFor(url, external, campaign)
  const paidPlatform = url.searchParams.has('msclkid') ? 'bing' :
    paidQueryKeys.some(key => url.searchParams.has(key)) ? 'google' : undefined
  const acquisition = readLeadAcquisition({
    channel,
    landing: publicAcquisitionPath(url),
    landingLanguage: directoryLocale(url.pathname) || resolveSiteLocale(url.searchParams.get('lang')) || defaultLanguage,
    referrer: external?.hostname,
    referrerPath: decodedPath(external),
    searchQuery: channel === 'organic-search' && external ? searchQueryFor(external) : undefined,
    paidPlatform,
    campaign,
  })!
  try { storage?.setItem(storageKey, JSON.stringify(acquisition)) } catch { /* Retain in memory. */ }
  return acquisition
}

let acquisition: LeadAcquisition | undefined
export function getLeadAcquisition(): LeadAcquisition {
  if (acquisition) return acquisition
  let storage: Storage | undefined
  try { storage = window.sessionStorage } catch { /* Browser may block storage. */ }
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  const restore = navigation?.type === 'reload' || navigation?.type === 'back_forward'
  acquisition = captureLeadAcquisition(location.href, document.referrer, storage, restore, savedLocale())
  return acquisition
}

export function acquisitionFromSource(source: string) {
  const [version, ...parts] = source.split(' | ')
  const fields = new Map<string, string>()
  if (version === 'HY1') {
    for (const field of parts) {
      const separator = field.indexOf('=')
      if (separator > 0) fields.set(field.slice(0, separator), field.slice(separator + 1))
    }
  }
  return {
    acquisition: readLeadAcquisition({
      channel: fields.get('channel'), landing: fields.get('landing'), landingLanguage: fields.get('landing_lang'),
      referrer: fields.get('ref'), referrerPath: fields.get('ref_path'), searchQuery: fields.get('search_query'), paidPlatform: fields.get('ads'),
    }, true),
    contactPage: fields.get('page'),
    contactPath: publicPaths.has(fields.get('contact_path') || '') ? fields.get('contact_path') : undefined,
    entry: fields.get('entry'),
    parameters: Object.fromEntries(attributionFields.flatMap(key => fields.has(key) ? [[key, fields.get(key)]] : [])),
  }
}

export function acquisitionPlatform(acquisition?: LeadAcquisition, taggedSource?: string) {
  if (acquisition?.paidPlatform) return acquisition.paidPlatform === 'google' ? 'Google Ads' : 'Microsoft Advertising'
  const source = taggedSource?.toLowerCase()
  const host = source || acquisition?.referrer || ''
  if (googleHost.test(host) || source === 'google') return acquisition?.channel === 'paid' ? 'Google Ads' : 'Google'
  if (/(?:^|\.)bing\.com$/.test(host) || source === 'bing') return acquisition?.channel === 'paid' ? 'Microsoft Advertising' : 'Bing'
  if (/(?:^|\.)baidu\.com$/.test(host) || source === 'baidu') return 'Baidu'
  if (/(?:^|\.)facebook\.com$/.test(host) || source === 'facebook') return 'Facebook'
  if (/(?:^|\.)instagram\.com$/.test(host) || source === 'instagram') return 'Instagram'
  return taggedSource || host
}
