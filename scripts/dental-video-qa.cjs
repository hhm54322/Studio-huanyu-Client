// Run against the local production preview, or set HUANYU_QA_URL to a local dev server.
const assert = require('node:assert/strict')
const { chromium, devices } = require('/Users/hhm/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')

const origin = process.env.HUANYU_QA_URL || 'http://127.0.0.1:5174'
const locales = ['zh', 'en', 'id', 'ms', 'pt']
const sizes = [390, 1024, 1440, 1920]
const widths = sizes.flatMap(width => locales.map(locale => ({ width, locale })))

async function verify(browser, { width, locale }) {
  const mobile = width === 390
  const context = await browser.newContext({
    ...(mobile ? devices['iPhone 13'] : {}),
    viewport: { width, height: mobile ? 844 : 960 },
    reducedMotion: 'reduce',
  })
  try {
    const page = await context.newPage()
    const errors = []
    const mediaRequests = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('request', request => { if (request.url().endsWith('.mp4')) mediaRequests.push(request.url()) })
    await page.goto(`${origin}/dental?step=1&lang=${locale}`, { waitUntil: 'domcontentloaded' })
    const video = page.locator('.dental-intro-video video')
    await video.waitFor()
    await page.evaluate(() => document.fonts.ready)
    const geometry = await page.evaluate(mobile => {
      const box = selector => document.querySelector(selector).getBoundingClientRect()
      const hero = box(mobile ? '.dental-hero' : '[data-figma-node="4542:5521"]')
      const video = box('[data-figma-node="5070:965"]')
      const metrics = box('[data-figma-node="4542:5529"]')
      const steps = box(mobile ? '.dental-steps' : '[data-figma-node="4542:5677"]')
      return { above: video.top - hero.bottom, below: metrics.top - video.bottom, next: steps.top - metrics.bottom,
        left: video.left, right: innerWidth - video.right, width: video.width, height: video.height,
        overflow: document.documentElement.scrollWidth - innerWidth }
    }, mobile)
    const scope = `${locale}/${width}`
    const close = (actual, wanted) => assert.ok(Math.abs(actual - wanted) < 1.1, `${scope}: ${actual} vs ${wanted}`)
    close(geometry.left, geometry.right)
    close(geometry.height, geometry.width * 685 / 1216)
    assert.ok(geometry.overflow <= 1, scope)
    if (mobile) {
      assert.ok(geometry.above > 0 && geometry.below > 0 && geometry.next > 0, scope)
    } else {
      const scale = Math.min(1, width / 1440)
      close(geometry.width, 1216 * scale)
      close(geometry.above, 96 * scale)
      close(geometry.below, 96 * scale)
      close(geometry.next, 96 * scale)
    }
    assert.deepEqual(mediaRequests, [], `${scope}: MP4 requested before playback`)
    assert.equal(await page.locator('.dental-scan, .dental-project-tooth, .dental-compact-scan').count(), 0)
    if (locale === 'zh') {
      await page.getByRole('button', { name: /Univadoc in 60 Seconds/ }).click()
      await page.waitForFunction(() => {
        const video = document.querySelector('.dental-intro-video video')
        return video.currentTime > 0 && !video.paused && video.controls
      })
      const media = await video.evaluate(element => ({ duration: element.duration, width: element.videoWidth, height: element.videoHeight }))
      assert.ok(Math.abs(media.duration - 91.774) < .5, JSON.stringify(media))
      assert.ok(media.width >= 720 && media.height > 0, JSON.stringify(media))
      assert.ok(mediaRequests.length)
    }
    for (const step of [2, 3]) {
      await page.goto(`${origin}/dental?step=${step}&lang=${locale}`, { waitUntil: 'domcontentloaded' })
      await page.locator(mobile ? `.dental-page--step-${step}` : `[data-dental-step="${step}"]`).waitFor()
      assert.equal(await page.locator('.dental-intro-video, .dental-scan, .dental-project-tooth').count(), 0)
    }
    assert.deepEqual(errors, [], scope)
    return { width, locale, above: geometry.above, below: geometry.below, playback: locale === 'zh' }
  } finally {
    await context.close()
  }
}

async function main() {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
  try {
    const results = []
    for (let i = 0; i < widths.length; i += 4) {
      results.push(...await Promise.all(widths.slice(i, i + 4).map(spec => verify(browser, spec))))
    }
    console.log(JSON.stringify(results, null, 2))
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
