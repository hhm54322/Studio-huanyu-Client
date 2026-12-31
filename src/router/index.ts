import { trackMarketingPage } from '@/utils/marketingPixel'
import { createRouter, createWebHistory, type RouteLocationNormalized, type RouterHistory } from 'vue-router'
import { dentalFlow, dentalProjects, homeDesktopQuery, mobileHome } from './patientBody'
import { translateSiteCopy } from '@/i18n/siteCopy'
import i18n, { ensurePatientLocale } from '@/i18n'
import { preserveReadingPosition } from './readingPosition'
import { patientCopyScope } from '@/i18n/patientCopyScopes'
import { directoryLocale, patientPath, patientDirectory, defaultPatientLocale, patientPageLocale, resolveSiteLocale, savedLocale } from '@/i18n/languages'
import { useAppStore } from '@/stores/app'
import { pendingPatientDesignRoutes } from '@/data/patientEntryAvailability'
import { guideKeys } from '@/data/guideRoutes'
import { onlyLanguageChanged } from './languageScroll'
import { applyPageSeo } from '@/seo/apply'

// Translate only at the history boundary. Existing route names, active links,
// scroll restoration and forms continue to use their logical route paths.
const web = createWebHistory(import.meta.env.BASE_URL)
function translateLocation(value: string, outward: boolean) {
  if (!value.startsWith('/') || value.startsWith('//') || /^\/(?:hospital|go|admin|api|assets|images|expert-review)(?:[/?#]|$)/.test(value)) return value
  const url = new URL(value, location.origin)
  const explicit = url.searchParams.get('lang')
  const lang = directoryLocale(url.pathname) ?? (explicit === null
    ? resolveSiteLocale(i18n.global.locale.value) || savedLocale()
    : resolveSiteLocale(explicit) || defaultPatientLocale)
  const path = outward ? patientDirectory(url.pathname, lang) : patientPath(url.pathname)
  // Preserve repeated filters, encoded tracking values and the original hash.
  const args = url.search.slice(1).split('&').filter(item => item && !/^lang(?:=|$)/i.test(item))
  if (!outward) args.push('lang=' + lang)
  return path + (args.length ? '?' + args.join('&') : '') + url.hash
}
const history: RouterHistory = {
  ...web,
  get location() { return translateLocation(web.location, false) },
  get state() { return web.state },
  createHref: path => web.createHref(translateLocation(path, true)),
  push: (path, state) => web.push(translateLocation(path, true), state),
  replace: (path, state) => web.replace(translateLocation(path, true), state),
  listen: callback => web.listen((to, from, info) => callback(translateLocation(to, false), translateLocation(from, false), info)),
}
const router = createRouter({
  history,
  scrollBehavior(to, from, savedPosition) {
    if (to.name === 'patient-dental-doctor' && from.name === to.name && to.params.slug === from.params.slug) return false
    if (savedPosition) return savedPosition
    if (onlyLanguageChanged(to, from)) return false
    if (to.hash) return { el: to.hash, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }
    return { top: 0 }
  },
  routes: [
    // ─── 患者端路由 ───
    {
      path: '/',
      component: () => import('@/components/layout/PatientLayout.vue'),
      children: [
        { path: 'trust-faq', redirect: '/trust' },
        { path: 'about-us', redirect: '/about' },
        { path: 'contact', name: 'patient-contact', component: () => import('@/views/patient/PatientInfoView.vue') },
        { path: 'privacy', name: 'privacy', component: () => import('@/views/patient/PatientInfoView.vue') },
        { path: 'terms', name: 'terms', component: () => import('@/views/patient/PatientInfoView.vue') },
        { path: ':pathMatch(.*)*', name: 'not-found', component: () => import('@/views/patient/PatientInfoView.vue') },
        {
          path: '',
          name: 'patient-home',
          component: () => import('@/views/patient/HomeView.vue'),
          meta: { title: '首页' },
        },
        {
          path: 'cost',
          name: 'patient-cost',
          redirect: { path: '/why-china', hash: '#cost-comparison' },
          meta: { title: '费用对比' },
        },
        {
          path: 'cost-generated',
          name: 'patient-cost-generated',
          redirect: { path: '/why-china', hash: '#cost-comparison' },
          meta: { title: '费用对比生成基线' },
        },
        {
          path: 'why-china',
          name: 'patient-why-china',
          component: () => import('@/views/patient/WhyChinaView.vue'),
          meta: { title: '为什么选择中国' },
        },
        {
          path: 'trust',
          name: 'patient-trust',
          component: () => import('@/views/patient/TrustView.vue'),
          meta: { title: '信任与常见问题' },
        },
        {
          path: 'insurance',
          name: 'patient-insurance',
          component: () => import('@/views/patient/InsuranceView.vue'),
          meta: { title: '保险指南' },
        },
        {
          path: 'hospitals',
          name: 'patient-hospitals',
          component: () => import('@/views/patient/HospitalView.vue'),
          meta: { title: '中国医院' },
        },
        {
          path: 'doctors',
          name: 'patient-doctors',
          component: () => import('@/views/patient/PhysicianView.vue'),
          meta: { title: '中国医生' },
        },
        {
          path: 'report',
          name: 'patient-report',
          component: () => import('@/views/patient/ReportView.vue'),
          meta: { title: '报告体验' },
        },
        {
          path: 'professional-report',
          name: 'patient-professional-report',
          component: () => import('@/views/patient/ProfessionalReportView.vue'),
          meta: { title: '专业报告' },
        },
        {
          path: 'my-services',
          name: 'patient-my-services',
          component: () => import('@/views/patient/MyServicesView.vue'),
          meta: { title: '我的服务' },
        },
        {
          path: 'cases',
          name: 'patient-cases',
          component: () => import('@/views/patient/CaseView.vue'),
          meta: { title: '患者案例' },
        },
        {
          path: 'dental',
          name: 'patient-dental',
          component: () => import('@/views/patient/DentalView.vue'),
          meta: { title: '牙科服务' },
        },
        {
          path: 'dental/implants',
          name: 'patient-dental-implant',
          component: () => import('@/views/patient/DentalImplantView.vue'),
          meta: { title: '种植牙' },
        },
        {
          path: 'dental-implant',
          name: 'patient-dental-implant-landing',
          component: () => import('@/views/patient/ImplantLandingView.vue'),
          meta: { title: '种植牙' },
        },
        {
          path: 'dental/doctors/:slug',
          name: 'patient-dental-doctor',
          beforeEnter: async to => {
            const { dentalPhysicians } = await import('@/data/dentalPhysicianData')
            if (!dentalPhysicians.some(doctor => doctor.slug === to.params.slug)) return { path:'/dental', query:{ step:'2' } }
            if (window.innerWidth <= 700) return { path:'/dental', query:{ ...to.query, step:'2', doctor: String(to.params.slug), detail:'1' } }
            const source = await import('@/data/dentalDoctorPageSource')
            await source.loadDentalDoctorPage(source.parseDentalDoctorTab(to.query.tab))
          },
          component: () => import('@/views/patient/DentalDoctorView.vue'),
          meta: { title: '牙科医生详情' },
        },
        {
          path: 'diseases-technologies',
          name: 'patient-diseases-technologies',
          component: () => import('@/views/patient/DiseaseTechnologyView.vue'),
          meta: { title: '疾病类型' },
        },
        {
          path: 'equipment',
          name: 'patient-equipment',
          component: () => import('@/views/patient/EquipmentView.vue'),
          meta: { title: '设备详情' },
        },
        {
          path: 'visa',
          name: 'patient-visa',
          component: () => import('@/views/patient/VisaView.vue'),
          meta: { title: '签证办理' },
        },
        {
          path: 'steps',
          name: 'patient-steps',
          component: () => import('@/views/patient/StepView.vue'),
          meta: { title: '就医步骤' },
        },
        {
          path: 'steps/toolkit-detail',
          name: 'patient-toolkit-detail',
          beforeEnter: to => {
            const key = typeof to.query.article === 'string' ? to.query.article : ''
            if (!guideKeys.includes(key)) return
            const query = { ...to.query }
            delete query.article
            return { path: `/guides/${key}`, query, hash: to.hash, replace: true }
          },
          component: () => import('@/views/patient/ToolkitDetailView.vue'),
          meta: { title: '病历翻译与整理工具' },
        },
        {
          path: 'guides/:article(assessment|companions|medication-entry|muslim|steps-flow|visa)',
          name: 'patient-guide',
          beforeEnter: async to => {
            const { loadToolkitArticle } = await import('@/data/contentFigmaSource')
            await loadToolkitArticle(String(to.params.article))
          },
          component: () => import('@/views/patient/ToolkitDetailView.vue'),
          meta: { title: '病历翻译与整理工具' },
        },
        {
          path: 'news',
          name: 'patient-news',
          component: () => import('@/views/patient/NewsView.vue'),
          meta: { title: '新闻与咨询' },
        },
        {
          path: 'about',
          name: 'patient-about',
          component: () => import('@/views/patient/AboutView.vue'),
          meta: { title: '关于我们' },
        },
      ],
    },
    // ─── 医院端路由 ───
    {
      path: '/hospital',
      component: () => import('@/components/layout/HospitalLayout.vue'),
      children: [
        {
          path: '',
          name: 'hospital-home',
          component: () => import('@/views/hospital/HomeView.vue'),
          meta: { title: '医院端首页', side: 'hospital' },
        },
        {
          path: 'solutions',
          name: 'hospital-solutions',
          component: () => import('@/views/hospital/SolutionView.vue'),
          meta: { title: '解决方案', side: 'hospital' },
        },
        {
          path: 'cases',
          name: 'hospital-cases',
          component: () => import('@/views/hospital/CaseStudyView.vue'),
          meta: { title: '案例研究', side: 'hospital' },
        },
        {
          path: 'api',
          name: 'hospital-api',
          component: () => import('@/views/hospital/ApiView.vue'),
          meta: { title: 'API对接', side: 'hospital' },
        },
        {
          path: 'apply',
          name: 'hospital-apply',
          component: () => import('@/views/hospital/ApplyView.vue'),
          meta: { title: '申请入驻', side: 'hospital' },
        },
      ],
    },
  ],
})

// These destinations have no authored patient-facing Figma frame yet. Keep the
// implementation available for later work, but prevent production navigation
// from entering an unapproved design surface.

router.onError((error, to) => {
  const message = String(error instanceof Error ? error.message : error)
  if (!/(?:dynamically imported module|Importing a module script failed|ChunkLoadError|Unable to preload CSS|Failed to fetch module|Patient language resource failed)/i.test(message)) return
  if (to.meta.side === 'hospital' || to.path.startsWith('/hospital')) return
  // The inlined coordinator owns the sole retry budget and checks whether the
  // first page is still untouched. SPA failures retain the current page.
  window.__huanyuPatientLoad?.failed(history.createHref(to.fullPath))
})

let stopReadingRestore: (() => void) | undefined
router.afterEach((to, from, failure) => {
  if (failure) return
  stopReadingRestore?.()
  stopReadingRestore = undefined
  if (to.meta.side !== 'hospital') {
    if (onlyLanguageChanged(to, from)) stopReadingRestore = preserveReadingPosition()
    const language = resolveSiteLocale(to.query.lang) || defaultPatientLocale
    useAppStore().commitLocale(language)
    applyPageSeo(to.fullPath, language)
  }
  trackMarketingPage()
  if (document.documentElement.dataset.huanyuAppReady === 'true') window.__huanyuPatientLoad?.ready()
})

// These views split their initial body by viewport. Wait for the active
// branch before revealing the shared layout, otherwise the footer paints
// above the fold while the async component is still downloading.
async function preparePatientBody(to: RouteLocationNormalized) {
  if (to.name === 'patient-home' && !window.matchMedia(homeDesktopQuery).matches) {
    await mobileHome.load()
  }
  if (to.name !== 'patient-dental') return

  const { getDentalFlowSession, dentalCompactWidth } = await import('@/data/dentalFlowSession')
  const step = to.query.step === '3' ? 3 : to.query.step === '2' ? 2 : to.query.step === '1' ? 1 : getDentalFlowSession()?.step || 1
  if (step === 1) {
    await dentalProjects.load()
  } else {
    await Promise.all([
      import('@/data/dentalFigmaDetails').then(source => source.loadDentalStep(step)),
      window.innerWidth > dentalCompactWidth ? dentalFlow.load() : undefined,
    ])
  }
}

// Resolve the complete target-page copy before committing navigation. A slow
// or failed pack never exposes untranslated UI or overwrites a newer choice.
router.beforeEach(async (to, from) => {
  // Unreleased destinations must fail gracefully when a stale bookmark or
  // external link opens them directly; aborting the first navigation leaves
  // the shell in its loading-error state.
  if (to.path === '/visa') return { path: '/guides/visa', query: to.query, hash: to.hash, replace: true }
  if (pendingPatientDesignRoutes.has(to.path)) {
    return { path: '/diseases-technologies', replace: true }
  }
  if (to.meta.side !== 'hospital') {
    const requested = resolveSiteLocale(to.query.lang)
    const inPatientSite = Boolean(from.name) && from.meta.side !== 'hospital'
    const preferred = requested || (inPatientSite && resolveSiteLocale(i18n.global.locale.value)) || savedLocale()
    const language = patientPageLocale(to.path, preferred)
    if (language !== preferred || (!requested && (inPatientSite || language !== defaultPatientLocale || to.query.lang !== undefined))) {
      return { path: to.path, query: { ...to.query, lang: language }, hash: to.hash }
    }
    const [localeReady] = await Promise.all([
      ensurePatientLocale(language, patientCopyScope(to.path)).then(() => true, () => false),
      to.name !== from.name ? preparePatientBody(to) : undefined,
    ])
    if (!localeReady) {
      if (inPatientSite && onlyLanguageChanged(to, from)) return false
      throw new Error('Patient language resource failed')
    }
  }
  const title = to.meta.title as string | undefined
  if (to.meta.side === 'hospital') {
    applyPageSeo(to.fullPath)
    document.title = title ? `${title} - ${translateSiteCopy('寰宇云医')}` : translateSiteCopy('寰宇云医')
  }
})

export default router
