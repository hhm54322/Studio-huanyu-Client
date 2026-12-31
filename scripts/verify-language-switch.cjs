// Run only against a local patient build. Exercise the actual controls without sending data.
const { chromium, webkit } = require('playwright-core')
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict')
const base = process.env.QA_BASE || 'http://127.0.0.1:5173'
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/)
const out = process.env.QA_OUT || 'artifacts/language-switch'
fs.mkdirSync(out, { recursive: true })
const widths = (process.env.WIDTHS || '1440,390').split(',').map(Number)
const states = !!process.env.STATES
const portal = !!process.env.PORTAL
const tabs = ['overview', 'reports', 'appointments', 'plans', 'orders', 'consultations', 'profile']
const paths = (
  portal
    ? tabs.map((tab) => '/my-services?tab=' + tab)
    : states
      ? ['/', '/trust', '/insurance', '/news?ref=a&ref=b#qa', '/report', '/doctors', '/dental', '/dental?step=3']
      : require('./patient-layout-routes.cjs')
).filter((u) => new RegExp(process.env.FOCUS || '.').test(u))
const jobs = paths.flatMap((route) => widths.map((width) => ({ route, width })))
const langs = (process.env.LANGS || 'en,id,ms,zh').split(',')
// Run STATES=1 separately to exercise field values, selections, media and disclosures.
const sleep = (p, n) => p.waitForTimeout(n)
async function change(p, lang) {
  const select = p.locator('select.lang:visible')
  if (await p.locator('nav a[lang]').count())
    await p
      .locator('nav a[lang="' + lang + '"]')
      .first()
      .click()
  else if (await select.count()) await select.selectOption(lang)
  else {
    const trigger = p
      .locator('[aria-controls="patient-navigation-language"]:visible,.mobile-language-trigger:visible')
      .first()
    await trigger.click()
    await p
      .locator('a[hreflang="' + lang + '"]:visible')
      .first()
      .click()
  }
  await p.waitForFunction(
    (l) => document.documentElement.lang.split('-')[0] === l && location.pathname.startsWith('/' + l + '/'),
    lang,
  )
  await p.evaluate(() => document.fonts.ready)
}
function capture() {
  const main = document.querySelector('main')
  const visible = (e) =>
    e.getClientRects().length &&
    e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
    !e.closest('[inert],[aria-hidden=true],.sr-only,nav,[role="navigation"],[data-source-sticky-track]')
  const items = [
    ...main.querySelectorAll(
      'h2,h3,article,p,[data-figma-name="Heading 2"],[data-figma-name="Heading 3"],[data-figma-name="Article"],[data-figma-name="Section"],[data-figma-node^="physician-card:"],section,form label,legend',
    ),
  ].filter((e) => visible(e) && e.offsetWidth >= 60 && e.innerText?.trim())
  const max = document.documentElement.scrollHeight - innerHeight
  const chosen = items
    .filter((e) => !e.parentElement?.closest('[data-figma-node^="physician-card:"]'))
    .filter((e) => e.getBoundingClientRect().top + scrollY < max + 160)
    .sort(
      (a, b) =>
        Math.abs(a.getBoundingClientRect().top + scrollY - max * 0.45 - 160) -
        Math.abs(b.getBoundingClientRect().top + scrollY - max * 0.45 - 160),
    )[0]
  if (chosen && max > 400) scrollBy({ top: chosen.getBoundingClientRect().top - 160, behavior: 'instant' })
  window._qa = {
    main,
    chosen,
    visible,
    items,
    media: [...main.querySelectorAll('video')],
    phone: document.querySelector('.mobile-home'),
  }
}
function start() {
  const q = window._qa
  // The browser may clamp the requested Y or finish a lazy layout before the click.
  if (Math.abs((q.chosen?.getBoundingClientRect().top ?? 160) - 160) > 80 || (q.chosen && !q.chosen.isConnected)) {
    q.chosen = q.items
      .filter((e) => e.isConnected && q.visible(e) && !e.parentElement?.closest('[data-figma-node^="physician-card:"]'))
      .sort((a, b) => Math.abs(a.getBoundingClientRect().top - 160) - Math.abs(b.getBoundingClientRect().top - 160))[0]
  }
  const b = q.chosen?.getBoundingClientRect()
  q.start = {
    y: scrollY,
    top: b?.top,
    name: q.chosen?.dataset.figmaNode || q.chosen?.className || q.chosen?.tagName,
    max: document.documentElement.scrollHeight - innerHeight,
  }
  q.time = performance.now()
  q.frames = []
  function frame() {
    if (!q.running) return
    q.frames.push([
      Math.round(performance.now() - q.time),
      document.documentElement.lang,
      scrollY,
      Math.round(q.chosen?.getBoundingClientRect().top || 0),
      document.querySelector('main')?.offsetHeight || 0,
    ])
    requestAnimationFrame(frame)
  }
  q.running = true
  frame()
}
function read() {
  const q = window._qa
  if (!q) return { reload: true }
  q.running = false
  const main = document.querySelector('main')
  const rect = q.chosen?.getBoundingClientRect(),
    max = document.documentElement.scrollHeight - innerHeight
  const clipped = [...main.querySelectorAll('button,h1,h2,h3,p,input,select')]
    .filter(
      (e) =>
        !e.matches('input,select') &&
        q.visible(e) &&
        e.clientHeight &&
        getComputedStyle(e).webkitLineClamp === 'none' &&
        getComputedStyle(e).overflowY === 'hidden' &&
        e.scrollHeight - e.clientHeight > 5,
    )
    .map((e) => e.className || e.tagName)
    .slice(0, 3)
  const drift =
    q.start.top == null || !rect || q.start.y < 2 || q.start.y >= q.start.max - 2
      ? 0
      : Math.round(rect.top - q.start.top)
  const han = (main.innerText.match(/[一-龥]/g) || []).length
  const blank = q.frames.some((x) => x[4] === 0)
  const canonical = document.querySelector('link[rel="canonical"]')?.href
  return {
    han,
    url: location.href,
    lang: document.documentElement.lang,
    main: q.main === main,
    phone: !q.phone || q.phone.isConnected,
    media: q.media.every((e) => e.isConnected),
    chosen: !q.chosen || q.chosen.isConnected,
    overflow: document.documentElement.scrollWidth - innerWidth,
    old: q.start,
    y: scrollY,
    top: rect?.top,
    max,
    drift,
    blank,
    clipped,
    canonical,
    frames: q.frames
      .filter((r, i, a) => !i || r[1] !== a[i - 1][1] || r[2] !== a[i - 1][2] || r[3] !== a[i - 1][3])
      .slice(0, 7),
  }
}
async function verifyState(p, route, width) {
  let locator, assertState, attribute
  if (route === '/') {
    if (width <= 700) {
      locator = p.locator('.mobile-home .dots button').nth(2)
      attribute = 'aria-pressed'
    } else {
      await p.evaluate(async () => {
        for (const e of document.querySelectorAll('.home-revision-section')) {
          e.scrollIntoView({ behavior: 'instant' })
          await new Promise((r) => requestAnimationFrame(r))
        }
      })
      locator = p.locator('.home-care__toggle').first()
      attribute = 'aria-expanded'
    }
  }
  if (route === '/trust') {
    locator = p.locator('[aria-controls="trust-answer-1"]:visible,[aria-controls="trust-faq-answer-1"]:visible').first()
    attribute = 'aria-expanded'
  }
  if (route === '/insurance') {
    locator = p.locator('.insurance-scenario-grid button[aria-expanded]:visible').first()
    attribute = 'aria-expanded'
  }
  if (attribute) {
    if ((await locator.getAttribute(attribute)) !== 'true') await locator.click()
    assertState = async () => assert.equal(await locator.getAttribute(attribute), 'true')
  }
  if (route.startsWith('/news') || route === '/report') {
    locator = p.locator(route === '/report' ? 'textarea:visible' : 'input[type=search]:visible').first()
    await locator.fill('QA only – 未提交')
    assertState = async () => assert.equal(await locator.inputValue(), 'QA only – 未提交')
  }
  if (route === '/doctors') {
    locator = p.locator('main select:visible').first()
    const selected = await locator.selectOption({ index: 2 })
    assertState = async () => assert.equal(await locator.inputValue(), selected[0])
  }
  if (route === '/dental?step=3') {
    locator = p.locator('main input[type=file]').first()
    await locator.setInputFiles({ name: 'qa-local.png', mimeType: 'image/png', buffer: Buffer.from('qa') })
    assertState = async () => assert.equal(await locator.evaluate((el) => el.files[0]?.name), 'qa-local.png')
  }
  if (route === '/dental') {
    locator = p.locator('.dental-intro-video video:visible').first()
    await locator.evaluate((el) => {
      el.muted = true
    })
    await p.locator('.dental-intro-video button:visible').first().click()
    await p.waitForFunction(() => document.querySelector('.dental-intro-video video')?.currentTime > 0.2)
    let last = await locator.evaluate((el) => el.currentTime)
    assertState = async () => {
      const now = await locator.evaluate((el) => (el.paused ? 0 : el.currentTime))
      assert.ok(now > last, 'playback interrupted')
      last = now
    }
  }
  assert.ok(locator)
  const original = await locator.elementHandle()
  const url = new URL(p.url())
  await sleep(p, 350)
  for (const code of ['en', 'id', 'ms', 'zh']) {
    await change(p, code)
    await sleep(p, 220)
    assert.equal(p.url(), base + '/' + code + url.pathname.slice(3) + url.search + url.hash)
    assert.equal(await p.evaluate(() => localStorage.getItem('huanyu.patient-locale.v1')), code)
    assert.ok(await original.evaluate((e) => e.isConnected), 'control replaced')
    await assertState()
  }
}

