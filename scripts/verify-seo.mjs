// Verify files without running application code, just as an HTML-only crawler would.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(process.argv[2] || 'dist')
const read = path => readFileSync(root + path, 'utf8')
const map = JSON.parse(read('/seo-entry-map.json'))
const nginx = read('/seo-nginx-map.conf')
const worker = read('/patient-cache-sw.js')
const sitemap = read('/sitemap.xml')
const origin = 'https://www.univadoc.com'
assert(read('/robots.txt').split('\n').includes('Sitemap: ' + origin + '/sitemap.xml'))
assert.doesNotMatch(sitemap, /huanyumedical\.com/i)
const urls = new Map([...sitemap.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/g)].map(([, url, links]) => [url, links]))
const privatePage = read(map.private)
assert.match(privatePage, /content="noindex/)
assert.doesNotMatch(privatePage, /<article>|rel="canonical"|application\/ld\+json/)
assert.equal(urls.size, new Set(Object.values(map.pages)).size)
// Includes packed design layer names and text runs outside the HTML shell.
for (const file of readdirSync(resolve(root, 'assets'))) {
  if (file.endsWith('.js')) assert.doesNotMatch(read('/assets/' + file), /Joyful|Huanyu\s+Medical|Universal Doctor|qq\.com|15855159472|\(555\) 000-0000|to be verified|\bFull name\b/i, file)
}
const links = new Map()
for (const [key, file] of Object.entries(map.pages)) {
  const html = read(file)
  // Check what search engines actually read, including image alt text,
  // Open Graph and FAQ JSON-LD. Internal IDs and API hostnames are unrelated.
  const publicCopy = html.replace(/<(style|script)(?![^>]*application\/ld\+json)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
  assert.doesNotMatch(publicCopy, /Joyful|Huanyu\s+Medical|Universal Doctor|Unido?ctor|Huanyu (?:Cloud )?Medical|Huanyu Dental|寰宇(?:云医|医疗)|Univadoc Univadoc/i, key)
  assert.doesNotMatch(publicCopy, /(?<![\w@./-])univadoc(?![\w@./-])/, key)
  const route = key.slice(3)
  if (route === '/news') assert.match(publicCopy, /<h3>[^<]*Univadoc[^<]*<\/h3>/, key)
  assert.doesNotMatch(publicCopy, /\[to be verified\]|【待核实】|\(555\) 000-0000|60💲|235💲|\$6000000000/i, key)
  if (route === '/about') assert.doesNotMatch(publicCopy, /已验证评论|Verified review|Full name/i, key)
  if (route === '/insurance') assert.doesNotMatch(publicCopy, /95%\+|70-85%|90%\+|直赔合作保险公司|Direct billing insurance partners/i, key)
  if (route === '/dental/implants') assert.doesNotMatch(publicCopy, /★★★★★|EN · ZH · BM · VI/, key)
  const digest = createHash('sha256').update(html).digest('hex').slice(0,24)
  assert.equal(file, '/patient-shell/' + digest + '.html')
  assert(nginx.includes(`"${key}:" "${file}"`), key)
  if (worker.includes(`"${key}"`)) assert(worker.includes(`"${key}":"${file}"`), key)
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)[1]
  const url = new URL(canonical)
  assert.match(key,/^\/(?:en|id|ms|zh)\/(?:[^?#]*[^/?#])?$/)
  assert.equal(canonical, origin + key)
  assert(publicCopy.includes('© 寰宇新辰生物科技有限公司 / Univadoc'),key)
  assert.equal(url.search,'')
  assert.match(urls.get(canonical), /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/)
  assert(urls.has(canonical))
  assert.equal(html.match(/property="og:url" content="([^"]+)"/)?.[1], canonical, key)
  assert(!html.match(/<head>[\s\S]*?<\/head>/i)?.[0].includes('huanyumedical.com'), key)
  for (const tag of ['og:image', 'twitter:image']) {
    const image = html.match(new RegExp('(?:name|property)="' + tag + '" content="([^"]+)"'))?.[1]
    assert(image && new URL(image).origin === origin, key)
  }
  const expected = [...urls.keys()].filter(other => new URL(other).pathname.slice(3) === route)
  const alternates = [...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
  assert.equal(alternates.length,5)
  assert.equal(alternates.length, expected.length + 1)
  assert.equal(new Set(alternates.map(([,lang]) => lang)).size, alternates.length)
  assert(alternates.some(([,lang]) => lang === 'x-default'))
  for (const target of expected) {
    assert(alternates.some(([, , href]) => href === target))
  }
  for (const [, lang, href] of alternates) {
    assert.equal(href, origin + '/' + (lang === 'x-default' ? 'en' : lang.split('-')[0]) + route)
    assert(urls.get(canonical).includes(`hreflang="${lang}" href="${href}"`))
  }
  const body = html.match(/<main>(.*?)<\/main>/s)?.[1]
  assert(body?.includes('<article>') && body.includes('<section><h2>'), key)
  assert.equal(body.split('<h1>').length, 2, key)
  assert.doesNotMatch(body, /<(form|input|script|iframe|textarea)\b|(?:token|submissionNo)=/i)
  for (const [, src, alt] of body.matchAll(/<img .*?src="([^"]*)" alt="([^"]*)"/g)) {
    assert(alt && existsSync(root + src), key + ' ' + src)
  }
  assert.match(body, /<a href="tel:\+19157049725">/, key)
  assert.doesNotMatch(html, /qq\.com|15855159472|\bFull name\b|to be verified|\(555\) 000-0000/i, key)
  assert.match(body, /wa\.me/, key)
  assert.match(body, /<a href="mailto:[^"]+">/, key)
  assert.match(body, /href="\/go\/wa\?[^"]+lang=(?:en|zh|ms|id)&amp;/, key)
  for (const [tag] of body.matchAll(/<img [^>]+>/g)) assert.match(tag, /width="[1-9]\d*" height="[1-9]\d*"/, key)
  const targets = [...body.split('<footer>')[0].matchAll(/<a href="([^"]+)">/g)].map(match => match[1])
  assert(targets.length && targets.every(t => urls.has(origin + t) && t.slice(0,4) === key.slice(0,4)), key)
  links.set(key, targets)
  const schemas = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]))
  for (const type of ['Organization', 'WebSite']) {
    assert.equal(schemas[0]['@graph'].find(item => item['@type'] === type)?.name, 'Univadoc', key)
  }
  const org = schemas[0]['@graph'].find(item => item['@type'] === 'Organization')
  assert.equal(org.legalName, '寰宇新辰生物科技有限公司', key)
  assert.equal(org.telephone, '+19157049725', key)
  assert.equal(org.email, 'univadoc@outlook.com', key)
  assert.equal(org.email, body.match(/href="mailto:([^"]+)"/)?.[1], key)
  const page = schemas[0]['@graph'].find(item => item.url === canonical && item['@type'].endsWith('Page'))
  assert(page, key)
  const head = html.split('</head>')[0]
  const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
  for (const [field, value] of [['title', page.name], ['description', page.description]]) {
    const tags = [...head.matchAll(field === 'title' ? /<title>(.*?)<\/title>/g : /<meta name="description" content="([^"]*)"/g)]
    assert(value?.trim(), key)
    assert.deepEqual(tags.map(tag => tag[1]), [escape(value)], key + ' ' + field)
    for (const prefix of ['og', 'twitter']) assert(head.includes(`="${prefix}:${field}" content="${escape(value)}"`), key)
  }
  if (route.startsWith('/dental/doctors/')) assert.equal(page.mainEntity['@type'], 'Person')
  if (/^\/(guides\/|steps\/toolkit-detail)/.test(route)) assert.equal(page.mainEntity['@type'], 'Article')
  if (['/trust','/dental/implants','/insurance'].includes(route)) {
    const faq = schemas.find(item => item['@type'] === 'FAQPage')
    assert(faq?.mainEntity.length, key)
    for (const q of faq.mainEntity) assert(q.name && q.acceptedAnswer.text)
  }
}
const seen = new Set([...links.keys()].filter(key => key.slice(3) === '/'))
for (const key of seen) for (const target of links.get(key)) seen.add(target)
assert.equal(seen.size, urls.size, 'Every canonical page must be reachable from its localized homepage')
console.log('Verified SEO HTML, links, sitemap, schemas, hashes and private fallback:', urls.size)
