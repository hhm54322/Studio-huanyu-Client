<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useSiteCopy } from '@/i18n/siteCopy'
import { useScroll } from '@/composables/useScroll'
import { useAppStore, type Locale } from '@/stores/app'
import { homeFigmaActions } from '@/data/homeFigmaActions'
import { patientLanguages, patientPath } from '@/i18n/languages'

const HomeFigmaSection = defineAsyncComponent(() => import('@/components/common/HomeFigmaSection.vue'))
const HomeSourceNode = defineAsyncComponent(() => import('@/components/common/HomeSourceNode.vue'))
const { tx } = useSiteCopy()
const { locale } = useI18n()
const route = useRoute()
const router = useRouter()
const store = useAppStore()
const { scrolled } = useScroll(18)
const props = defineProps<{ landing?: boolean }>()
type Panel = 'language' | 'navigation'
const open = ref<Panel>()
const serviceMenuOpen = ref(false)
const mobileMaxWidth = 1100
const width = ref(typeof window === 'undefined' ? 1440 : window.innerWidth)
const mobile = computed(() => width.value <= mobileMaxWidth)
const landingMobile = computed(() => mobile.value && props.landing)
const header = ref<HTMLElement>()
const languageButton = ref<HTMLButtonElement>()
const navigationButton = ref<HTMLButtonElement>()
const selectedLanguage = computed(() => patientLanguages.find(item => item.code === locale.value) || patientLanguages[0])
const landingScale = computed(() => Math.min(width.value, 460) / 375)
const mobileHome = computed(() => route.name === 'patient-home' && width.value <= 700 && locale.value === 'zh')
const headerStyle = computed(() => mobile.value ? {
  '--mobile-header-height': `${(mobileHome.value ? 52 : 50) * landingScale.value}px`,
  '--mobile-header-unit': `${landingScale.value}px`,
} : undefined)
const homeSource = shallowRef<typeof import('@/data/homeSourceRegistry')>()
void import('@/data/homeSourceRegistry').then(source => { homeSource.value = source })

