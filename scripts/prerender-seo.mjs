// Run after Vite has written the real localized bundles. No server, cookies,
// analytics, APIs or patient data are involved in generating public HTML.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { chromium } from 'playwright-core'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import assert from 'node:assert/strict'

const root = resolve(process.argv[2])
const read = name => readFileSync(root + name, 'utf8')
const map = JSON.parse(read('/seo-entry-map.json'))
const origin = 'https://snapshot.invalid'
const entries = new Map()
for (const [key, file] of Object.entries(map.pages)) {
  const html = read(file)
  const canonical = new URL(html.match(/rel="canonical" href="([^"]+)"/)[1])
  if (canonical.pathname + canonical.search === key) {
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])
    const organization = schema['@graph'].find(item => item['@type'] === 'Organization')
    entries.set(key, { file, organization, title: html.match(/<title>(.*?)<\/title>/)[1].split(' | ')[0] })
  }
}
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const replacements = new Map()

// Only serialize text and local images. Never clone controls, inline events,
// session-dependent links or the application's live DOM into the public shell.
function extract() {
  const main = document.querySelector('main')
  const heading = main.querySelector('h1').textContent.trim()
  const clean = s => s.replace(/\s+/g, ' ').trim()
  const levels = new Map()
  for (const node of main.querySelectorAll('h2,h3,.home-source-node--text,strong')) {
    const size = parseFloat(getComputedStyle(node).fontSize)
    const text = clean(node.innerText)
    if (text && text.length < 160 && /\p{L}/u.test(text)) {
      if (node.matches('h2') || (!node.matches('h3') && size >= 24)) levels.set(text, 2)
      else if (node.matches('h3,strong') || size >= 20) levels.set(text, 3)
    }
  }
  const images = new Map()
  for (const img of main.querySelectorAll('img[alt]')) {
    const url = new URL(img.src, location.href)
    if (url.origin === location.origin && /^\/(images|static-assets)\//.test(url.pathname)
      && img.alt.trim() && !/^Univadoc/i.test(img.alt) && !img.closest('header,footer,nav') && (img.width >= 100 || img.id === 'clinicImg')) {
      images.set(url.pathname, [img.alt])
    }
  }
  const clinic = main.querySelector('#clinicImg')?.getAttribute('src')
  const faq = document.getElementById('patient-faq-schema')?.textContent
  const nav = [...main.querySelectorAll('a[href]')].map(a => new URL(a.href))
    .filter(u => u.origin === location.origin).map(u => u.pathname)
  main.querySelectorAll('h1,header,footer,nav,aside,script,style,form,input,select,textarea,[role=dialog],[data-source-footer-placeholder],.implant-faq,[aria-controls*="-answer-"],[id^="trust-answer-"],[id^="insurance-faq-answer-"]').forEach(el => el.remove())
  // Exclude sidebar links and standalone action captions. Keep headings
  // that use buttons to open details, e.g. the news article titles.
  main.querySelectorAll('button,a').forEach(el => {
    if (!el.closest('h2,h3') && !el.querySelector('h2,h3') && el.innerText.length < 100) el.remove()
  })
  const lines = main.innerText.split(/\n+/).map(clean).filter(s => /\p{L}|\d/u.test(s))
  return { clinic, heading: clean(heading), lines: lines.map(s => [s, levels.get(s)]), images: [...images], faq, nav }
}

