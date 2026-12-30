import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { extract, publicFiles } from './site-i18n-catalog.mjs'
import { publicBrandCopy } from './patient-brand.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const prefix = 'virtual:huanyu-patient-copy/'
const registry = 'virtual:huanyu-patient-copy'
const locales = ['en', 'id', 'ms', 'pt']

/** Split the reviewed catalog from the actual import graph, never a stale
 * locations artifact. Source/copy updates are picked up on every build. */
export function patientLocalePlugin(views) {
  let packs, brandAliases
  const buildPacks = () => {
    const extracted = extract(true)
    const { sources, locations } = extracted
    brandAliases = extracted.brandAliases
    const relativeFiles = seeds => new Set(publicFiles(seeds).map(file => path.relative(root, file).split(path.sep).join('/')))
    const shared = relativeFiles(['src/components/layout/PatientLayout.vue'])
    shared.add('src/i18n/locales/zh.json')
    shared.add('src/router/index.ts')
    const templates = JSON.parse(fs.readFileSync(path.join(root, 'src/i18n/site-copy/templates.json'), 'utf8'))
    const sourceFiles = key => [...locations[key]].map(file => file.split(path.sep).join('/'))
    const common = new Set(Object.keys(sources).filter(key => Object.hasOwn(templates, key) || sourceFiles(key).some(file => shared.has(file))))
    const keys = { common }
    const covered = new Set(common)
    for (const [scope, view] of Object.entries(views)) {
      const files = relativeFiles([`src/views/patient/${view}.vue`])
      keys[scope] = new Set(Object.keys(sources).filter(key => !common.has(key) && sourceFiles(key).some(file => files.has(file))))
      for (const key of keys[scope]) covered.add(key)
    }
    const missing = Object.keys(sources).filter(key => !covered.has(key))
    if (missing.length) throw new Error(`Public copy has no route scope: ${missing.slice(0, 6).join(', ')}`)
    return Object.fromEntries(locales.flatMap(locale => {
      const catalog = JSON.parse(fs.readFileSync(path.join(root, `src/i18n/site-copy/${locale}.json`), 'utf8'))
      // Keep only the two lazy packs for reading existing Portuguese reports.
      return Object.entries(keys).filter(([scope]) => locale !== 'pt' || scope === 'common' || scope === 'report').map(([scope, selected]) => {
        const copy = Object.fromEntries([...selected].sort().map(key => {
          if (!catalog[key]) throw new Error(`Missing ${locale}/${scope} translation: ${key}`)
          return [key, catalog[key]]
        }))
        return [`${locale}/${scope}`, copy]
      })
    }))
  }
  return {
    name: 'huanyu-route-locale-catalog',
    resolveId(id) { if (id === registry || id.startsWith(prefix)) return `\0${id}` },
    load(id) {
      if (id !== `\0${registry}` && !id.startsWith(`\0${prefix}`)) return
      packs ||= buildPacks()
      if (id === `\0${registry}`) return `export const brandAliases = ${JSON.stringify(brandAliases)}; export default {${Object.keys(packs).map(key => `${JSON.stringify(key)}:()=>import(${JSON.stringify(prefix + key)}).then(module=>module.default)`).join(',')}}`
      const key = id.slice(prefix.length + 1)
      if (!packs[key]) throw new Error(`Unknown patient translation scope ${key}`)
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(packs[key]))})`
    },
    // The production packer re-reads the original news export after normal
    // transforms. Also clean its layer names and split text runs in the final
    // chunk, without editing the signed-off source files or live user input.
    renderChunk(code, chunk) {
      if (!chunk.moduleIds.some(id => id.includes('/src/data/about-source/') ||
        id.includes('/docs/figma-source/') && id.includes('/news/'))) return
      const updated = code.replace(/\b(?:Joyful Medical|Universal Doctor)\b/gi, publicBrandCopy)
      if (updated !== code) return { code: updated, map: null }
    },
    handleHotUpdate({ server }) {
      packs = undefined
      // These modules are generated from the import graph and JSON catalogs.
      // Invalidating only our local cache leaves Vite serving stale virtual
      // modules after Figma copy or locale files change during development.
      for (const module of server.moduleGraph.idToModuleMap.values()) {
        if (module.id?.startsWith(`\0${prefix}`)) server.moduleGraph.invalidateModule(module)
      }
    },
  }
}
