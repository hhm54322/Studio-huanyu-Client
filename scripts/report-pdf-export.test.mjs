// Run with node --test scripts/report-pdf-export.test.mjs. No API, external
// resources, real patient data or model credentials are needed.
import assert from 'node:assert/strict'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { chromium, webkit } from 'playwright-core'
import { existsSync } from 'node:fs'
import { PDFDocument, PDFName } from 'pdf-lib'

const rows = Array.from({ length: 36 }, (_, i) =>
  '<p>第 ' + (i + 1) + ' 行 · ' + 'The visit estimate covers existing records. '.repeat(3) + '</p>',
).join('')
const html = '<!doctype html><html lang="zh"><head><link rel="stylesheet" href="/layout.css">' +
  '</head><body><main><article><nav>Download</nav><header>自费就诊' +
  '<a data-contact-entry="report-result-top" href="/go/wa?lang=ms&token=secret&country=XX">Ask about my visit</a>' +
  '<div class="intro"><div><b>Before your visit: </b>Bring the original images and reports. ' +
  '<a href="#materials">What to prepare</a></div></div></header>' +
  '<div class="note"><b>关于价格的提醒</b><p>Ask what the estimate covers.</p></div><section>' + rows +
  '</section><div class="bars"><b>USD 95 – 150</b><i></i></div><section>' + rows +
  '</section><div class="timeline"><em></em>Bring the original scans</div>' +
  '<small>北京协和医院国际门诊 · 乳腺外科</small>' +
  '<strong>1<small> / 3</small></strong><table><tr><td>USD</td><td>' +
  'Sesuai jika anda hanya mahu pengesahan tahap katarak dan cadangan rawatan, tanpa mengikat keputusan untuk beroperasi.' +
  '</td></tr><tr><td>人民币</td><td>乳腺专科初诊与资料复核。按一次门诊计算，检查费用另计。</td></tr></table>' +
  '<section id="hospitals"><div class="hospital"><div class="grid">' +
  '<div class="metric"><small>Fees to ask about</small><b>If I qualify for CAR-T, how much would the cell product, infusion and hospital stays each cost?</b></div>' +
  '<div class="metric hidden" style="display:none"><small>Fees</small><b>Hidden</b></div>' +
  '<div class="metric"><small>就诊安排</small><b>询问初诊后能拿到哪些资料、是否可以远程复诊，以及多长时间能收到书面意见。</b></div>' +
  '</div></div></section>' +
  '<section id="materials">What to bring' +
  '<a data-contact-entry="report-result-body" href="/go/wa?submissionNo=secret&text=private">Contact us</a>' +
  '<a href="/my-services?token=secret">My services</a><a href="https://other.invalid/">External</a>' +
  '<a data-contact-entry="report-result-top" hidden href="/go/wa">Hidden</a></section>' +
  '<section id="faq"><div class="question"><button>What is included?</button>' +
  '<p hidden-answer style="display:none">Review of existing records</p></div></section>' +
  '<section id="family">家属提醒</section><p class="disclosure">End of report</p></article></main></body></html>'
