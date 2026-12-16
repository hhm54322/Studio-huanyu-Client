/** Public patient languages. Keep selectors, URL resolution and M02 in sync. */
export const patientLanguages = [
  { code: 'zh', label: '中文', short: 'ZH', flag: '🇨🇳' },
  { code: 'en', label: 'English', short: 'EN', flag: '🇬🇧' },
  { code: 'id', label: 'Bahasa Indonesia', short: 'ID', flag: '🇮🇩' },
  { code: 'ms', label: 'Bahasa Melayu', short: 'MS', flag: '🇲🇾' },
  { code: 'pt', label: 'Português', short: 'PT', flag: '🇵🇹' },
] as const
export type Locale = (typeof patientLanguages)[number]['code']
export const defaultPatientLocale: Locale = 'en'
// The old "locale" key recorded automatic Chinese loads as user choices.
// Start a separate preference for deliberate language switches only.
export const patientLocalePreferenceKey = 'huanyu.patient-locale.v1'

export function resolveLocale(value: unknown): Locale | undefined {
  if (typeof value !== 'string') return
  const code = value.trim().toLowerCase().split(/[-_]/)[0]
  return patientLanguages.find(language => language.code === code)?.code
}

export function savedLocale(): Locale {
  try { return resolveLocale(localStorage.getItem(patientLocalePreferenceKey)) || defaultPatientLocale }
  catch { return defaultPatientLocale }
}

export function rememberPatientLocale(locale: Locale) {
  try { localStorage.setItem(patientLocalePreferenceKey, locale) } catch { /* Storage is optional. */ }
}

export function patientPageLocale(path: string, locale: Locale): Locale {
  return /^\/dental-implant\/?$/i.test(path) && locale !== 'zh' ? 'en' : locale
}

export function initialAppLocale(path: string): Locale {
  if (!/^\/hospital(?:\/|$)/.test(path)) return patientPageLocale(path, savedLocale())
  try { return resolveLocale(localStorage.getItem('locale')) || 'zh' } catch { return 'zh' }
}
