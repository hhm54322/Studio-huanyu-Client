// Read-only, localhost-only QA. Exercise real route variants and compare
// painted text/controls, including positions within equal-height cards.
const { chromium } = require('playwright-core')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const base = process.env.QA_BASE || 'http://127.0.0.1:5173'
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/)
const dir = path.resolve(process.env.QA_OUT || 'artifacts/patient-layout')
const langs = ['zh', 'en', 'id', 'ms']
const widths = (process.env.WIDTHS || '1440,390,320,430,768,1024,1642').split(',').map(Number)
const paths = require('./patient-layout-routes.cjs')
const focus = new RegExp(process.env.FOCUS || '.')
const jobs = paths.filter((p) => focus.test(p)).flatMap((route) => widths.map((width) => ({ route, width })))
fs.mkdirSync(dir, { recursive: true })
function measure() {
  const issues = [],
    headers = [],
    actions = [],
    suspect = []
  const box = (e) => e.getBoundingClientRect()
  const id = (e) => e.dataset.figmaNode || e.id || e.className || e.tagName
  const shown = (e) =>
    box(e).width > 1 &&
    box(e).height > 1 &&
    e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
    !e.closest('svg,[inert],[aria-hidden="true"],.sr-only')
  const y = (e) => Math.round(box(e).top + scrollY)
  const lineCount = (e) => {
    const r = document.createRange()
    r.selectNodeContents(e)
    return new Set([...r.getClientRects()].filter((x) => x.width > 1).map((x) => Math.round(x.top))).size
  }
  const main = document.querySelector('main') || document.body
  const overflow = document.documentElement.scrollWidth - innerWidth
  if (overflow > 1) issues.push(['viewport', overflow])
  for (const el of main.querySelectorAll('h1,h2,h3,h4,button,a,p,td,th,.home-source-node--text,[role="button"]')) {
    if (!shown(el)) continue
    const txt = el.innerText?.trim()
    if (!txt) continue
    const css = getComputedStyle(el),
      name = id(el)
    if (el.matches('h1,h2,h3,h4,[data-figma-name^="Heading"]'))
      headers.push([name, y(el), Math.round(box(el).height), txt.slice(0, 120), lineCount(el)])
    if (el.matches('a,button,[role="button"]'))
      actions.push([name, y(el), Math.round(box(el).height), txt.slice(0, 42)])
    if (
      css.webkitLineClamp === 'none' &&
      el.clientWidth > 5 &&
      ((el.scrollWidth - el.clientWidth > 3 && /hidden|clip/.test(css.overflowX)) ||
        (el.scrollHeight - el.clientHeight > 4 && /hidden|clip/.test(css.overflowY)))
    )
      suspect.push(['clip', name, txt.slice(0, 30)])
    if (document.documentElement.lang.startsWith('zh')) continue
    for (const n of el.childNodes) {
      if (n.nodeType !== 3) continue
      for (const hit of n.data.matchAll(/[\p{L}]{3,}|[$€¥]?\d[\d,.]*\d[%+]?/gu)) {
        const range = document.createRange()
        range.setStart(n, hit.index)
        range.setEnd(n, hit.index + hit[0].length)
        const rr = range.getClientRects()
        if (rr.length > 1 && rr[rr.length - 1].top - rr[0].top > 4) {
          suspect.push(['split', name, hit[0]])
          break
        }
      }
    }
  }
  for (const parent of main.querySelectorAll('*')) {
    if (parent.childElementCount < 2 || parent.childElementCount > 24 || !shown(parent) || parent.closest('svg'))
      continue
    const children = [...parent.children].filter(
      (el) =>
        el instanceof HTMLElement && shown(el) && box(el).width >= 90 && box(el).height >= 65 && el.innerText?.trim(),
    )
    if (children.length < 2) continue
    const cards = children.map((el) => {
      const r = box(el),
        last = [...el.querySelectorAll('[data-home-card-cta],a,button,[role="button"],[data-figma-name="Link"]')]
          .filter(shown)
          .at(-1)
      return { el, r, last }
    })
    for (const [i, a] of cards.entries())
      for (const b of cards.slice(i + 1)) {
        if (
          Math.abs(a.r.top - b.r.top) > 2 ||
          a.r.right > b.r.left + 1 ||
          Math.abs(a.r.width - b.r.width) > 2 ||
          a.el.tagName !== b.el.tagName
        )
          continue
        const diff = Math.round(Math.abs(a.r.bottom - b.r.bottom))
        if (
          a.last &&
          b.last &&
          a.last.innerText === b.last.innerText &&
          a.last.innerText?.trim() &&
          Math.abs(box(a.last).bottom - box(b.last).bottom) > 2
        )
          suspect.push(['actions', id(parent), id(a.el), id(b.el), Math.round(box(a.last).bottom - box(b.last).bottom)])
        if (diff > 2 && a.el.matches('article,[data-home-outline],.case-card,[data-physician-card]'))
          suspect.push(['cards', id(parent), diff])
      }
  }
  // Visible overflow can put text on top of a neighbour without creating
  // a scrollbar. Check the actual card, not only the document's width.
  for (const tile of main.querySelectorAll(
    '.summary-metric,.tool-grid article,.article-grid article,.toolkit-section > header,.insurance-hero__filters label',
  )) {
    if (!shown(tile)) continue
    const outside = Math.max(tile.scrollWidth - tile.clientWidth, tile.scrollHeight - tile.clientHeight)
    if (outside > 3) issues.push(['tile overflow', id(tile.parentElement), id(tile), outside])
    for (const child of tile.children) {
      if (!shown(child) || child.tagName === 'IMG') continue
      const bounds = box(tile), content = box(child)
      if (content.left < bounds.left - 2 || content.right > bounds.right + 2 || content.bottom > bounds.bottom + 2)
        issues.push(['outside tile', id(tile), id(child)])
    }
  }
  // Card outline checks miss translated headings, inner panels and metric
  // captions. Compare only peers sharing a painted row, including wrapped
  // tablet grids. Stacked mobile cards do not need equal heights.
  const tracks = [
    ['.china-guide .n6670', ':last-child', true],
    ['.china-guide .n6670', ':nth-child(3)'],
    ['.china-guide .n6488', 'h3'],
    ['.china-guide .n7098', ':last-child'],
    ['.china-guide .n7129', ':last-child'],
    ['[data-figma-node="5112:149"]', ':last-child'],
    ['[data-figma-node="5112:511"]', 'h3'],
    ['[data-figma-node="4930:4455"]', ':last-child'],
    ['.about-reviews__cards', 'footer'],
    ['.news-articles', 'p'],
    ['.case-grid', '.case-identity h2'],
    ['.case-grid', '.case-card__body h3'],
    ['.disease-grid', 'h2'],
    ['.insurance-hero__filters', 'select'],
    ['.case-summary > .hy-container', 'span'],
    ['.tool-grid', 'h3'],
    ['.tool-grid', 'p'],
    ['.article-grid', 'p'],
    ['.implant-muse .cases', '.result'],
    ['.toolkit-stage__cards', '[role="heading"]'],
    ...[3891, 4157, 4416, 4525, 4699, 4733].map((i) => ['[data-figma-node="4542:' + i + '"]', ':last-child']),
    ...['143:2644', '204:5650', '204:5827', '204:6027'].map((i) => ['[data-figma-node="' + i + '"]', '[data-figma-name^="Heading"]']),
  ]
  for (const [selector, field, sameHeight] of tracks) {
    for (const grid of main.querySelectorAll(selector)) {
      const cells = [...grid.children].filter(el => shown(el) && box(el).width > 75 && el.innerText?.trim())
      const points = cells.map(card => {
        const target = card.querySelector(field.startsWith(':') ? ':scope > ' + field : field)
        return target && shown(target) && { card: box(card), field: box(target), id: id(target) }
      }).filter(Boolean)
      for (const [i, one] of points.entries()) for (const two of points.slice(i+1)) {
        if (Math.abs(one.card.top - two.card.top) > 2 || Math.abs(one.card.left - two.card.left) < 5) continue
        const delta = Math.round(Math.abs(one.field.top - two.field.top))
        if (delta > 2) issues.push(['inner row', selector, one.id, two.id, delta])
        if (sameHeight && !document.querySelector('.china-guide:not(.flow)') &&
            Math.abs(one.field.bottom - two.field.bottom) > 2) issues.push(['callout bottom', one.id, two.id])
      }
    }
  }
  return { lang: document.documentElement.lang, height: document.body.scrollHeight, issues, suspect, headers, actions }
}
async function checkHome(p, issues) {
  const mobile = p.viewportSize().width <= 700
  if (!mobile) {
    const read = () =>
      p.evaluate(() => {
        const rect = (id) => document.querySelector('[data-figma-node="4930:' + id + '"]').getBoundingClientRect()
        const within = (id, parent) => Math.round(((rect(id).top - rect(parent).top) * 1440) / rect(5023).width)
        const mask = [5161, 5162].map((i) => Math.round(((rect(i).left - rect(5023).left) * 1440) / rect(5023).width))
        const cards = [...document.querySelectorAll('.home-care__card')]
        return {
          mask,
          care: cards.map((e) => Math.round(e.getBoundingClientRect().height)),
          toggles: cards.map((e) =>
            Math.round(e.querySelector('button').getBoundingClientRect().top - e.getBoundingClientRect().top),
          ),
          media: [within(4224, 4212), within(4245, 4233)],
          logos: [
            [4217, 4215],
            [4238, 4236],
          ].map(([logo, title]) => Math.round(((rect(logo).left - rect(title).right) * 1440) / rect(5023).width)),
          rows: [
            [2996, 3009, 3022, 3035],
            [4754, 4786, 4818, 4849],
            [4753, 4785, 4817, 4848],
            [4642, 4652, 4662, 4672],
          ].map((row) => row.map((i) => Math.round(rect(i).top))),
        }
      })
    const idle = await read()
    if (p.viewportSize().width > 900) {
      for (const [key, expected] of Object.entries({ mask: [0, 1280], logos: [12, 12], media: [80, 80] })) {
        if (idle[key].some((n, i) => Math.abs(n - expected[i]) > 1)) issues.push([key, idle[key]])
      }
      for (const row of idle.rows) if (Math.max(...row) - Math.min(...row) > 2) issues.push(['rows', row])
    }
    for (const index of [0, 1, 2]) {
      await p.locator('.home-care__toggle').nth(index).click({ timeout: 4000 })
      await p.waitForTimeout(490)
      const open = await read()
      for (const [j, h] of open.care.entries()) {
        if (
          (j === index ? h <= idle.care[j] : Math.abs(h - idle.care[j]) > 2) ||
          Math.abs(open.toggles[j] - idle.toggles[j]) > 2
        )
          issues.push(['accordion', index, j, open])
      }
    }
    await p.locator('.home-care__toggle').last().click()
  }
  await p.locator('[data-source-action="why:1"]').first().click({ timeout: 5000 })
  const table = p.locator(
    mobile ? 'dialog[open] [data-figma-node="1541:1077"]' : 'dialog[open] [data-figma-node="143:4254"]',
  )
  await table.waitFor({ timeout: 5000 })
  await p.evaluate(() => document.fonts.ready)
  issues.push(
    ...(await table.evaluate((t) => {
      const issues = []
      const rows = [...t.children].map((row) =>
        [row.firstElementChild, ...row.lastElementChild.children].map((c) => c.getBoundingClientRect()),
      )
      if (rows.length !== 6 || rows.some((r) => r.length !== 4)) return [['table shape']]
      for (const [i, row] of rows.entries())
        for (const [j, cell] of row.entries()) {
          if (
            Math.abs(cell.left - rows[0][j].left) > 1 ||
            Math.abs(cell.right - rows[0][j].right) > 1 ||
            Math.abs(cell.height - row[0].height) > 1
          )
            issues.push(['table cell', i, j])
        }
      const mask = t.closest('[data-figma-node="1541:1074"]')
      if (mask) {
        mask.scrollLeft = mask.scrollWidth
        const last = t.getBoundingClientRect().right - mask.getBoundingClientRect().right
        if (Math.abs(last) > 2) issues.push(['table end', last])
        if (mask.scrollHeight > mask.clientHeight + 2)
          issues.push(['table height', mask.clientHeight, mask.scrollHeight])
      }
      for (const el of t.querySelectorAll('.home-source-node--text')) {
        if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 3)
          issues.push(['table overflow', el.dataset.figmaNode, el.scrollWidth, el.clientWidth])
        if (!el.innerText.includes('$')) continue
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const hit = n.data.match(/\$[\d.,+–-]+/)
          if (!hit) continue
          const r = document.createRange()
          r.setStart(n, hit.index)
          r.setEnd(n, hit.index + hit[0].length)
          if (r.getClientRects().length > 1) issues.push(['split price', hit[0]])
        }
      }
      return issues
    })),
  )
  await p.keyboard.press('Escape')
}