const css = [
  'article{width:610px;font:14px/24px sans-serif;overflow-wrap:anywhere}',
  // Position the note between its title and its first line at the natural
  // page limit. A line-only paginator will leave the title on page one.
  'header{height:820px}.note{padding:4px 0}.note p{margin-top:16px}',
  'p{margin:6px} nav{height:48px} section{padding:12px}',
  '.intro>div{font:14px/24px "PingFang SC",sans-serif;text-rendering:optimizeLegibility}',
  '.intro b{font-weight:600}.intro a{display:flex;color:#2563eb;width:fit-content;margin-top:8px}',
  'article>small{display:block;width:85px;font:12px/12px sans-serif}',
  'table{width:310px;border-collapse:collapse} td{padding:14px 16px;font:13px/20px sans-serif}',
  '.hospital .grid{display:grid;grid-template-columns:239px 239px;gap:16px}',
  '.hospital .metric{box-sizing:border-box;padding:16px;border:1px solid #e0e4ea;font-family:"PingFang SC",sans-serif}',
  '.hospital .metric b{display:block;font-size:16px;line-height:24px}',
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
        const lang = width === 390 ? 'en' : 'zh'
        await page.locator('main').evaluate((el, locale) => { el.lang = locale }, lang)
        // Set the English line to fit the print frame with a fractional
        // amount to spare. Exercise Chinese wrapping in the other frame.
        await page.locator('.intro > div').evaluate((el, locale) => {
          const text = el.querySelector('b').nextSibling
          if (locale === 'zh') {
            text.data = '已有的影像和报告可以先交给专科医生看，了解哪些检查还需要补充。'
            el.style.width = '238px'
          } else {
            const range = document.createRange()
            range.setStart(el.firstChild, 0)
            range.setEnd(text, text.length)
            el.style.width = (range.getBoundingClientRect().width + 0.1) + 'px'
          }
        }, lang)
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
              const note = a.querySelector('.note').getBoundingClientRect()
              const boundary = bounds.top + y + height
              if (note.top < boundary && note.bottom > boundary)
                throw new Error('A short heading and its explanation are on different pages')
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
              const blocks = 'td:last-child, .hospital .metric:not(.hidden) > b'
              const cells = Array.from(svg.querySelectorAll(blocks))
              const wrapped = cells.length === 4 && Array.from(a.querySelectorAll(blocks)).every((td, index) => {
                const line = a.ownerDocument.createRange()
                line.selectNodeContents(td.firstChild)
                const rows = new Set(Array.from(line.getClientRects(), r => Math.round(r.top)))
                const text = cells[index].textContent
                const compact = s => s.replace(/\s+/g, '')
                return rows.size > 1 && compact(text) === compact(td.textContent) &&
                  text.split('\n').length === rows.size
              })
              const tip = a.querySelector('.intro > div')
              const link = tip.querySelector('a').getBoundingClientRect()
              const offset = link.top - bounds.top - y
              if (offset >= 0 && offset < height) {
                let blue = 0
                for (let py = Math.ceil(offset * 2); py < (offset + link.height) * 2; py++) {
                  for (let px = Math.ceil((link.left - bounds.left) * 2); px < (link.right - bounds.left) * 2; px++) {
                    const i = (py * w + px) * 4
                    if (pixels[i + 2] - pixels[i] > 100 && pixels[i + 2] > 170) blue++
                  }
                }
                if (blue < 50) throw new Error('Printed link no longer covers its clickable area')
                const line = a.ownerDocument.createRange()
                line.selectNodeContents(tip.querySelector('b').nextSibling)
                const rows = new Set(Array.from(line.getClientRects(), r => Math.round(r.top)))
                const copy = svg.querySelector('.intro > div')
                const runs = copy.querySelector('b').nextSibling.textContent.split('\n')
                if (copy.style.whiteSpace !== 'pre' || runs.length !== rows.size)
                  throw new Error('Text before a link changed its line breaks')
              }
              for (const box of a.querySelectorAll('.hospital .metric')) {
                const rect = box.getBoundingClientRect()
                const bottom = rect.bottom - bounds.top - y
                if (!rect.height || bottom <= 0 || bottom > height) continue
                for (let py = Math.floor(2 * (bottom - 7)); py < Math.floor(2 * bottom); py++) {
                  for (let px = Math.ceil(2 * (rect.left - bounds.left + 4)); px < 2 * (rect.right - bounds.left - 4); px++) {
                    const index = (py * w + px) * 4
                    if (pixels[index] < 160 && pixels[index + 1] < 160 && pixels[index + 2] < 160)
                      throw new Error('Hospital text crosses the bottom padding of its card')
                  }
                }
              }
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
        const links = pdf.getPages().flatMap((p, number) =>
          (p.node.Annots()?.asArray() ?? []).map(ref => ({ number, link: pdf.context.lookup(ref) })))
        const field = (dict, key) => dict.lookup(PDFName.of(key))
        assert.equal(links.length, 3)
        const entries = []
        for (const { number, link } of links) {
          assert.equal(field(link, 'Subtype').toString(), '/Link')
          const [x0, y0, x1, y1] = field(link, 'Rect').asArray().map(n => n.asNumber())
          assert.ok(x0 >= 16 && y0 >= 16 && x1 <= 579.29 && y1 <= 825.9 && x1 > x0 && y1 > y0)
          const action = field(link, 'A')
          if (!action) {
            assert.equal(number, 0)
            const dest = field(link, 'Dest')
            assert.equal(dest.get(0).toString(), pdf.getPage(links.at(-1).number).ref.toString())
            assert.equal(dest.get(1).toString(), '/XYZ')
            continue
          }
          assert.equal(field(action, 'S').toString(), '/URI')
          const url = new URL(field(action, 'URI').decodeText())
          const entry = url.searchParams.get('entry')
          assert.equal(url.origin + url.pathname, 'https://www.univadoc.com/go/wa')
          assert.deepEqual(Object.fromEntries(url.searchParams), {
            src: 'site', page: 'patient-report', entry, lang, intent: 'report', contact_path: '/report',
          })
          assert.equal(number === 0, entry === 'report-result-top')
          entries.push(entry)
        }
        assert.deepEqual(entries, ['report-result-top', 'report-result-body'])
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