const mobileMenuActions = {
  '1555:424': { href: '/', label: '首页' },
  '1555:428': { href: '/why-china', label: '为什么选择中国' },
  '1555:431': { href: '/trust', label: '信任与常见问题' },
  '1555:434': { action: 'mobile-services', label: '医疗服务' },
  '1555:439': { href: '/dental?step=1', label: '牙科' },
  '1555:442': { href: '/hospitals', label: '中国医院' },
  '1555:445': { href: '/cases', label: '患者案例' },
  '1555:448': { href: '/insurance', label: '保险指南' },
  '1555:451': { href: '/about', label: '关于我们' },
}
const mobileExpandedActions = {
  '1555:502': { href: '/', label: '首页' },
  '1555:505': { href: '/why-china', label: '为什么选择中国' },
  '1555:508': { href: '/trust', label: '信任与常见问题' },
  '1555:511': { action: 'mobile-services-close', label: '收起医疗服务' },
  '1555:517': { action: 'pending', label: '健康体检' },
  '1555:520': { href: '/diseases-technologies', label: '专科诊疗' },
  '1555:523': { action: 'pending', label: '中医康养' },
  '1555:526': { action: 'pending', label: '细胞治疗' },
  '1555:529': { href: '/dental?step=1', label: '牙科' },
  '1555:532': { href: '/hospitals', label: '中国医院' },
  '1555:535': { href: '/cases', label: '患者案例' },
  '1555:538': { href: '/insurance', label: '保险指南' },
  '1555:541': { href: '/about', label: '关于我们' },
}
const mobileActions = computed(() => serviceMenuOpen.value ? mobileExpandedActions : mobileMenuActions)
const mobileMenuSource = computed(() => homeSource.value?.homeMobileNodes.get(serviceMenuOpen.value ? '1555:500' : '1555:422'))
const hiddenMobileMenuNodes = ['1555:426', '1555:515', '1555:516', '1555:522', '1555:525']
const mobileRoutePath = computed(() => route.path.replace(/\/+$/, '') || '/')
const mobileActivePath = computed(() => {
  const path = mobileRoutePath.value
  if (path.startsWith('/dental/') || path === '/dental-implant') return '/dental'
  if (path === '/doctors') return '/hospitals'
  return path
})
function currentMobileLink(path: string): Record<string, string | boolean> {
  return mobileActivePath.value === path
    ? { 'data-mobile-current': true, 'aria-current': mobileRoutePath.value === path ? 'page' : 'location' }
    : {}
}
const mobileMenuAttributes = computed<Record<string, Record<string, string | boolean>>>(() => {
  const attributes: Record<string, Record<string, string | boolean>> = {}
  for (const [id, action] of Object.entries(mobileActions.value)) {
    if ('href' in action) attributes[id] = currentMobileLink(action.href.split('?')[0]!)
    else if (action.action === 'mobile-services' || action.action === 'mobile-services-close') {
      attributes[id] = { 'aria-expanded': serviceMenuOpen.value }
      if (!serviceMenuOpen.value && mobileActivePath.value === '/diseases-technologies') {
        attributes[id]['data-mobile-current'] = true
      }
    }
  }
  return attributes
})
function onHeaderAction(action: string) {
  if (action === 'consultation') window.dispatchEvent(new CustomEvent('open-consultation'))
}
function close() {
  open.value = undefined
  serviceMenuOpen.value = false
}
async function toggle(panel: Panel, event: MouseEvent) {
  if (open.value === panel) { close(); return }
  open.value = panel
  serviceMenuOpen.value = false
  if (event.detail === 0) {
    await nextTick()
    header.value?.querySelector<HTMLElement>(`#patient-mobile-${panel} :is(a,button)`)?.focus({ preventScroll: true })
  }
}
function onMobileAction(action: string) {
  if (action === 'mobile-services') serviceMenuOpen.value = true
  if (action === 'mobile-services-close') serviceMenuOpen.value = false
}
function onMobileClick(event: MouseEvent) {
  const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href]')
  if (!link) return
  close()
  if (patientPath(new URL(link.href, location.href).pathname) === '/dental' && route.path === '/dental' && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey)
    window.dispatchEvent(new CustomEvent('dental-navigation-home'))
}
async function switchLang(code: Locale) {
  const restoreFocus = header.value?.contains(document.activeElement)
  if (!await store.selectLocale(code)) return
  close()
  await router.replace({ query: { ...route.query, lang: code }, hash: route.hash })
  if (restoreFocus) languageButton.value?.focus({ preventScroll: true })
}
function resize() {
  width.value = window.innerWidth
  if (!mobile.value) close()
}
function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !open.value) return
  event.preventDefault()
  const trigger = open.value === 'language' ? languageButton.value : navigationButton.value
  close()
  trigger?.focus({ preventScroll: true })
}
function onOutside(event: PointerEvent) {
  if (open.value && event.target instanceof Node && !header.value?.contains(event.target)) close()
}
watch(() => route.fullPath, close)
onMounted(() => {
  window.addEventListener('resize', resize, { passive: true })
  document.addEventListener('keydown', onKeydown)
  document.addEventListener('pointerdown', onOutside)
})
onUnmounted(() => {
  window.removeEventListener('resize', resize)
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('pointerdown', onOutside)
})
</script>

