import type { Plugin, ResolvedConfig } from 'vite'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pageLanguages, pageSeo, seoDocument, seoLanguages, seoPublicPaths, localizedSeoUrl, privateQueryPattern } from '../src/seo/metadata'
import { defaultPatientLocale, patientLocalePreferenceKey } from '../src/i18n/languages'

export function injectPatientLocaleSettings(html: string) {
  const settings = JSON.stringify({ defaultLocale: defaultPatientLocale, preferenceKey: patientLocalePreferenceKey, codes: seoLanguages })
  return html.replace('__HUANYU_PATIENT_LOCALE_SETTINGS__', settings)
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
    configurePreviewServer(server) {
      server.middlewares.use((request, response, next) => {
        const url = new URL(request.url || '/', 'http://localhost')
        if (!seoPublicPaths.includes(url.pathname.replace(/\/$/, '') || '/') && url.pathname !== '/professional-report') return next()
        const root = resolve(config.root, config.build.outDir)
        entryMap ||= JSON.parse(readFileSync(resolve(root, 'seo-entry-map.json'), 'utf8'))
        const seo = pageSeo(url.href)
        const key = `${seo.path}?lang=${seo.language}`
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
          pages[`${path}?lang=${language}`] = emitShell(path === '/report' || path === '/professional-report'
            ? shell : shell.replace('</body>', fallback + '</body>'))
        }
        const privateShell = emitShell(seoDocument(html, '/professional-report', 'zh'))
        this.emitFile({ type: 'asset', fileName: 'seo-entry-map.json', source: JSON.stringify({ pages, private: privateShell }, null, 2) + '\n' })
        const routeMap = seoPublicPaths.map(path => `    "~^${path === '/' ? '/' : path + '/?'}(?:\\?|$)" "${path}";`).join('\n')
        const fileMap = Object.entries(pages).map(([key, file]) => `    "${key}:" "${file}";`).join('\n')
        const nginx = `# Generated with this exact build. Include in nginx http context.\nmap $arg_lang $huanyu_seo_language {\n    default ${defaultPatientLocale};\n${seoLanguages.map(lang => `    "~*^${lang}(?:[-_][a-z]+)?$" ${lang};`).join('\n')}\n}\nmap $request_uri $huanyu_seo_route {\n    default "";\n${routeMap}\n    "~^/index\\.html(?:\\?|$)" "/";\n}\nmap $args $huanyu_seo_private {\n    default "";\n    "~*(?:^|&)(?:${privateQueryPattern.replace(/^\^\(\?:|\)$/g, '')})(?:[^=]*?)=" private;\n}\nmap "$huanyu_seo_route?lang=$huanyu_seo_language:$huanyu_seo_private" $huanyu_seo_entry {\n    default "${privateShell}";\n${fileMap}\n}\n`
        this.emitFile({ type: 'asset', fileName: 'seo-nginx-map.conf', source: nginx })
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${seoPublicPaths.flatMap(path => pageLanguages(path).map(language => {
          const seo = pageSeo(localizedSeoUrl(path, language))
          return `  <url><loc>${seo.canonical}</loc>${seo.alternates.map(item => `<xhtml:link rel="alternate" hreflang="${item.language}" href="${item.url}" />`).join('')}</url>`
        })).join('\n')}\n</urlset>\n`
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
      },
    },
  }
}