function render(key, data) {
  const { heading, lines, images, faq, nav } = data
  const lang = key.split('/')[1], path = key.slice(3)
  // Contact links are serialized separately. Verify both paragraphs and the subheading.
  const complete = path === '/contact'
    ? lines.length >= 3 && lines.some(([,level]) => level === 2) && nav.includes('/go/wa')
    : lines.join('').length > 120
  assert(heading && complete, 'Incomplete page ' + key)
  let body = '<main><article><h1>' + escape(heading) + '</h1>'
  let section = false
  for (const [line, level] of lines) {
    if (level === 2 || (level && !section)) {
      if (section) body += '</section>'
      body += '<section><h2>' + escape(line) + '</h2>'
      section = true
    } else {
      const tag = level ? 'h3' : 'p'
      body += `<${tag}>${escape(line)}</${tag}>`
    }
  }
  if (section) body += '</section>'
  if (faq) for (const question of JSON.parse(faq).mainEntity) {
    body += `<section><h2>${escape(question.name)}</h2><p>${escape(question.acceptedAnswer.text)}</p></section>`
  }
  for (const [src, [alt, width, height]] of images) {
    body += `<img loading="lazy" decoding="async" width="${width}" height="${height}" src="${escape(src)}" alt="${escape(alt)}">`
  }
  body += '</article><nav><ul>'
  const paths = [...entries.keys()].filter(k => k.startsWith('/'+lang+'/')).map(k => k.slice(3))
  const related = paths.filter(p => {
    if (p === path) return false
    if (p === '/' || nav.includes('/' + lang + p)) return true
    if (path === '/') return !p.slice(1).includes('/')
    if (path === '/steps' || path === '/trust' || path.startsWith('/guides/')) return p.startsWith('/guides/') || p.startsWith('/steps')
    if (path.startsWith('/dental') || path === '/doctors') return p.startsWith('/dental')
    return ['/doctors','/hospitals','/steps','/trust'].includes(p)
  })
  for (const route of related) {
    const href = '/' + lang + route
    body += `<li><a href="${escape(href)}">${entries.get(href).title}</a></li>`
  }
  // Only public, fixed contact details. Never serialize acquisition/session data.
  const organization = entries.get(key).organization
  const query = new URLSearchParams({ src: path === '/dental-implant' ? 'landing' : 'site',
    page: path === '/' ? 'patient-home' : 'patient-' + path.slice(1).replaceAll('/', '-'),
    entry: 'static-footer', lang, contact_path: path, channel: 'unknown' })
  return body + '</ul></nav><footer><a href="mailto:' + escape(organization.email) + '">' + escape(organization.email) +
    '</a> · <a href="tel:' + escape(organization.telephone) + '">' + escape(organization.telephone) +
    '</a> · <a href="/go/wa?' + escape(query.toString()) + `" title="WhatsApp (wa.me)" rel="noopener noreferrer" target="_blank">WhatsApp</a><span>© ${escape(organization.legalName)} / Univadoc</span></footer></main>`
}

const imageSizes = new Map()
async function build(page, key, file) {
  await page.goto(origin + key, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('html[data-huanyu-app-ready=true] main h1', { state: 'attached', timeout: 20000 })
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))))
  const data = await page.evaluate(extract)
  // Image requests are blocked in the prerender browser. Use the source
  // dimensions, including EXIF orientation, to reserve the correct aspect ratio.
  for (const [src, values] of data.images) {
    const path = resolve(root, '.' + decodeURIComponent(src))
    assert(path.startsWith(root + sep))
    if (!imageSizes.has(src)) imageSizes.set(src, sharp(path).metadata())
    const metadata = await imageSizes.get(src)
    const { width, height } = metadata.autoOrient || metadata
    assert(width && height, src)
    values.push(width, height)
  }
  const body = render(key, data)
  let head = '<noscript><style>#huanyu-boot{display:none}#app main{max-width:72ch;margin:auto;padding:1rem;font:1rem/1.6 system-ui}#app img{max-width:100%;height:auto}</style></noscript>'
  if (data.faq) head += `<script type="application/ld+json" id="patient-faq-schema">${data.faq}</script>`
  if (key.slice(3) === '/dental-implant') {
    assert(data.images.some(([src]) => src === data.clinic), 'Missing clinic image')
    head += `<link rel="preload" as="image" fetchpriority="high" href="${escape(data.clinic)}">`
  }
  const html = read(file).replace('</head>', () => head + '</head>')
    .replace('<div id="app"></div>', () => '<div id="app">' + body + '</div>')
  assert(html.includes(body), key)
  const name = '/patient-shell/' + createHash('sha256').update(html).digest('hex').slice(0,24) + '.html'
  writeFileSync(root + name, html)
  replacements.set(file, name)
}

const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' })
try {
  const queue = [...entries]
  await Promise.all(Array.from({ length: 4 }, async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 940 }, serviceWorkers: 'block' })
    await page.route('**/*', route => {
      const req = route.request()
      const url = new URL(req.url())
      if (url.origin !== origin || ['image','media','font'].includes(req.resourceType())) return route.abort()
      const path = resolve(root, '.' + (map.pages[url.pathname + url.search] || decodeURIComponent(url.pathname)))
      return path.startsWith(root + sep) && existsSync(path) ? route.fulfill({ path }) : route.abort()
    })
    while (queue.length) {
      const [key, { file }] = queue.shift()
      try { await build(page, key, file) }
      catch (error) { throw new Error(key + ': ' + error.message, { cause: error }) }
    }
  }))
} finally { await browser.close() }

for (const name of ['/seo-entry-map.json','/seo-nginx-map.conf','/patient-cache-sw.js']) {
  const output = read(name).replace(/\/patient-shell\/[a-f0-9]{24}\.html/g, file => replacements.get(file) || file)
  writeFileSync(root + name, output)
}
for (const [old, current] of replacements) if (old !== current) unlinkSync(root + old)
console.log('Pre-rendered localized public pages:', replacements.size)
execFileSync(process.execPath, [fileURLToPath(new URL('./verify-seo.mjs', import.meta.url)), root], { stdio: 'inherit' })