<template>
  <header ref="header" class="patient-header" :class="{ 'patient-header--scrolled': scrolled, 'patient-header--open': open, 'patient-header--mobile': mobile, 'patient-header--landing': landingMobile }" :style="headerStyle">
    <HomeFigmaSection v-if="!mobile" class="home-source-header" desktop-id="1523:75" :label="tx('主导航')"
      :actions="homeFigmaActions" :styles="{ '1523:75': 'background:transparent;' }" @activate="onHeaderAction" />
    <div v-else class="patient-mobile-header" :class="{ 'home-header': mobileHome }" :data-figma-node="landingMobile ? (locale === 'zh' ? '5393:90' : '5393:735') : mobileHome ? '5599:9374' : '1528:117'">
      <button ref="languageButton" type="button" class="mobile-language-trigger" :data-figma-node="landingMobile ? (locale === 'zh' ? '5393:91' : '5393:736') : undefined" :aria-label="tx('选择语言')" :aria-expanded="open === 'language'" aria-controls="patient-mobile-language" @click="toggle('language', $event)">
        <span class="mobile-language-chip">
          <span aria-hidden="true">{{ selectedLanguage.flag }}</span>{{ selectedLanguage.short }}
          <svg viewBox="-1 -1 10 6" aria-hidden="true"><path d="M8.4243.4243C8.6586.1899 8.6586-.1899 8.4243-.4243 8.1899-.6586 7.8101-.6586 7.5757-.4243L8 0ZM.4243-.4243C.1899-.6586-.1899-.6586-.4243-.4243-.6586-.1899-.6586.1899-.4243.4243L0 0ZM8 0 7.5757-.4243 3.9293 3.2222 4.3536 3.6464 4.7778 4.0707 8.4243.4243ZM3.6464 3.6464 4.0707 3.2222.4243-.4243 0 0-.4243.4243 3.2222 4.0707ZM4.3536 3.6464 3.9293 3.2222C3.9683 3.1831 4.0317 3.1831 4.0707 3.2222L3.6464 3.6464 3.2222 4.0707C3.6518 4.5003 4.3482 4.5003 4.7778 4.0707Z" fill="currentColor" /></svg>
        </span>
      </button>
      <RouterLink class="mobile-header-logo" :data-figma-node="landingMobile ? (locale === 'zh' ? '5393:99' : '5393:744') : mobileHome ? '5599:9387' : '1528:118'" to="/" aria-label="Univadoc" @click="close" />
      <button ref="navigationButton" type="button" class="mobile-navigation-trigger" :data-figma-node="landingMobile ? (locale === 'zh' ? '5393:100' : '5393:745') : '1528:123'" :aria-label="tx('打开导航')" :aria-expanded="open === 'navigation'" aria-controls="patient-mobile-navigation" @click="toggle('navigation', $event)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect v-for="y in [6, 11, 16]" :key="y" x="3" :y="y" width="18" height="2" rx="1" fill="currentColor" /></svg>
      </button>
      <div v-if="open === 'language'" id="patient-mobile-language" class="mobile-language-panel" role="group" :aria-label="tx('选择语言')">
        <a v-for="language in patientLanguages" :key="language.code" :hreflang="language.code"
          :href="router.resolve({ path:route.path, query:{...route.query,lang:language.code}, hash:route.hash }).href"
          :aria-current="locale === language.code ? 'true' : undefined" @click.exact.prevent="switchLang(language.code)">
          <span aria-hidden="true">{{ language.flag }}</span> {{ language.label }}
        </a>
      </div>
    </div>
    <Transition name="mobile-menu">
      <nav v-if="open === 'navigation' && mobileMenuSource" id="patient-mobile-navigation" class="mobile-source-menu" :aria-label="tx('移动端导航')" @click="onMobileClick">
        <HomeSourceNode :node="mobileMenuSource" root fluid :actions="mobileActions" :hidden="hiddenMobileMenuNodes" :attributes="mobileMenuAttributes" @activate="onMobileAction" />
        <div class="mobile-source-news">
          <RouterLink to="/news" :data-mobile-current="mobileActivePath === '/news' || undefined">{{ tx('新闻与咨询') }}</RouterLink>
          <RouterLink to="/my-services" :data-mobile-current="mobileActivePath === '/my-services' || undefined">{{ tx('我的服务') }}</RouterLink>
        </div>
      </nav>
    </Transition>
  </header>
</template>