async function check(b, route, width) {
  const p = await b.newPage({
    viewport: { width, height: 880 },
    hasTouch: width < 700,
    isMobile: width < 700,
    serviceWorkers: 'block',
    reducedMotion: states || process.env.MOTION ? 'no-preference' : 'reduce',
  })
  const file = path.join(out, (route.slice(1) || 'home').replace(/[^a-z0-9-]/gi, '_') + '-' + width)
  const errors = [],
    records = [],
    docs = []
  p.setDefaultTimeout(12000)
  p.on('pageerror', (e) => errors.push(e.message.slice(0, 100)))
  await p.route('**/*', (r) =>
    r
      .request()
      .url()
      .startsWith(base + '/') &&
    r.request().method() === 'GET' &&
    (states || r.request().resourceType() !== 'media')
      ? r.continue()
      : r.abort(),
  )
  if (route.startsWith('/my-services')) {
    // Exercise session-specific UI without a real account or patient records.
    await p.route('**/portal/me', (r) =>
      r.fulfill({
        json: portal
          ? {
              signedIn: true,
              patient: { name: 'QA' },
              reports: [],
              tickets: [],
              orders: [],
              meetings: [],
              consultations: [],
            }
          : { signedIn: false },
      }),
    )
  }
  try {
    await p.goto(base + '/zh' + route, { waitUntil: 'domcontentloaded', timeout: 30000 })
    await p.locator('main').first().waitFor({ state: 'attached' })
    if (!route.includes('missing-page')) await p.waitForSelector('html[data-huanyu-app-ready="true"]')
    if (portal) await p.locator('.service-content h1').waitFor()
    else if (route === '/my-services') await p.locator('main .welcome').waitFor()
    if (states) {
      await verifyState(p, route, width)
    } else {
      if (route.startsWith('/dental/doctors/') && width <= 700) {
        await p.waitForSelector('[role="dialog"],dialog[open]')
        await p.keyboard.press('Escape')
        await p.locator('[role="dialog"],dialog[open]').first().waitFor({ state: 'hidden' })
      }
      await p.evaluate(async () => {
        for (const e of document.querySelectorAll('.home-revision-section')) {
          e.scrollIntoView({ behavior: 'instant' })
          await new Promise((r) => requestAnimationFrame(r))
        }
        scrollTo({ top: 0, behavior: 'instant' })
        await document.fonts.ready
      })
      await sleep(p, 400)
      const initial = new URL(p.url())
      p.on('request', (r) => {
        if (r.resourceType() === 'document') docs.push(r.url())
      })
      await p.evaluate(capture)
      await sleep(p, 240)
      for (const lang of langs) {
        await p.evaluate(start)
        await change(p, lang)
        await sleep(p, 390)
        const r = await p.evaluate(read)
        records.push(r)
        if (portal) assert.equal(await p.locator('.account nav [aria-current=page]').count(), 1)
        if (r.reload || !r.main || !r.phone || !r.media || r.overflow > 1 || r.blank || docs.length)
          errors.push(lang + ' reload, blank, overflow or remount')
        if (r.url !== base + '/' + lang + initial.pathname.slice(3) + initial.search + initial.hash)
          errors.push(lang + ' url ' + r.url)
        if (lang !== 'zh' && r.han > 0) errors.push(lang + ' untranslated ' + r.han)
        if (!r.chosen || Math.abs(r.drift) > 8) errors.push(lang + ' reading position ' + r.drift)
        if (r.clipped.length) errors.push(lang + ' clipped ' + r.clipped.join())
        if (r.canonical && !new URL(r.canonical).pathname.startsWith('/' + lang + '/'))
          errors.push(lang + ' wrong canonical')
        if (process.env.SHOTS && lang === 'en') await p.screenshot({ path: file + '.jpg', quality: 75 })
      }
    }
  } catch (e) {
    errors.push(e.message.slice(0, 420))
  } finally {
    await p.close()
  }
  const result = { route, width, errors, records, docs }
  fs.writeFileSync(file + '.json', JSON.stringify(result, null, 2))
  console.log(
    route,
    width,
    errors.length,
    records.map((r) => r.drift),
  )
  return result
}
;(async () => {
  const browser =
    process.env.ENGINE === 'webkit'
      ? await webkit.launch({ headless: true })
      : await chromium.launch({ headless: true, channel: 'chrome' })
  const all = []
  try {
    await Promise.all(
      Array.from({ length: Number(process.env.WORKERS || 3) }, async () => {
        while (jobs.length) {
          const { route, width } = jobs.shift()
          all.push(await check(browser, route, width))
        }
      }),
    )
    fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(all, null, 2))
    const errors = all.filter((r) => r.errors.length)
    console.log('total', all.length, 'errors', errors.length)
    if (errors.length) process.exitCode = 1
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