async function checkTrust(p, issues) {
  const desktop = p.viewportSize().width > 900
  const cards = p.locator(desktop ? '[data-trust-assurance]' : '.assurance-grid article')
  const heights = () => cards.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)))
  const idle = await heights()
  if (idle.length !== 4 || Math.max(...idle) - Math.min(...idle) > 2) issues.push(['trust sizes', idle])
  if (desktop) {
    const scale = Math.min(1, p.viewportSize().width / 1440)
    const hero = await p.locator('[data-figma-node="143:2531"]').boundingBox()
    if (Math.abs(hero.height - 757 * scale) > 2 || Math.abs(idle[0] - 262 * scale) > 2)
      issues.push(['trust hero', hero.height, idle])
  }
  for (const [i, h] of idle.entries()) {
    const card = cards.nth(i)
    await card.click({ timeout: 3500 })
    await p.waitForTimeout(100)
    const open = await heights()
    if (open[i] <= h || open.some((height, j) => j !== i && Math.abs(height - idle[j]) > 2))
      issues.push(['trust toggle', i, open])
    const overflow = await card.evaluate((el) => el.scrollHeight - el.clientHeight)
    if (overflow > 3) issues.push(['trust detail', i, overflow])
    await card.click({ timeout: 3500 })
    await p.waitForTimeout(90)
  }
  if (desktop)
    for (let i = 0; i < 4; i++) {
      const q = p.locator('[aria-controls="trust-answer-' + i + '"]')
      await q.click({ timeout: 3500 })
      await p.waitForTimeout(100)
      const overflow = await p.locator('#trust-answer-' + i).evaluate((e) => e.scrollHeight - e.clientHeight)
      if (overflow > 3) issues.push(['faq', i, overflow])
      await q.click({ timeout: 3500 })
    }
}

