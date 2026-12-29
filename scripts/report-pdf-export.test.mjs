// Run with node --test scripts/report-pdf-export.test.mjs. No API, external
// resources, real patient data or model credentials are needed.
import assert from 'node:assert/strict'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { chromium } from 'playwright-core'
import { PDFDocument } from 'pdf-lib'

const rows = Array.from({ length: 36 }, (_, i) =>
  '<p>第 ' + (i + 1) + ' 行 · ' + 'The visit estimate covers existing records. '.repeat(3) + '</p>',
).join('')
const html = '<!doctype html><html lang="zh"><head><link rel="stylesheet" href="/layout.css">' +
  '</head><body><main><article><nav>Download</nav><header>自费就诊</header><section>' + rows +
  '</section><section id="faq"><div class="question"><button>What is included?</button>' +
  '<p hidden-answer style="display:none">Review of existing records</p></div></section>' +
  '<section id="family">家属提醒</section><p class="disclosure">End of report</p></article></main></body></html>'
const css = [
  'article{width:610px;font:14px/24px sans-serif;overflow-wrap:anywhere}',
  'p{margin:6px} nav{height:48px} section{padding:12px}',
  '@media(prefers-reduced-motion: reduce){*{transition-duration:.01ms!important}}',
].join('\n')

test('PDF covers the entire settled layout when styles arrive late, including answers and disclosure',
  { timeout: 120000 }, async t => {
    const result = await build({
      configFile: false, logLevel: 'error',
      build: { write: false, lib: { entry: fileURLToPath(new URL('../src/reportPdf/report.ts', import.meta.url)),
        name: 'ReportExport', formats: ['iife'] }, rollupOptions: { output: { inlineDynamicImports: true } } },
    })
    const chunk = (Array.isArray(result) ? result[0] : result).output.find(x => x.type === 'chunk')
    assert.ok(chunk)
    const browser = await chromium.launch({ channel: 'chrome', headless: true })
    t.after(async () => browser.close())
    for (const [width, reducedMotion] of [[390, 'reduce'], [1440, 'no-preference']]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion })
      let sheets = 0
      await page.route('**/*', async route => {
        const url = route.request().url()
        if (url === 'https://report.test/') return route.fulfill({ contentType: 'text/html', body: html })
        if (url !== 'https://report.test/layout.css') return route.abort()
        if (++sheets > 1) await new Promise(r => setTimeout(r, 80))
        return route.fulfill({ contentType: 'text/css', body: css })
      })
      await page.goto('https://report.test/')
      await page.addScriptTag({ content: chunk.code })
      const output = await page.evaluate(async () => {
        const pages = []
        const draw = CanvasRenderingContext2D.prototype.drawImage
        CanvasRenderingContext2D.prototype.drawImage = function (...args) {
          const img = args[0]
          if (img.src?.startsWith('data:image/svg+xml') && this.canvas.width === 1220) {
            const svg = new DOMParser().parseFromString(decodeURIComponent(img.src.slice(img.src.indexOf(',') + 1)), 'image/svg+xml')
            const a = document.querySelector('iframe').contentDocument.querySelector('article')
            const bounds = a.getBoundingClientRect()
            const [, y, , height] = svg.documentElement.getAttribute('viewBox').split(' ').map(Number)
            pages.push({
              y, height, end: Math.ceil(bounds.height),
              first: Math.floor(a.querySelector('header').getBoundingClientRect().top - bounds.top),
              animations: a.getAnimations({ subtree: true }).length,
              expanded: a.querySelector('[hidden-answer]').offsetHeight > 0,
              complete: svg.documentElement.textContent.includes('End of report') &&
                svg.documentElement.textContent.includes('Review of existing records'),
            })
          }
          return draw.apply(this, args)
        }
        const blob = await ReportExport.reportPdf(document.querySelector('article'))
        const url = await new Promise(resolve => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.readAsDataURL(blob)
        })
        return { pages, url, intact: !document.querySelector('iframe') &&
          document.querySelector('[hidden-answer]').offsetHeight === 0 }
      })
      assert.ok(sheets > 1)
      const pdf = await PDFDocument.load(output.url)
      assert.equal(pdf.getPageCount(), output.pages.length)
      assert.ok(output.pages.length > 2 && output.intact)
      let next = output.pages[0].first
      for (const p of output.pages) {
        assert.ok(p.complete && p.expanded && !p.animations)
        assert.equal(p.y, next)
        next += p.height
      }
      assert.equal(next, output.pages.at(-1).end)
      await page.close()
    }
  })
