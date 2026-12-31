// Run with node --test scripts/report-pdf-export.test.mjs. No API, external
// resources, real patient data or model credentials are needed.
import assert from 'node:assert/strict'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { chromium, webkit } from 'playwright-core'
import { existsSync } from 'node:fs'
import { PDFDocument } from 'pdf-lib'

const rows = Array.from({ length: 36 }, (_, i) =>
  '<p>第 ' + (i + 1) + ' 行 · ' + 'The visit estimate covers existing records. '.repeat(3) + '</p>',
).join('')
const html = '<!doctype html><html lang="zh"><head><link rel="stylesheet" href="/layout.css">' +
  '</head><body><main><article><nav>Download</nav><header>自费就诊</header><section>' + rows +
  '</section><div class="bars"><b>USD 95 – 150</b><i></i></div><section>' + rows +
  '</section><div class="timeline"><em></em>Bring the original scans</div>' +
  '<small>北京协和医院国际门诊 · 乳腺外科</small>' +
  '<strong>1<small> / 3</small></strong><table><tr><td>USD</td><td>' +
  'Sesuai jika anda hanya mahu pengesahan tahap katarak dan cadangan rawatan, tanpa mengikat keputusan untuk beroperasi.' +
  '</td></tr><tr><td>人民币</td><td>乳腺专科初诊与资料复核。按一次门诊计算，检查费用另计。</td></tr></table>' +
  '<section id="faq"><div class="question"><button>What is included?</button>' +
  '<p hidden-answer style="display:none">Review of existing records</p></div></section>' +
  '<section id="family">家属提醒</section><p class="disclosure">End of report</p></article></main></body></html>'
const css = [
  'article{width:610px;font:14px/24px sans-serif;overflow-wrap:anywhere}',
  'p{margin:6px} nav{height:48px} section{padding:12px}',
  'article>small{display:block;width:85px;font:12px/12px sans-serif}',
  'table{width:310px;border-collapse:collapse} td{padding:14px 16px;font:13px/20px sans-serif}',
  '.bars,.timeline{position:relative;height:120px;padding-left:55px}',
  '.bars i,.timeline em{position:absolute;top:22px;left:10px;width:30px;height:56px;background:#df2056}',
  '@media(prefers-reduced-motion: reduce){*{transition-duration:.01ms!important}}',
].join('\n')

for (const engine of [chromium, webkit]) {
  test('PDF paints positioned content once and preserves the full settled layout in ' + engine.name(),
    { timeout: 120000, skip: engine === webkit && !existsSync(webkit.executablePath()) }, async t => {
      const result = await build({
        configFile: false, logLevel: 'error',
        build: { write: false, lib: { entry: fileURLToPath(new URL('../src/reportPdf/report.ts', import.meta.url)),
          name: 'ReportExport', formats: ['iife'] }, rollupOptions: { output: { inlineDynamicImports: true } } },
      })
      const chunk = (Array.isArray(result) ? result[0] : result).output.find(x => x.type === 'chunk')
      assert.ok(chunk)
      const browser = await engine.launch(engine === chromium ? { channel: 'chrome' } : {})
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
            const drawn = draw.apply(this, args)
            const img = args[0]
            if (img.src?.startsWith('data:image/svg+xml') && this.canvas.width === 1220) {
              const svg = new DOMParser().parseFromString(decodeURIComponent(img.src.slice(img.src.indexOf(',') + 1)), 'image/svg+xml')
              const a = document.querySelector('iframe').contentDocument.querySelector('article')
              const bounds = a.getBoundingClientRect()
              const [, top, , height] = svg.documentElement.getAttribute('viewBox').split(' ').map(Number)
              const y = top - parseFloat(svg.querySelector('foreignObject').getAttribute('y'))
              const { width: w, height: h } = this.canvas
              const pixels = this.getImageData(0, 0, w, h).data
              let painted = 0
              for (let j = 0; j < pixels.length; j += 4)
                if (pixels[j] === 223 && pixels[j + 1] === 32 && pixels[j + 2] === 86) painted++
              const markers = []
              for (const marker of a.querySelectorAll('.bars i, .timeline em')) {
                const rect = marker.getBoundingClientRect()
                const left = Math.round((rect.left - bounds.left) * 2)
                const row = Math.round((rect.top - bounds.top - y) * 2)
                if (row < 0 || row >= h) continue
                markers.push(marker.localName)
                for (const [x, line] of [[left + 2, row + 2], [left + 57, row + 109]]) {
                  const j = (line * w + x) * 4
                  if (pixels[j] !== 223 || pixels[j + 1] !== 32 || pixels[j + 2] !== 86)
                    throw new Error('Missing or displaced ' + marker.localName)
                }
              }
              const column = svg.querySelector('.bars b')
              const paragraph = svg.querySelector('section p')
              const cells = Array.from(svg.querySelectorAll('td:last-child'))
              const wrapped = Array.from(a.querySelectorAll('td:last-child')).every((td, index) => {
                const line = a.ownerDocument.createRange()
                line.selectNodeContents(td.firstChild)
                const rows = new Set(Array.from(line.getClientRects(), r => Math.round(r.top)))
                const text = cells[index].textContent
                const compact = s => s.replace(/\s+/g, '')
                return rows.size > 1 && compact(text) === compact(td.textContent) &&
                  text.split('\n').length === rows.size
              })
              pages.push({
                labelsFit: wrapped && column.style.whiteSpace === 'nowrap' && paragraph.style.whiteSpace !== 'nowrap' &&
                  svg.querySelector('article>small').style.whiteSpace !== 'nowrap' &&
                  svg.querySelector('strong').style.whiteSpace === 'nowrap' &&
                  svg.querySelector('table').style.tableLayout === 'fixed',
                y, height, markers, painted, end: Math.ceil(bounds.height),
                first: Math.floor(a.querySelector('header').getBoundingClientRect().top - bounds.top),
                animations: a.getAnimations({ subtree: true }).length,
                expanded: a.querySelector('[hidden-answer]').offsetHeight > 0,
                complete: svg.documentElement.textContent.includes('End of report') &&
                  svg.documentElement.textContent.includes('Review of existing records'),
              })
            }
            return drawn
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
        assert.deepEqual(output.pages.flatMap(p => p.markers), ['i', 'em'])
        let next = output.pages[0].first
        for (const p of output.pages) {
          assert.ok(p.complete && p.expanded && p.labelsFit && !p.animations)
          assert.equal(p.y, next)
          assert.equal(p.painted, p.markers.length * 60 * 112)
          next += p.height
        }
        assert.equal(next, output.pages.at(-1).end)
        await page.close()
      }
    })
}
