import { patientPath } from '@/i18n/languages'
import { seoPublicPaths } from '@/seo/metadata'

const pixelId = '1893648941832194'
const implant = '/dental-implant'
const publicPages = new Set(seoPublicPaths.filter(path => path !== '/report' && path !== '/professional-report'))
const campaignKey = /^(utm_(source|campaign|medium|content|term|id)|fbclid|gclid|msclkid|source_id|ref)$/
type Pixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void
  queue: IArguments[]
  disablePushState: boolean
}
const host = window as Window & { fbq?: Pixel; _fbq?: Pixel }
let active = ''
let pixel: Pixel | undefined

// Meta can include the URL and referrer even when track() has no event data.
function eligible(url: URL) {
  if (!publicPages.has(patientPath(url.pathname))) return false
  if (url.hash && !/^#[a-z][a-z0-9-]{0,60}$/i.test(url.hash)) return false
  for (const [key, value] of url.searchParams) {
    if (key === 'lang' && /^(en|zh|id|ms)$/i.test(value)) continue
    if (!campaignKey.test(key) || !/^[\w. -]{1,512}$/.test(value)) return false
  }
  return true
}

function safeLocation() {
  if (!eligible(new URL(location.href))) return false
  if (!document.referrer) return true
  const ref = new URL(document.referrer)
  return ref.origin === location.origin ? eligible(ref) : ref.pathname === '/' && !ref.search
}

function contact(event: MouseEvent) {
  if (active !== implant || !event.isTrusted || event.defaultPrevented ||
    event.button !== (event.type === 'click' ? 0 : 1)) return
  const anchor = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]')
  if (!anchor || anchor.origin !== location.origin || anchor.pathname !== '/go/wa') return
  try {
    if (safeLocation()) pixel?.('track', 'Contact')
  } catch { /* Never block navigation. */ }
}

function install() {
  const fbq: Pixel = Object.assign(function () {
    if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments as unknown as unknown[])
    else fbq.queue.push(arguments)
  }, { queue: [] as IArguments[], loaded: true, version: '2.0', disablePushState: true })
  Object.assign(fbq, { push: fbq })
  host.fbq = host._fbq = fbq
  fbq('set', 'autoConfig', false, pixelId)
  fbq('init', pixelId)
  const script = document.createElement('script')
  script.async = true
  script.referrerPolicy = 'no-referrer'
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(script)
  document.addEventListener('click', contact)
  document.addEventListener('auxclick', contact)
  return fbq
}

// Called once per successful navigation, including the first. Ignore locale/hash changes.
export function trackMarketingPage() {
  try {
    const path = safeLocation() ? patientPath(location.pathname) : ''
    if (active === path) return
    active = path
    if (!path) {
      if (pixel && !pixel.callMethod) pixel.queue = pixel.queue.filter(item => item[0] !== 'track')
      return
    }
    pixel ||= install()
    pixel('track', 'PageView')
    if (path === implant) pixel('track', 'ViewContent')
  } catch { /* Tracking is optional. */ }
}
