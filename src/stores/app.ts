import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useRouter, isNavigationFailure, NavigationFailureType } from 'vue-router'
import {
  patientLanguages,
  type PatientLocale,
  localeCookie,
  localeCookieOptions,
  resolveSiteLocale,
  rememberPatientLocale,
  savedLocale,
  type Locale,
} from '@/i18n/languages'
import i18n, { ensurePatientLocale } from '@/i18n'
import { patientCopyScope } from '@/i18n/patientCopyScopes'
export type { Locale } from '@/i18n/languages'

export type AppSide = 'patient' | 'hospital'

export const useAppStore = defineStore('app', () => {
  // 当前语言
  const locale = ref<Locale>((i18n.global.locale.value as Locale) || savedLocale())

  // 移动端检测
  const isMobile = ref(false)

  function updateMobile() {
    isMobile.value = window.innerWidth < 768
  }

  const router = useRouter()
  const localeLoadError = ref('')

  // Only a completed route may change the rendered language. A slower,
  // cancelled request can still populate the cache without updating the UI.
  function commitLocale(language: PatientLocale) {
    localeLoadError.value = ''
    locale.value = language
    i18n.global.locale.value = language
    document.documentElement.lang = language
    document.documentElement.dataset.patientLocale = language
  }

  // Start fetching on intent, without charging every page view for all languages.
  function warmLanguages() {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
      .connection
    if (connection?.saveData || connection?.effectiveType?.includes('2g')) return
    const scope = patientCopyScope(router.currentRoute.value.path)
    for (const { code } of patientLanguages) {
      if (code !== locale.value)
        void ensurePatientLocale(code, scope).catch(() => {
          /* retry on selection */
        })
    }
  }

  let selection = 0
  async function selectLocale(lang: Locale) {
    const language = resolveSiteLocale(lang)
    if (!language) return false
    const request = ++selection
    const route = router.currentRoute.value
    const failure = await router.replace({
      path: route.path,
      query: { ...route.query, lang: language },
      hash: route.hash,
    })
    if (request !== selection) return false
    if (failure && !isNavigationFailure(failure, NavigationFailureType.duplicated)) {
      if (router.currentRoute.value === route && isNavigationFailure(failure, NavigationFailureType.aborted)) {
        const errors = {
          zh: '语言包加载失败，请重试。',
          en: 'Language download failed. Please try again.',
          id: 'Gagal memuat bahasa. Silakan coba lagi.',
          ms: 'Gagal memuatkan bahasa. Sila cuba lagi.',
        }
        localeLoadError.value = errors[resolveSiteLocale(locale.value) || 'en']
      }
      return false
    }
    localeLoadError.value = ''
    rememberPatientLocale(locale.value)
    try {
      const domain = location.hostname === 'www.univadoc.com' ? '; Domain=univadoc.com' : ''
      const secure = location.protocol === 'https:' ? '; Secure' : ''
      document.cookie = localeCookie + locale.value + localeCookieOptions + domain + secure
    } catch {
      /* Every navigation also has an explicit language in its path. */
    }
    return true
  }

  function initResponsive() {
    updateMobile()
    window.addEventListener('resize', updateMobile)
  }

  function destroyResponsive() {
    window.removeEventListener('resize', updateMobile)
  }

  return {
    locale,
    isMobile,
    commitLocale,
    warmLanguages,
    selectLocale,
    localeLoadError,
    initResponsive,
    destroyResponsive,
  }
})
