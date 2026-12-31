const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const base = process.env.BASE || 'http://127.0.0.1:5497'
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/)
;(async () => {
  const pages = Object.keys((await (await fetch(base + '/seo-entry-map.json')).json()).pages)
  const routes = [
    ...new Set(pages.map((x) => x.split('?')[0])),
    '/dental-implant?lang=zh',
    '/?lang=ms',
    '/?lang=id',
    '/?lang=pt',
    '/professional-report',
  ]
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    await Promise.all(
      [390, 1440].map(async (width) => {
        const p = await b.newPage({ viewport: { width, height: 880 }, serviceWorkers: 'block' })
        const errors = []
        p.on('pageerror', (e) => errors.push(e.message))
        await p.context().route('**/*', (r) =>
          r
            .request()
            .url()
            .startsWith(base + '/')
            ? r.continue()
            : r.abort(),
        )
        for (const path of routes) {
          await p.goto(base + path, { waitUntil: 'domcontentloaded' })
          await p.waitForSelector('html[data-huanyu-app-ready=true]', { state: 'attached' })
          const pathname = new URL(path, base).pathname
          const landing = /^\/(?:[a-z]{2}\/)?dental-implant\/?$/i.test(pathname)
          const links = p.locator('a[href^="/go/wa"]')
          const n = await links.count()
          assert(n > 0, path)
          if (landing) {
            const entries = await links.evaluateAll(a => a.map(x => new URL(x.href).searchParams.get('entry')))
            const expected = ['booking', 'hero', 'final', 'phone', 'social', 'sticky'].map(id => 'implant-landing-' + id)
            assert.deepEqual(entries.sort(), [...expected, 'footer-shared'].sort(), path)
          }
          await p.evaluate(() => window.dispatchEvent(new CustomEvent('open-consultation')))
          await p.waitForSelector('.consult-direct-link')
          assert.equal(await p.locator('a[href*="wa.me/"],a[href*="whatsapp.com/"]').count(), 0)
          assert.equal(await links.count(), n + 5)
          const urls = await links.evaluateAll((a) => a.map((x) => x.href))
          for (const url of urls) {
            const q = new URL(url).searchParams
            assert(q.get('entry') && q.get('page') && !q.has('text'))
            assert.equal(q.get('src'), landing ? 'landing' : 'site', path)
          }
          assert.equal(new Set(urls.slice(-5)).size, 5)
          if (landing) {
            assert.equal(new Set(urls).size, urls.length, path)
            await p.evaluate(() => document.addEventListener('click', (e) => e.preventDefault()))
            for (const link of await links.all()) await link.press('Enter')
            const calls = await p.evaluate(() =>
              window.fbq.queue.map((x) => Array.from(x)).filter((x) => x[0] === 'track'),
            )
            assert.deepEqual(
              calls,
              ['PageView', 'ViewContent', ...Array(urls.length).fill('Contact')].map((x) => ['track', x]),
            )
          }
          console.log(width, path, n + 5)
        }
        assert.deepEqual(errors, [])
      }),
    )
  } finally {
    await b.close()
  }
})()
