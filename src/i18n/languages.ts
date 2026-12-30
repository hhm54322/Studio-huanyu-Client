/** Public patient languages. Keep selectors, URL resolution and M02 in sync. */
export const patientLanguages = [
  { code: 'zh', label: '中文', short: 'ZH', flag: '🇨🇳' },
  { code: 'en', label: 'English', short: 'EN', flag: '🇬🇧' },
  { code: 'id', label: 'Bahasa Indonesia', short: 'ID', flag: '🇮🇩' },
  { code: 'ms', label: 'Bahasa Melayu', short: 'MS', flag: '🇲🇾' },
] as const
export type PatientLocale = (typeof patientLanguages)[number]['code']
// Already issued reports retain the language in which they were generated.
export type Locale = PatientLocale | 'pt'
export const defaultPatientLocale: PatientLocale = 'en'
// The old "locale" key recorded automatic Chinese loads as user choices.
// Start a separate preference for deliberate language switches only.
export const patientLocalePreferenceKey = 'huanyu.patient-locale.v1'

export function resolveLocale(value: unknown): Locale | undefined {
  if (typeof value !== 'string') return
  const code = value.trim().toLowerCase().split(/[-_]/)[0]
  if (code === 'pt') return 'pt'
  return patientLanguages.find(language => language.code === code)?.code
}

export function resolveSiteLocale(value: unknown): PatientLocale | undefined {
  const locale = resolveLocale(value)
  return locale === 'pt' ? defaultPatientLocale : locale
}

// Router components use logical paths. Only public browser URLs carry a directory.
const directory = /^\/(en|zh|id|ms|pt)(?=\/|$)/i
export function directoryLocale(path: string) {
  const code = directory.exec(path)?.[1]
  return code ? resolveSiteLocale(code) || defaultPatientLocale : undefined
}
export function patientPath(path: string) {
  return path.replace(directory, '').replace(/\/$/, '') || '/'
}
export function patientDirectory(path: string, language: Locale) {
  return '/' + (resolveSiteLocale(language) || defaultPatientLocale) + patientPath(path)
}
export function savedLocale(): PatientLocale {
  try {
    const saved = resolveSiteLocale(localStorage.getItem(patientLocalePreferenceKey))
    if (saved) return saved
  } catch { /* The browser's language still works with storage disabled. */ }
  if (typeof navigator !== 'undefined') {
    for (const tag of navigator.languages || [navigator.language]) {
      const supported = resolveSiteLocale(tag)
      if (supported) return supported
    }
  }
  return defaultPatientLocale
}

// The apex redirect must see the preference selected on www as well.
export const localeCookie = 'univadoc_locale='
export const localeCookieOptions = '; Path=/; Max-Age=31536000; SameSite=Lax'
export function rememberPatientLocale(locale: Locale) {
  const selected = resolveSiteLocale(locale) || defaultPatientLocale
  try { localStorage.setItem(patientLocalePreferenceKey, selected) } catch { /* Storage is optional. */ }
}

export function patientPageLocale(_path: string, locale: Locale): PatientLocale {
  return resolveSiteLocale(locale) || defaultPatientLocale
}

export function initialAppLocale(path: string): Locale {
  if (!/^\/hospital(?:\/|$)/.test(path)) return directoryLocale(path) || savedLocale()
  try { return resolveLocale(localStorage.getItem('locale')) || 'zh' } catch { return 'zh' }
}
