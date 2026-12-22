import type { Plugin } from 'vite'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { guideKeys, guidePath } from '../src/data/guideRoutes'
import { privateQueryPattern } from '../src/seo/metadata'
import { defaultPatientLocale, patientLanguages } from '../src/i18n/languages'

// Public shells are build-generated and contain no patient data. API, report,
// authentication, expert and administration navigations stay network-only.
export const publicPatientRoutes = [
  '/', '/why-china', '/trust', '/insurance', '/hospitals', '/doctors',
  ...guideKeys.map(guidePath), '/cases', '/dental', '/dental-implant', '/diseases-technologies', '/steps', '/steps/toolkit-detail', '/about',
]

export function patientCachePlugin(): Plugin {
  return {
    name: 'huanyu-public-patient-shell-cache',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const script = readFileSync(fileURLToPath(new URL('../src/bootstrap/patientCacheRegistration.js', import.meta.url)), 'utf8')
        return html.replace('</body>', `<script>(function(){${script}\ninstallPublicPatientCache(${JSON.stringify(publicPatientRoutes)})})()</script></body>`)
      },
    },
    generateBundle: {
      // Run after Vite has emitted the final HTML with its hashed imports.
      order: 'post',
      handler(_options, bundle) {
        const entry = bundle['index.html']
        if (!entry || entry.type !== 'asset') throw new Error('Missing final patient HTML shell')
        const html = String(entry.source)
        const digest = createHash('sha256').update(html).digest('hex').slice(0, 24)
        const shell = `/patient-shell/${digest}.html`
        this.emitFile({ type: 'asset', fileName: shell.slice(1), source: html })
        const entries = bundle['seo-entry-map.json']
        if (!entries || entries.type !== 'asset') throw new Error('Missing localized public shell map')
        const localized = JSON.parse(String(entries.source)).pages as Record<string, string>
        const publicShells = Object.fromEntries(Object.entries(localized).filter(([key]) => publicPatientRoutes.includes(key.split('?')[0]!)))
        const worker = readFileSync(fileURLToPath(new URL('../src/bootstrap/patientCacheWorker.js', import.meta.url)), 'utf8')
          .replace('__PUBLIC_ROUTES__', JSON.stringify(publicPatientRoutes))
          .replace('__SHELL_URL__', JSON.stringify(shell))
          .replace('__SEO_SHELLS__', JSON.stringify(publicShells))
          .replace('__PATIENT_DEFAULT_LOCALE__', JSON.stringify(defaultPatientLocale))
          .replace('__PATIENT_LOCALES__', JSON.stringify(patientLanguages.map(({ code }) => code)))
          .replace('__PRIVATE_QUERY_PATTERN__', JSON.stringify(privateQueryPattern))
        this.emitFile({ type: 'asset', fileName: 'patient-cache-sw.js', source: worker })
      },
    },
  }
}
