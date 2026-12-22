// Verify files without running application code, just as an HTML-only crawler would.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(process.argv[2] || 'dist')
const read = path => readFileSync(root + path, 'utf8')
const map = JSON.parse(read('/seo-entry-map.json'))
const nginx = read('/seo-nginx-map.conf')
const worker = read('/patient-cache-sw.js')
const sitemap = read('/sitemap.xml')
const origin = 'https://www.huanyumedical.com'
const urls = new Map([...sitemap.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/g)].map(([, url, links]) => [url, links]))
const privatePage = read(map.private)
assert.match(privatePage, /content="noindex/)
assert.doesNotMatch(privatePage, /<article>|rel="canonical"|application\/ld\+json/)
assert.equal(urls.size, new Set(Object.values(map.pages)).size)
const links = new Map()
for (const [key, file] of Object.entries(map.pages)) {
  const html = read(file)
  const digest = createHash('sha256').update(html).digest('hex').slice(0,24)
  assert.equal(file, '/patient-shell/' + digest + '.html')
  assert(nginx.includes(`"${key}:" "${file}"`), key)
  if (worker.includes(`"${key}"`)) assert(worker.includes(`"${key}":"${file}"`), key)
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)[1]
  const url = new URL(canonical)
  assert.equal(canonical, origin + (key.match(/^\/dental-implant\?lang=(ms|pt|id)$/) ? '/dental-implant?lang=en' : key))
  assert(urls.has(canonical))
  const expected = [...urls.keys()].filter(other => new URL(other).pathname === url.pathname)
  const alternates = [...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
  assert.equal(alternates.length, expected.length + 1)
  assert.equal(new Set(alternates.map(([,lang]) => lang)).size, alternates.length)
  assert(alternates.some(([,lang]) => lang === 'x-default'))
  for (const target of expected) {
    assert(alternates.some(([, , href]) => href === target))
  }
  for (const [, lang, href] of alternates) {
    assert.equal(href, origin + url.pathname + '?lang=' + (lang === 'x-default' ? 'en' : lang.split('-')[0]))
    assert(urls.get(canonical).includes(`hreflang="${lang}" href="${href}"`))
  }
  const body = html.match(/<main>(.*?)<\/main>/s)?.[1]
  assert(body?.includes('<article>') && body.includes('<section><h2>'), key)
  assert.equal(body.split('<h1>').length, 2, key)
  assert.doesNotMatch(body, /<(form|input|script|iframe|textarea)\b|(?:token|submissionNo)=/i)
  for (const [, src, alt] of body.matchAll(/<img .*?src="([^"]*)" alt="([^"]*)"/g)) {
    assert(alt && existsSync(root + src), key + ' ' + src)
  }
  const targets = [...body.matchAll(/<a href="([^"]+)">/g)].map(match => match[1])
  assert(targets.length && targets.every(t => urls.has(origin + t) && new URL(origin + t).search === url.search), key)
  links.set(key, targets)
  const schemas = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]))
  const page = schemas[0]['@graph'].find(item => item.url === canonical && item['@type'].endsWith('Page'))
  assert(page, key)
  if (url.pathname.startsWith('/dental/doctors/')) assert.equal(page.mainEntity['@type'], 'Person')
  if (/^\/(guides\/|steps\/toolkit-detail)/.test(key)) assert.equal(page.mainEntity['@type'], 'Article')
  if (['/trust','/dental/implants'].includes(url.pathname)) {
    const faq = schemas.find(item => item['@type'] === 'FAQPage')
    assert(faq?.mainEntity.length, key)
    for (const q of faq.mainEntity) assert(q.name && q.acceptedAnswer.text)
  }
}
const seen = new Set([...links.keys()].filter(key => key.startsWith('/?lang=')))
for (const key of seen) for (const target of links.get(key)) seen.add(target)
assert.equal(seen.size, urls.size, 'Every canonical page must be reachable from its localized homepage')
console.log('Verified SEO HTML, links, sitemap, schemas, hashes and private fallback:', urls.size)
