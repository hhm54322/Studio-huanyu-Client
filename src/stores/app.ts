import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { localeCookie, localeCookieOptions, resolveSiteLocale, rememberPatientLocale, savedLocale, type Locale } from '@/i18n/languages'
import i18n, { ensurePatientLocale } from '@/i18n'
export type { Locale } from '@/i18n/languages'

export type AppSide = 'patient' | 'hospital'

export const useAppStore = defineStore('app', () => {
  // 当前语言
  const locale = ref<Locale>(i18n.global.locale.value as Locale || savedLocale())

  // 移动端检测
  const isMobile = ref(false)

  function updateMobile() {
    isMobile.value = window.innerWidth < 768
  }

  let localeRequest = 0
  const localeLoadError = ref('')
  async function setLocale(lang: Locale, scope?: string) {
    const siteLocale = resolveSiteLocale(lang)
    if (!siteLocale) return false
    const request = ++localeRequest
    try { await ensurePatientLocale(siteLocale, scope) } catch {
      const errors = { zh:'语言包加载失败，请重试。', en:'Language download failed. Please try again.', id:'Gagal memuat bahasa. Silakan coba lagi.', ms:'Gagal memuatkan bahasa. Sila cuba lagi.', pt:'Não foi possível carregar o idioma. Tente novamente.' }
      if (request === localeRequest) localeLoadError.value = errors[lang]
      return false
    }
    if (request !== localeRequest) return false
    localeLoadError.value = ''
    locale.value = siteLocale
    i18n.global.locale.value = siteLocale
    document.documentElement.lang = siteLocale
    document.documentElement.dataset.patientLocale = siteLocale
    return true
  }

  async function selectLocale(lang: Locale) {
    if (!await setLocale(lang)) return false
    rememberPatientLocale(locale.value)
    try {
      const domain = location.hostname === 'www.univadoc.com' ? '; Domain=univadoc.com' : ''
      const secure = location.protocol === 'https:' ? '; Secure' : ''
      document.cookie = localeCookie + locale.value + localeCookieOptions + domain + secure
    } catch { /* Every navigation also has an explicit language in its path. */ }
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
    setLocale,
    selectLocale,
    localeLoadError,
    initResponsive,
    destroyResponsive,
  }
})
