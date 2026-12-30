import { legalName, publicContacts } from '../data/publicContacts'
import catalog from './catalog.json'
import { directoryLocale, patientDirectory, patientPath, defaultPatientLocale, patientLanguages, patientPageLocale, resolveSiteLocale, type PatientLocale } from '../i18n/languages'

export const seoOrigin = 'https://www.univadoc.com'
export const seoLanguages = patientLanguages.map(({ code }) => code)
export type SeoLanguage = PatientLocale
type PageCopy = Record<SeoLanguage, [string, string]>
const pages: Record<string, PageCopy> = catalog as unknown as Record<string, PageCopy>
export const privateQueryPattern = '^(?:submissionNo|sourceSubmissionNo|token|auth|code|session|patient|report|order|payment)'
const privateQuery = new RegExp(privateQueryPattern, 'i')

// Names and profile URLs match the published dental physician records. Keep
// this small index independent of clinical records and case images.
const dentists = [
  ['tan-zhaolin', '谭兆林', 'Tan Zhaolin'],
  ['che-yinglin', '车英林', 'Che Yinglin'],
  ['wan-qiancheng', '万前程', 'Wan Qiancheng'],
  ['li-teng', '李腾', 'Li Teng'],
  ['huang-jianrong', '黄建荣', 'Huang Jianrong'],
  ['zheng-rui', '郑锐', 'Zheng Rui'],
  ['jiang-gang', '蒋刚', 'Jiang Gang'],
] as const
const dentistCopy: Record<SeoLanguage, (name: string) => [string, string]> = {
  zh: name => [`${name}医生的口腔种植专长、诊疗经历与患者案例 | Univadoc`, `查看${name}医生的牙科个人简介、专业背景、诊疗方向和案例，了解就诊机构及咨询入口，为赴华口腔诊疗准备资料。`],
  en: name => [`Dr ${name}: Dentist in China | Univadoc`, `View Dr ${name}'s dental profile, professional background and patient cases in China. Explore the clinic and discuss dental care with Univadoc.`],
  id: name => [`Dr ${name}: Dokter Gigi di Tiongkok | Univadoc`, `Lihat profil, latar belakang profesional dan kasus pasien Dr ${name} di Tiongkok. Kenali klinik dan diskusikan perawatan gigi Anda dengan Univadoc.`],
  ms: name => [`Dr ${name}: Doktor Gigi di China | Univadoc`, `Lihat profil, latar belakang profesional dan kes pesakit Dr ${name} di China. Kenali klinik dan bincangkan rawatan gigi anda bersama Univadoc.`],
}
for (const [slug, chinese, latin] of dentists) {
  pages[`/dental/doctors/${slug}`] = Object.fromEntries(seoLanguages.map(lang => [lang, dentistCopy[lang](lang === 'zh' ? chinese : latin)])) as PageCopy
}
export const seoPublicPaths = Object.keys(pages)
export const htmlLanguages: Record<SeoLanguage, string> = { zh: 'zh-CN', en: 'en', id: 'id', ms: 'ms' }
const ogLocales: Record<SeoLanguage, string> = { zh: 'zh_CN', en: 'en_GB', id: 'id_ID', ms: 'ms_MY' }
const privateCopy: PageCopy = {
  zh: ['就医报告与资料准备 | Univadoc', '查看就医报告或准备专业预审资料，与Univadoc沟通您的就诊需求。'],
  en: ['Medical Reports & Record Preparation | Univadoc', 'Access your medical report or prepare records for review. Contact Univadoc to discuss your medical care needs.'],
  id: ['Laporan Medis & Persiapan Dokumen | Univadoc', 'Akses laporan medis atau siapkan dokumen untuk peninjauan. Hubungi Univadoc untuk mendiskusikan kebutuhan perawatan Anda.'],
  ms: ['Laporan Perubatan & Persediaan Rekod | Univadoc', 'Akses laporan perubatan atau sediakan rekod untuk semakan. Hubungi Univadoc untuk membincangkan keperluan rawatan anda.'],
}
export function seoLanguage(value: string | null | undefined): SeoLanguage {
  return resolveSiteLocale(value) || defaultPatientLocale
}
export function isPrivatePatientUrl(url: URL): boolean {
  return [...url.searchParams.keys()].some(key => privateQuery.test(key))
}
export function localizedSeoUrl(path: string, language: SeoLanguage): string {
  return `${seoOrigin}${patientDirectory(path, language)}`
}
export function publicSeoPath(url: URL): string {
  let path = patientPath(url.pathname)
  if (path === '/index.html') path = '/'
  if (path === '/steps/toolkit-detail') {
    const guide = `/guides/${url.searchParams.get('article') || ''}`
    if (pages[guide]) return guide
  }
  if (path === '/dental' && url.searchParams.get('detail') === '1') {
    const doctor = `/dental/doctors/${url.searchParams.get('doctor') || ''}`
    if (pages[doctor]) return doctor
  }
  return path
}
export function pageLanguages(path: string) {
  return seoLanguages.filter(lang => patientPageLocale(path, lang) === lang)
}
export function pageSeo(input: string, preferredLanguage?: string) {
  const url = new URL(input, seoOrigin)
  const path = publicSeoPath(url)
  const language = patientPageLocale(path, seoLanguage(preferredLanguage || directoryLocale(url.pathname) || url.searchParams.get('lang') || (/^\/hospital(?:\/|$)/.test(path) ? 'zh' : undefined)))
  const indexable = Boolean(pages[path]) && !isPrivatePatientUrl(url)
  const [title, description] = (indexable ? pages[path]! : privateCopy)[language]
  const canonical = indexable ? localizedSeoUrl(path, language) : null
  const alternates = indexable ? [
    ...pageLanguages(path).map(lang => ({ language: htmlLanguages[lang], url: localizedSeoUrl(path, lang) })),
    { language: 'x-default', url: localizedSeoUrl(path, defaultPatientLocale) },
  ] : []
  const organization = {
    '@type': 'Organization', '@id': `${seoOrigin}/#organization`, name: 'Univadoc',
    url: localizedSeoUrl('/', defaultPatientLocale), logo: `${seoOrigin}/images/brand/univadoc-2026-11-30-dark.png`,
    legalName, email: publicContacts.email, telephone: '+86' + publicContacts.phone,
    sameAs: ['https://www.facebook.com/share/19QEe4vFdQ/?mibextid=wwXIfr', 'https://www.instagram.com/lvanqi2468/'],
  }
  const website = {
    '@type': 'WebSite', '@id': `${seoOrigin}/#website`, name: 'Univadoc',
    url: localizedSeoUrl('/', defaultPatientLocale), publisher: { '@id': organization['@id'] }, inLanguage: seoLanguages.map(lang => htmlLanguages[lang]),
  }
  const breadcrumbPaths = path.startsWith('/guides/') ? ['/', '/steps', path]
    : path.startsWith('/dental/doctors/') || path === '/dental/implants' || path === '/dental-implant' ? ['/', '/dental', path]
    : path === '/' ? ['/'] : ['/', path]
  const breadcrumbs = {
    '@type': 'BreadcrumbList', '@id': `${canonical}#breadcrumb`,
    itemListElement: breadcrumbPaths.map((item, index) => ({
      '@type': 'ListItem', position: index + 1, name: pages[item]?.[language][0].split(' | ')[0], item: localizedSeoUrl(item, language),
    })),
  }
  const dentist = dentists.find(([slug]) => path === `/dental/doctors/${slug}`)
  const guide = path.startsWith('/guides/') || path === '/steps/toolkit-detail'
  const webpage = {
    '@type': dentist || path === '/dental' || path === '/dental/implants' || path === '/dental-implant' || path === '/diseases-technologies' ? 'MedicalWebPage' : 'WebPage',
    '@id': `${canonical}#webpage`, url: canonical, name: title, description, inLanguage: htmlLanguages[language],
    isPartOf: { '@id': website['@id'] }, publisher: { '@id': organization['@id'] },
    ...(path === '/' ? {} : { breadcrumb: { '@id': breadcrumbs['@id'] } }),
    ...(guide ? { mainEntity: {
      '@type': 'Article', headline: title.split(' | ')[0], description, inLanguage: htmlLanguages[language],
      mainEntityOfPage: { '@id': `${canonical}#webpage` }, publisher: { '@id': organization['@id'] },
    } } : {}),
    ...(dentist ? { mainEntity: {
      '@type': 'Person', '@id': `${canonical}#doctor`, name: language === 'zh' ? dentist[1] : dentist[2], alternateName: language === 'zh' ? dentist[2] : dentist[1], url: canonical, description,
      jobTitle: { zh: '牙科医生', en: 'Dentist', id: 'Dokter gigi', ms: 'Doktor gigi' }[language],
    } } : {}),
  }
  return {
    language, htmlLanguage: htmlLanguages[language], ogLocale: ogLocales[language], path,
    title, description, canonical, alternates, indexable,
    robots: indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow, nosnippet',
    image: `${seoOrigin}/images/brand/univadoc-2026-11-30-dark.png`,
    jsonLd: indexable ? { '@context': 'https://schema.org', '@graph': [organization, website, webpage, ...(path === '/' ? [] : [breadcrumbs])] } : null,
  }
}
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!)
export function seoHead(input: string, language?: string): string {
  const seo = pageSeo(input, language)
  const meta = (key: string, value: string, property = false) => `<meta ${property ? 'property' : 'name'}="${key}" content="${escapeHtml(value)}" data-huanyu-seo />`
  return [
    '<!-- huanyu-seo:start -->', `<title>${escapeHtml(seo.title)}</title>`, meta('description', seo.description), meta('robots', seo.robots),
    ...(seo.canonical ? [`<link rel="canonical" href="${escapeHtml(seo.canonical)}" data-huanyu-seo />`] : []),
    ...seo.alternates.map(item => `<link rel="alternate" hreflang="${item.language}" href="${escapeHtml(item.url)}" data-huanyu-seo />`),
    meta('og:type', 'website', true), meta('og:site_name', 'Univadoc', true), meta('og:title', seo.title, true),
    meta('og:description', seo.description, true), meta('og:locale', seo.ogLocale, true), meta('og:image', seo.image, true),
    ...(seo.canonical ? [meta('og:url', seo.canonical, true)] : []),
    meta('twitter:card', 'summary'), meta('twitter:title', seo.title), meta('twitter:description', seo.description), meta('twitter:image', seo.image),
    ...(seo.jsonLd ? [`<script type="application/ld+json" data-huanyu-seo>${JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c')}</script>`] : []),
    '<!-- huanyu-seo:end -->',
  ].join('\n    ')
}
export function seoDocument(html: string, input: string, language?: string): string {
  const seo = pageSeo(input, language)
  return html.replace(/<!-- huanyu-seo:start -->[\s\S]*?<!-- huanyu-seo:end -->/g, '')
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta\b(?=[^>]*name=["'](?:description|robots)["'])[^>]*>/gi, '')
    .replace(/<html\b[^>]*>/i, `<html lang="${seo.htmlLanguage}">`)
    .replace('</head>', `    ${seoHead(input, language)}\n  </head>`)
}
