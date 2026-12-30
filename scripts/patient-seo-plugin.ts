import { notFoundHtml } from './patient-not-found'
import type { Connect, Plugin, ResolvedConfig } from 'vite'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pageLanguages, pageSeo, seoDocument, seoLanguages, seoPublicPaths, localizedSeoUrl, privateQueryPattern } from '../src/seo/metadata'
import { guideKeys } from '../src/data/guideRoutes'
import { directoryLocale, resolveSiteLocale, patientPath, patientDirectory, defaultPatientLocale, patientLocalePreferenceKey } from '../src/i18n/languages'

export function injectPatientLocaleSettings(html: string) {
  const settings = JSON.stringify({ defaultLocale: defaultPatientLocale, preferenceKey: patientLocalePreferenceKey, codes: seoLanguages })
  return html.replace('__HUANYU_PATIENT_LOCALE_SETTINGS__', settings)
}

// Match production redirects and error status when previewing the site locally.
// Leave Vite's assets, API proxies and staff applications to their own handlers.
const redirects: Record<string,string> = {
  '/index.html': '/', '/trust-faq': '/trust', '/about-us': '/about', '/visa': '/guides/visa',
}
const extraPaths = ['/my-services','/professional-report','/equipment','/cost','/cost-generated']
const localPublicRoutes: Connect.NextHandleFunction = (req, res, next) => {
  if (!['GET','HEAD'].includes(req.method || '')) return next()
  const url = new URL(req.url || '/', 'http://localhost')
  const raw = patientPath(url.pathname)
  const article = url.searchParams.get('article')
  const guide = raw === '/steps/toolkit-detail' && article && guideKeys.includes(article)
  const path = guide ? '/guides/' + article : redirects[raw] || raw
  const known = seoPublicPaths.includes(path) || extraPaths.includes(path)
  if (!known && (!req.headers.accept?.includes('text/html') ||
      /^\/(?:@|api\/|hospital(?:\/|$)|admin\/|expert-review|go\/|\.well-known\/|assets\/|src\/|images\/)/.test(url.pathname) ||
      /\.[a-z0-9]+$/i.test(url.pathname))) return next()
  const saved = req.headers.cookie?.match(/(?:^|;\s*)univadoc_locale=(en|ms|id|zh)(?:;|$)/)?.[1]
  const browser = (req.headers['accept-language'] || '').split(',')
    .filter(value => !/;\s*q=0(?:\.0+)?\s*$/.test(value))
    .map(value => value.trim().split(';')[0]?.split('-')[0]?.toLowerCase())
    .find(code => code && seoLanguages.some(l => l === code))
  const requested = url.searchParams.get('lang')
  const lang = directoryLocale(url.pathname) ||
    resolveSiteLocale(requested ?? saved ?? browser) || defaultPatientLocale
  if (!known) {
    res.writeHead(404, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store'})
    return res.end(notFoundHtml(lang))
  }
  const query = url.search.slice(1).split('&').filter(field =>
    field && !/^lang(?:=|$)/i.test(field) && !(guide && /^article=/.test(field))).join('&')
  const target = patientDirectory(path, lang) + (query ? '?' + query : '')
  if (target === url.pathname + url.search) return next()
  res.writeHead(301, {Location: target, 'Cache-Control':'private, no-store', Vary:'Accept-Language, Cookie'})
  res.end()
}

export function patientSeoPlugin(): Plugin {
  let config: ResolvedConfig
  let entryMap: { pages: Record<string, string>; private: string } | undefined
  return {
    name: 'huanyu-patient-seo',
    configResolved(value) { config = value },
    transformIndexHtml: {
      order: 'post',
      handler(html, context) {
        return seoDocument(injectPatientLocaleSettings(html), context.originalUrl || context.path || '/')
      },
    },
    configureServer(server) {
      server.middlewares.use(localPublicRoutes)
    },
    configurePreviewServer(server) {
      server.middlewares.use(localPublicRoutes)
      server.middlewares.use((request, response, next) => {
        const url = new URL(request.url || '/', 'http://localhost')
        if (!seoPublicPaths.includes(patientPath(url.pathname)) && patientPath(url.pathname) !== '/professional-report') return next()
        const root = resolve(config.root, config.build.outDir)
        entryMap ||= JSON.parse(readFileSync(resolve(root, 'seo-entry-map.json'), 'utf8'))
        const seo = pageSeo(url.href)
        const key = patientDirectory(seo.path, seo.language)
        const file = seo.indexable ? entryMap!.pages[key] : entryMap!.private
        if (!file || !existsSync(resolve(root, `.${file}`))) return next()
        response.setHeader('Content-Type', 'text/html; charset=utf-8')
        response.setHeader('Cache-Control', 'private, no-store')
        response.end(readFileSync(resolve(root, `.${file}`)))
      })
    },
    writeBundle: {
      order: 'post', sequential: true,
      handler() {
        execFileSync(process.execPath, [resolve(config.root, 'scripts/prerender-seo.mjs'),
          resolve(config.root, config.build.outDir)], { stdio: 'inherit' })
      },
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const entry = bundle['index.html']
        if (!entry || entry.type !== 'asset') throw new Error('Missing final patient HTML')
        const html = String(entry.source)
        for (const lang of seoLanguages) {
          this.emitFile({type:'asset', fileName:'not-found-' + lang + '.html', source:notFoundHtml(lang)})
        }
        const pages: Record<string, string> = {}
        const emitShell = (source: string) => {
          const digest = createHash('sha256').update(source).digest('hex').slice(0, 24)
          const path = `/patient-shell/${digest}.html`
          if (!bundle[path.slice(1)]) this.emitFile({ type: 'asset', fileName: path.slice(1), source })
          return path
        }
        for (const path of seoPublicPaths) for (const language of seoLanguages) {
          const shell = seoDocument(html, path, language)
          const fallback = '<noscript><img height="1" width="1" style="display:none" alt="" referrerpolicy="no-referrer" src="https://www.facebook.com/tr?id=1893648941832194&amp;ev=PageView&amp;noscript=1"></noscript>'
          pages[patientDirectory(path, language)] = emitShell(path === '/report' || path === '/professional-report'
            ? shell : shell.replace('</body>', fallback + '</body>'))
        }
        const privateShell = emitShell(seoDocument(html, '/professional-report', defaultPatientLocale))
        this.emitFile({ type: 'asset', fileName: 'seo-entry-map.json', source: JSON.stringify({ pages, private: privateShell }, null, 2) + '\n' })
        const codes = seoLanguages.join('|')
        const routeMap = seoPublicPaths.map(path => {
          const pattern = path === '/' ? `/(?:${codes}|pt)?/?` : `/(?:(?:${codes}|pt)/)?${path.slice(1)}/?`
          return String.raw`    "~^${pattern}(?:\?|$)" "${path}";`
        }).join('\n')
        const fileMap = Object.entries(pages).map(([key, file]) => `    "${key}:" "${file}";`).join('\n')
        // Derive both language and path from the original request, before
        // internal redirects to index.html or a branded error document.
        const nginx = String.raw`# Generated with this exact build. Include in nginx http context.
map $http_accept_language $univadoc_browser_tag {
    default en;
    "~*^(?:[^,]*,)*?\s*(${codes})(?:-[a-z0-9-]+)?\s*(?!;\s*q=0(?:\.0+)?\s*(?:,|$))(?:;|,|$)" $1;
}
map $univadoc_browser_tag $univadoc_browser {
    default en;
${seoLanguages.map(lang => `    ${lang} ${lang};`).join('\n')}
}
map $cookie_univadoc_locale $univadoc_preferred {
    default $univadoc_browser;
${seoLanguages.map(lang => `    ${lang} ${lang};`).join('\n')}
}
map $args $univadoc_query_language {
    default $univadoc_preferred;
${seoLanguages.map(lang => `    "~*(?:^|&)lang=${lang}(?:[-_][a-z0-9-]+)?(?:&|$)" ${lang};`).join('\n')}
    "~*(?:^|&)lang(?:=|&|$)" en;
}
map $request_uri $huanyu_seo_language {
    default $univadoc_query_language;
${seoLanguages.map(lang => String.raw`    "~^/${lang}(?:/|\?|$)" ${lang};`).join('\n')}
    "~^/pt(?:/|\?|$)" en;
}
map $request_uri $huanyu_seo_route {
    default "";
${routeMap}
    "~^/(?:(?:${codes}|pt)/)?index\.html(?:\?|$)" "/";
}
map $args $huanyu_seo_private {
    default "";
    "~*(?:^|&)(?:${privateQueryPattern.replace(/^\^\(\?:|\)$/g, '')})(?:[^=]*?)=" private;
}
map "/$huanyu_seo_language$huanyu_seo_route:$huanyu_seo_private" $huanyu_seo_entry {
    default "${privateShell}";
${fileMap}
}
`
        this.emitFile({ type: 'asset', fileName: 'seo-nginx-map.conf', source: nginx })
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${seoPublicPaths.flatMap(path => pageLanguages(path).map(language => {
          const seo = pageSeo(localizedSeoUrl(path, language))
          return `  <url><loc>${seo.canonical}</loc><lastmod>2026-12-30</lastmod>${seo.alternates.map(item => `<xhtml:link rel="alternate" hreflang="${item.language}" href="${item.url}" />`).join('')}</url>`
        })).join('\n')}\n</urlset>\n`
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
      },
    },
  }
}