<style scoped>
.patient-header { position:sticky; top:0; z-index:60; height:64px; pointer-events:none; font-family:-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif; -webkit-font-smoothing:antialiased; transition:background .3s ease,box-shadow .3s ease; }
.patient-header--scrolled,.patient-header--open { background:rgba(255,255,255,.92); box-shadow:0 1px 0 rgba(18,63,103,.09),0 12px 32px rgba(18,63,103,.06); backdrop-filter:blur(18px); }
.home-source-header { pointer-events:auto; background:transparent!important; overflow:visible; }
.patient-header--scrolled .home-source-header { background:rgba(255,255,255,.96)!important; }
.patient-header--mobile { --mobile-header-height:64px; --mobile-header-unit:1px; height:var(--mobile-header-height); background:#fff; color:#1e3a5f; pointer-events:auto; backdrop-filter:none; }
.patient-header--landing { background:#04162e; color:#fff; }
.patient-mobile-header { position:relative; display:grid; grid-template-columns:1fr auto 1fr; align-items:center; width:min(100%,460px); height:100%; padding:calc(10 * var(--mobile-header-unit)) calc(16 * var(--mobile-header-unit)) 0; margin-inline:auto; }
.patient-mobile-header :is(.mobile-language-trigger,.mobile-navigation-trigger) { display:grid; align-items:center; min-width:44px; min-height:min(44px,100%); height:100%; cursor:pointer; color:inherit; }
.mobile-language-trigger { justify-self:start; }
.mobile-navigation-trigger { justify-self:end; justify-items:end; border:0; background:transparent; appearance:none; }
.mobile-navigation-trigger svg { width:calc(24 * var(--mobile-header-unit)); height:calc(24 * var(--mobile-header-unit)); }
.mobile-header-logo { width:calc(123 * var(--mobile-header-unit)); height:calc(40 * var(--mobile-header-unit)); background:url('/images/brand/univadoc-2026-11-30-dark.png') center / contain no-repeat; }
.patient-header--landing .mobile-header-logo { background:url('/images/figma/implant-landing/2ec5141e47a4ed0ae6fdf44ddcdc11c6e7ded634.webp') 44.8754% 48.5401% / 103.6772% 127.9069% no-repeat; }
.mobile-language-chip { display:flex; align-items:center; justify-content:space-between; gap:calc(4 * var(--mobile-header-unit)); width:calc(67 * var(--mobile-header-unit)); height:calc(28 * var(--mobile-header-unit)); padding:0 calc(7 * var(--mobile-header-unit)); border-radius:calc(8 * var(--mobile-header-unit)); border:1px solid #dbe1e9; font-size:calc(12 * var(--mobile-header-unit)); line-height:1; white-space:nowrap; }
.patient-header--landing .mobile-language-chip { border-color:rgb(201 162 39 / .3); background:rgb(255 255 255 / .1); }
.mobile-language-chip svg { width:calc(10 * var(--mobile-header-unit)); flex:none; }
.mobile-language-panel,.mobile-source-menu { position:absolute; top:100%; z-index:1; max-height:calc(100dvh - var(--mobile-header-height) - env(safe-area-inset-bottom,0px)); overflow:auto; overscroll-behavior:contain; border-radius:0 0 8px 8px; background:#fff; color:#1e3a5f; box-shadow:0 8px 24px rgb(4 22 46 / .18); }
.mobile-source-menu { right:max(0px,calc((100% - 460px) / 2)); width:min(375px,100%); }
.mobile-language-panel { left:calc(16 * var(--mobile-header-unit)); display:grid; min-width:148px; max-width:calc(100% - 32px); padding:4px; }
.patient-header--landing .mobile-language-panel { background:#04162e; color:#fff; border:1px solid rgb(201 162 39 / .3); }
.mobile-language-panel a { display:flex; align-items:center; gap:8px; min-height:44px; padding:8px 12px; border-radius:5px; font-size:14px; line-height:20px; text-align:left; cursor:pointer; }
.mobile-language-panel a[aria-current=true] { background:#eff6ff; color:#1d4ed8; }
.patient-header--landing .mobile-language-panel a[aria-current=true] { background:rgb(255 255 255 / .10); color:#ffdc73; }
.patient-header--mobile :is(button,a):focus-visible { outline:2px solid currentColor; outline-offset:-2px; }
.patient-mobile-header .mobile-navigation-trigger:focus-visible { outline:none; }
.mobile-navigation-trigger:focus-visible svg { outline:2px solid currentColor; outline-offset:2px; border-radius:8px; }
.mobile-source-menu :deep(.home-source-node--root) { width:100%!important; height:auto!important; background:#fff; font-family:'PingFang SC',sans-serif; }
.mobile-source-menu :deep(.home-source-node--root > *) { width:100%!important; height:auto!important; }
.mobile-source-menu :deep(.home-source-node--root > * > :is(a,button)),
.mobile-source-news > a {
  width:calc(100% - 32px)!important; min-height:55px; height:auto!important;
  align-items:center; gap:12px; margin-inline:auto;
}
.mobile-source-menu :deep(.home-source-node--text) { width:auto!important; height:auto!important; white-space:normal!important; color:#1e3a5f!important; }
.mobile-source-news { position:relative; }
.mobile-source-news > a { display:flex; padding:16px 0; font:500 14px/22px 'PingFang SC',sans-serif; overflow-wrap:anywhere; }
.mobile-source-menu :deep(.home-source-node--root > *) { background:transparent!important; }
.mobile-source-menu :deep(.home-source-node--root > :has(> [data-mobile-current])),
.mobile-source-news:has(> [data-mobile-current]) { background:rgba(37,99,235,.05)!important; }
.mobile-source-menu :deep(.home-source-node--root > :has(> [data-mobile-current]))::before,
.mobile-source-news:has(> [data-mobile-current])::before {
  position:absolute; inset-inline-start:0; top:50%; translate:0 -50%; width:3px; height:24px;
  border-radius:0 2px 2px 0; background:#2563eb; pointer-events:none; content:'';
}
.mobile-source-menu :deep([data-mobile-current] > .home-source-node--text),
.mobile-source-news > [data-mobile-current] { color:#2563eb!important; }
.mobile-menu-enter-active,.mobile-menu-leave-active { transition:opacity .2s ease; }
.mobile-menu-leave-active { pointer-events:none; }
.mobile-menu-enter-from,.mobile-menu-leave-to { opacity:0; }
@media (prefers-reduced-motion:reduce) { .patient-header,.mobile-menu-enter-active,.mobile-menu-leave-active { transition:none; } }
.patient-mobile-header.home-header { padding-top:0 }
.home-header .mobile-language-chip { height:calc(28 * var(--mobile-header-unit)); }
</style>
