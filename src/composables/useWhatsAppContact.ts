import { onMounted, computed, inject, onBeforeUnmount, provide, shallowRef, watch, type InjectionKey, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { resolveLocale, type Locale } from '@/i18n/languages'
import { resolveContactTopic } from '@/data/contactTopics'
import { publicContacts } from '@/data/publicContacts'
import { useContactAnalytics } from '@/composables/useContactAnalytics'
import { getLeadAcquisition, publicAcquisitionPath } from '@/utils/leadAcquisition'
import { contactAttributionKey, contactCountry, implantLandingRouteName, parseStoredAttribution, readAttribution, type ContactAttribution, type WhatsAppContext } from '@/utils/whatsappContact'

export const patientContactKey: InjectionKey<ReturnType<typeof providePatientContact>> = Symbol('patient-contact')

/** One route/i18n watcher per patient shell, rather than one per source-tree node. */
export function providePatientContact() {
  const route = useRoute(), { locale } = useI18n()
  const acquisition = getLeadAcquisition()
  // Simultaneous first clicks in this tab share a short-lived seed until the
  // redirect sets its HttpOnly binding cookie. No user ID goes into a URL.
  let seed = ''
  const prime = (event: MouseEvent) => {
    if (!event.isTrusted || !(event.target instanceof Element) || !event.target.closest('a[href^="/go/wa?"]')) return
    try {
      seed ||= Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2,'0')).join('')
      document.cookie = 'hy_wa_seed=' + seed + '; Max-Age=10; Path=/go/wa; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '')
    } catch { /* A server cookie can still be set. */ }
  }
  onMounted(() => { document.addEventListener('click', prime, true); document.addEventListener('auxclick', prime, true) })
  onBeforeUnmount(() => { document.removeEventListener('click', prime, true); document.removeEventListener('auxclick', prime, true) })
  let saved: ContactAttribution = {}
  try { saved = parseStoredAttribution(sessionStorage.getItem(contactAttributionKey)) } catch { /* Storage is optional. */ }
  const attribution = shallowRef(saved)
  // Scoped to the mounted result, including the floating and footer links.
  // The report language is independent of the site language.
  const reportLanguage = shallowRef<{ owner: symbol; locale: Locale }>()
  const pageTopic = shallowRef<{ owner: symbol; topic: string }>()
  const country = shallowRef<string>()
  const landingTopic = shallowRef<string>()
  watch(() => route.query, query => {
    // Locale loading and switching are owned by the router before navigation.
    const campaign = readAttribution(query)
    if (campaign) {
      attribution.value = campaign
      country.value = contactCountry(query.country)
      landingTopic.value = resolveContactTopic(query.disease) || resolveContactTopic(query.topic)
      try { sessionStorage.setItem(contactAttributionKey, JSON.stringify(campaign)) } catch { /* Retain in memory. */ }
    }
    country.value = contactCountry(query.country) || country.value
    if (query.disease !== undefined || query.topic !== undefined) landingTopic.value = resolveContactTopic(query.disease) || resolveContactTopic(query.topic)
  }, { immediate: true })
  watch(locale, value => {
    const language = resolveLocale(value) || 'zh'
    document.documentElement.lang = language
    document.documentElement.dataset.patientLocale = language
  }, { immediate: true })
  const topic = computed(() => resolveContactTopic(pageTopic.value?.topic)
    || resolveContactTopic(route.query.disease) || resolveContactTopic(route.query.topic)
    || (route.path.startsWith('/dental') ? 'dental' : resolveContactTopic(landingTopic.value) || 'general'))
  const metadata = (entry: string): WhatsAppContext => ({
    locale: reportLanguage.value?.locale || resolveLocale(locale.value) || 'zh',
    topic: reportLanguage.value ? 'general' : topic.value, country: country.value,
    page: String(route.name || 'patient'),
    contactPath: route.name === 'patient-report' ? '/report' : publicAcquisitionPath(new URL(route.fullPath, location.origin)),
    entry, attribution: attribution.value, acquisition,
  })
  // No request or assignment on render. Never include form answers or arbitrary query strings.
  const href = (entry: string) => {
    const context = metadata(entry)
    const query = new URLSearchParams({
      src: context.page === implantLandingRouteName ? 'landing' : 'site',
      page: context.page, entry, lang: context.locale, channel: acquisition?.channel || 'unknown',
    })
    if (reportLanguage.value) query.set('intent', 'report')
    if (context.country) query.set('country', context.country)
    if (context.contactPath) query.set('contact_path', context.contactPath)
    if (acquisition?.landing) query.set('landing', acquisition.landing)
    for (const key of ['utm_source','utm_medium','utm_campaign'] as const) {
      const value = context.attribution[key] || acquisition?.campaign?.[key]
      if (value) query.set(key, value)
    }
    return publicContacts.whatsappHref + '?' + query
  }
  const context = { href, metadata, pageTopic, reportLanguage }
  useContactAnalytics(metadata)
  provide(patientContactKey, context)
  return context
}

export function useWhatsAppContact(entry: string, reportLocale?: Readonly<Ref<Locale>>) {
  const context = inject(patientContactKey)
  if (!context) throw new Error('WhatsApp entry must be rendered inside PatientLayout')
  if (reportLocale) {
    const owner = Symbol('report-contact')
    watch(reportLocale, language => {
      context.reportLanguage.value = { owner, locale: language }
    }, { immediate: true })
    onBeforeUnmount(() => {
      if (context.reportLanguage.value?.owner === owner) context.reportLanguage.value = undefined
    })
  }
  return { entryHref: context.href, whatsappHref: computed(() => context.href(entry)), contactMetadata: computed(() => context.metadata(entry)) }
}

/** Page-owned public topic; leaving the page clears it without retaining medical input. */
export function useWhatsAppTopic(topic: Ref<string>) {
  const context = inject(patientContactKey)
  const owner = Symbol('contact-topic-owner')
  watch(topic, value => { if (context) context.pageTopic.value = { owner, topic: value } }, { immediate: true })
  onBeforeUnmount(() => { if (context?.pageTopic.value?.owner === owner) context.pageTopic.value = undefined })
}
