const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')

async function main() {
  const browser = await chromium.launch({
    executablePath:
      process.env.HUANYU_QA_BROWSER || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  })
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    const origin = process.env.HUANYU_QA_URL || 'http://127.0.0.1:5173'
    await page.goto(origin + '/why-china?lang=zh', { waitUntil: 'domcontentloaded' })
    await page.locator('.china-guide .n6416').waitFor()
    for (const width of [390, 1263, 1264, 1280, 1366, 1440, 1643, 1920, 2560]) {
      await page.setViewportSize({ width, height: 900 })
      await page.waitForFunction(
        () =>
          document.querySelector('.china-guide').classList.contains('flow') ===
          matchMedia('(max-width:1263px)').matches,
      )
      await page.waitForFunction(
        () => document.querySelector('.china-guide .n6416')?.getBoundingClientRect().width > 0,
      )
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
      )
      const offsets = await page.evaluate(() => {
        const w = document.documentElement.clientWidth
        return [...document.querySelectorAll('.china-guide .section > .inside, .china-guide .n6416')].map((el) => {
          const r = el.getBoundingClientRect()
          return Math.abs(r.left + r.right - w) / 2
        })
      })
      console.log(width, offsets)
      assert.equal(offsets.length, 13)
      assert.ok(Math.max(...offsets) <= 0.5, 'Unexpected horizontal offset at ' + width + 'px')
    }
  } finally {
    await browser.close()
  }
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
