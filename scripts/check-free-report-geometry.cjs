// Run with a local production preview, a fresh source extraction and a synthetic report.
// node scripts/check-free-report-geometry.cjs PORT nodes.json report.json
// Intrinsic content heights are inputs. This tests layout, not pixel equality.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
async function check() {
  const [port, design, input] = process.argv.slice(2)
  assert(/^\d{1,5}$/.test(port))
  const source = JSON.parse(fs.readFileSync(design, 'utf8'))
    .children.find((n) => n.id === '5522:2934')
    .children.filter((n) => n.visible && n.width === 1120)
  assert.equal(source.length, 28)
  const report = JSON.parse(fs.readFileSync(input, 'utf8'))
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    })
    await p.route('**/*', (r) =>
      r.request().url().includes('/report-submissions/')
        ? r.fulfill({
            json: { status: 'generated', report, basicInfo: { fullName: 'Demo' }, submissionNo: 'demo' },
          })
        : new URL(r.request().url()).hostname === '127.0.0.1'
          ? r.continue()
          : r.abort(),
    )
    await p.goto('http://127.0.0.1:' + port + '/report?submissionNo=demo&lang=zh')
    await p.waitForSelector('.aning header')
    await p.evaluate(() => document.fonts.ready)
    const stats = await p.evaluate((source) => {
      const ref = document.createElement('div')
      ref.style = 'position:fixed;left:-4000px;top:0;width:1120px;display:flex;flex-direction:column;gap:24px'
      document.body.append(ref)
      let bottom = 65,
        items = []
      for (const s of source) {
        const target = document.querySelector('.aning [data-figma-node="' + s.id + '"]'),
          r = target.getBoundingClientRect(),
          c = getComputedStyle(target),
          panel = target.classList.contains('panel')
        const slot = document.createElement('div')
        slot.style.cssText = s.layoutCss
        ref.append(slot)
        if (panel) {
          slot.style.height = 'auto'
          for (const child of target.children) {
            const cc = getComputedStyle(child)
            if (cc.display === 'none' || ['absolute', 'fixed'].includes(cc.position)) continue
            const block = document.createElement('div')
            block.style.height = child.getBoundingClientRect().height + 'px'
            block.style.marginTop = cc.marginTop
            block.style.marginBottom = cc.marginBottom
            slot.append(block)
          }
        }
        let pairs = []
        function check(key, actual, expected) {
          pairs.push([
            key,
            actual,
            expected,
            typeof actual === 'number'
              ? (100 * Math.abs(actual - expected)) / Math.max(1, expected)
              : actual === expected
                ? 0
                : 100,
          ])
        }
        check('x', r.x, s.x)
        check('width', r.width, s.width)
        check('gap', r.y - bottom, 24)
        bottom = r.bottom
        check('height', r.height, slot.getBoundingClientRect().height)
        const cs = getComputedStyle(slot)
        if (panel)
          for (let prop of [
            'paddingTop',
            'paddingRight',
            'paddingBottom',
            'paddingLeft',
            'borderTopLeftRadius',
            'borderTopWidth',
            'borderTopColor',
            'rowGap',
          ])
            if (prop !== 'borderTopColor' || cs.borderTopWidth !== '0px' || c.borderTopWidth !== '0px')
              check(prop, c[prop], cs[prop])
        if (target.tagName === 'H2') {
          check('gap-x', c.columnGap, cs.columnGap)
          const badge = target.querySelector('em')
          for (let [i, node] of [badge, target, target.querySelector('small')].entries()) {
            if (!node) continue
            let test = document.createElement('div')
            test.style.cssText = s.children[i].layoutCss
            ref.append(test)
            for (let prop of i === 0
              ? ['width', 'height', 'borderRadius', 'backgroundColor']
              : ['fontSize', 'lineHeight', 'fontWeight', 'color'])
              check(i + prop, getComputedStyle(node)[prop], getComputedStyle(test)[prop])
          }
        }
        items.push({ id: s.id, pairs, max: Math.max(...pairs.map((v) => v[3])) })
      }
      ref.remove()
      return items
    }, source)
    const inner = await p.evaluate((source) => {
      let map = {}
      function walk(n) {
        map[n.id.slice(5)] = n
        n.children.forEach(walk)
      }
      source.forEach(walk)
      const all = []
      for (let [id, sel] of Object.entries({
        2986: '.overview',
        3036: '.intro',
        3050: '.metrics',
        3085: '.plans',
        3105: '.ringArea',
        3107: '.ringArea svg',
        3114: '.parts',
        3543: '.comparison-chart',
        3880: '.criteria',
        3909: '.locked-entry',
        3555: '.comparison-values',
        4049: '.timeline-list',
        4080: '.materials-grid',
        4182: '#upgrade .panel > p',
        4185: '#upgrade .scroll',
        4232: '#upgrade .grid',
        4250: '#upgrade .note',
        4263: '.packages',
        4466: '#services .note',
        4479: '.question-list',
        4533: '.family',
      })) {
        const el = document.querySelector('.aning ' + sel),
          s = map[id],
          r = el.getBoundingClientRect(),
          c = getComputedStyle(el)
        const check = (key, a, b) => all.push([id, key, a, b, (Math.abs(a - b) / Math.max(1, b)) * 100])
        check('width', r.width, s.width)
        if (id === '3105') check('columnWidth', parseFloat(c.gridTemplateColumns), s.children[0].width)
        if (
          [
            '3107',
            '3880',
            '4049',
            '4080',
            '4182',
            '4185',
            '4232',
            '4250',
            '4263',
            '4466',
            '4479',
            '4533',
          ].includes(id)
        )
          check('height', r.height, s.height)
        if (id === '4185') {
          for (const [i, cell] of [...el.querySelectorAll('thead th')].entries()) {
            const dim = cell.getBoundingClientRect()
            check('column' + i, dim.width, s.children[0].children[i].width)
            check('headerHeight' + i, dim.height, s.children[0].children[i].height)
          }
        }
        if (['3105', '3880', '4080', '4263'].includes(id)) {
          check(
            'columnGap',
            parseFloat(c.columnGap),
            parseFloat(s.layoutCss.match(/column-gap:([0-9.]+)/)[1]),
          )
          for (let k = 0; k < Math.min(3, el.children.length); k++) {
            const a = el.children[k].getBoundingClientRect(),
              b = id === '3105' && k === 0 ? s.children[k].children[0] : s.children[k]
            check(k + 'x', a.x - r.x, b.x)
            check(k + 'width', a.width, b.width)
          }
        }
        if (id === '4049')
          for (let child of el.children)
            check('textInset', parseFloat(getComputedStyle(child).paddingLeft), s.children[0].children[1].x)
      }
      return all
    }, source)

    const max = Math.max(...stats.map((s) => s.max), ...inner.map((row) => row[4]))
    console.log(JSON.stringify({ max, stats, inner }, null, 2))
    assert(max < 1, 'Geometry outside 1% tolerance')
  } finally {
    await browser.close()
  }
}
check().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