async function checkInsurance(p, issues) {
  if (p.viewportSize().width <= 900) return
  for (const group of ['scenario', 'path']) {
    const cards = p.locator('.insurance-' + group + '-grid article')
    const positions = () =>
      cards.evaluateAll((elements) =>
        elements.map((el) => ({
          height: el.offsetHeight,
          button: Math.round(el.querySelector('button').getBoundingClientRect().top - el.getBoundingClientRect().top),
        })),
      )
    const start = await positions()
    const sourceHeight = group === 'scenario' ? 302 : 410
    if (
      p.viewportSize().width >= 1440 &&
      (await p.locator('html').getAttribute('lang')).startsWith('zh') &&
      start.some((c) => Math.abs(c.height - sourceHeight) > 1)
    )
      issues.push(['insurance source height', group, start])
    if (start.length !== 3 || start.some((s) => Math.abs(s.button - start[0].button) > 1))
      issues.push(['insurance actions', group, start])
    for (let i = 0; i < start.length; i++) {
      const toggle = cards.nth(i).locator('button[aria-expanded]').first()
      await toggle.click({ timeout: 4500 })
      await p.waitForTimeout(100)
      const after = await positions()
      if (after[i].height <= start[i].height) issues.push(['insurance did not expand', group, i])
      for (const [j, other] of after.entries())
        if (i !== j && (Math.abs(other.height - start[j].height) > 1 || Math.abs(other.button - start[j].button) > 1))
          issues.push(['insurance neighbour', group, i, j, start[j], other])
      await toggle.click({ timeout: 4500 })
      await p.waitForTimeout(100)
    }
  }
}
async function visit(p, route, width, lang) {
  const url = new URL('/' + lang + route, base)
  await p.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await p
    .locator(route === '/missing-page-for-qa' ? 'h1' : '#site-footer, .implant-muse, .patient-info')
    .first()
    .waitFor({ state: 'attached', timeout: 12000 })
  await p.evaluate(async () => {
    for (const node of document.querySelectorAll('.home-revision-section')) {
      node.scrollIntoView({ behavior: 'instant' })
      await new Promise((r) => requestAnimationFrame(r))
    }
    scrollTo({ top: 0, behavior: 'instant' })
    await document.fonts.ready
  })
  if (route === '/' && width > 700)
    await p.locator('[data-figma-node="4930:5162"]').first().waitFor({ state: 'attached' })
  await p.waitForTimeout(250)
  await p.evaluate(() => document.fonts.ready)
  const item = await p.evaluate(measure)
  const file = path.join(dir, (route.slice(1) || 'home').replace(/[^a-z0-9-]/gi, '_') + '-' + width + '-' + lang)
  const expected = lang
  if (item.lang.split('-')[0] !== expected) item.issues.push(['locale', item.lang, expected])
  if (!item.height) item.issues.push(['missing page'])
  if (process.env.SHOTS && [390, 1440].includes(width) && ['zh', 'en'].includes(lang)) {
    // Scroll through the actual document before capturing lazy photos.
    await p.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += Math.floor(innerHeight * 0.85)) {
        scrollTo({ top: y, behavior: 'instant' })
        await new Promise((resolve) => requestAnimationFrame(resolve))
      }
      scrollTo({ top: 0, behavior: 'instant' })
      await document.fonts.ready
    })
    await p.waitForTimeout(320)
    await p.screenshot({ path: file + '.jpg', fullPage: true, animations: 'disabled', quality: 76, timeout: 25000 })
  }
  if (route === '/dental') {
    const buttons = p.locator(
      width <= 900
        ? '.dental-project-summary'
        : lang === 'zh'
          ? '[data-source-action^="project:"]'
          : '.dental-project-localized-card__toggle',
    )
    const measureCards = () =>
      buttons.evaluateAll((els) =>
        els.map((e) => {
          const c = e.closest(
            'article,[data-figma-node="4542:5702"],[data-figma-node="4542:5725"],[data-figma-node="4542:5742"]',
          )
          if (!c) return null
          const box = c.getBoundingClientRect()
          return { height: box.height, top: box.top, offset: e.getBoundingClientRect().top - box.top }
        }),
      )
    const before = await measureCards()
    if (before.length !== 8) item.issues.push(['dental toggles', before.length])
    if (before[0] && before[1]) {
      const k = (await buttons.first().getAttribute('aria-expanded')) === 'true' ? 1 : 0
      await buttons.nth(k).click({ timeout: 4000 })
      await p.waitForTimeout(480)
      const after = await measureCards()
      if (after[k].height <= before[k].height) item.issues.push(['dental did not expand', before[k], after[k]])
      for (const [i, row] of before.entries())
        if (
          i !== k &&
          row &&
          Math.abs(row.top - before[k].top) < 2 &&
          (Math.abs(row.height - after[i].height) > 2 || Math.abs(row.offset - after[i].offset) > 2)
        )
          item.issues.push(['dental neighbour', i, row, after[i]])
    }
  }
  if (route === '/insurance') await checkInsurance(p, item.issues)
  if (route === '/trust') await checkTrust(p, item.issues)
  if (route === '/') await checkHome(p, item.issues)
  fs.writeFileSync(file + '.json', JSON.stringify(item))
  return item
}
async function run() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const results = []
  try {
    await Promise.all(
      Array.from({ length: +process.env.WORKERS || 3 }, async () => {
        while (jobs.length) {
          const { route, width } = jobs.shift()
          const p = await browser.newPage({
            viewport: { width, height: 900 },
            reducedMotion: route === '/' ? 'no-preference' : 'reduce',
            serviceWorkers: 'block',
          })
          await p.route('**/*', (r) =>
            r
              .request()
              .url()
              .startsWith(base + '/') &&
            r.request().method() === 'GET' &&
            r.request().resourceType() !== 'media'
              ? r.continue()
              : r.abort(),
          )
          const errors = []
          p.on('pageerror', (e) => errors.push(e.message.slice(0, 100)))
          let baseline
          for (const lang of langs) {
            try {
              const data = await visit(p, route, width, lang)
              if (lang === 'zh') baseline = data
              const taller = baseline
                ? data.headers.filter(
                    ([id, , h, , lines], i) =>
                      id === baseline.headers[i]?.[0] &&
                      h > baseline.headers[i][2] + 3 &&
                      lines > baseline.headers[i][4],
                  )
                : []
              results.push({
                route,
                width,
                lang,
                issues: [...data.issues, ...errors.splice(0)],
                suspect: data.suspect,
                taller,
              })
            } catch (e) {
              results.push({ route, width, lang, issues: [String(e).slice(0, 180)] })
            }
          }
          await p.close()
          console.log(route, width, results.length)
        }
      }),
    )
  } finally {
    await browser.close()
  }
  fs.writeFileSync(path.join(dir, 'summary.json'), JSON.stringify(results, null, 2))
  const errors = results.filter((r) => r.issues.length),
    next = results.filter((r) => r.suspect?.length || r.taller?.length)
  console.log({ total: results.length, errors: errors.length, review: next.length })
  // Headlines containing patient names and article copy can legitimately
  // take another line. Report them separately from actual clipping or drift.
  if (errors.length || results.some((r) => r.suspect?.length)) process.exitCode = 1
}
run().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
