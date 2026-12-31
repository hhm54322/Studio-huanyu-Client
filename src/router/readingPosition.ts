import { nextTick } from 'vue'

// Text reflows differently in each language. Keep the first block being read
// in place, including when a late font or a measured Figma canvas settles.
const blocks = [
  'h1',
  'h2',
  'h3',
  'h4',
  'article',
  'section',
  'p',
  'li',
  'legend',
  'form label',
  'video',
  '[data-figma-name^="Heading"]',
  '[data-figma-name="Article"]',
  '[data-figma-name="Section"]',
  '[data-figma-name="Paragraph"]',
  '[data-figma-node^="physician-card:"]',
].join(',')

// In a multi-column row a different heading can become the closest one
// after translation. Prefer the previous one if the reader hasn't moved.
let previousAnchor = new WeakMap<HTMLElement, number>()

export function preserveReadingPosition() {
  const main = document.querySelector('main')
  const remaining = document.documentElement.scrollHeight - innerHeight - scrollY
  if (!main) return

  // A language change can move an accordion without toggling it. Commit
  // the new geometry in one paint, then allow normal interactions again.
  main.setAttribute('data-language-change', '')
  void nextTick(() => {
    requestAnimationFrame(() => {
      void main.offsetHeight
      main.removeAttribute('data-language-change')
    })
  })
  if (scrollY < 2) return

  const target = Math.min(200, innerHeight * 0.18)
  const anchors = [...main.querySelectorAll<HTMLElement>(blocks)]
    .flatMap((node) => {
      const { top, bottom, width } = node.getBoundingClientRect()
      if (
        width < 40 ||
        bottom < 64 ||
        top > innerHeight ||
        node.closest('[aria-hidden="true"],dialog,.sr-only,nav,[role="navigation"],[data-source-sticky-track]')
      )
        return []
      const lastTop = previousAnchor.get(node)
      const distance = lastTop !== undefined && Math.abs(lastTop - top) < 2 ? -1 : Math.abs(top - target)
      return [{ node, top, distance }]
    })
    .sort((a, b) => a.distance - b.distance)
  previousAnchor = new WeakMap()

  if (!anchors.length && remaining > 2) return
  // Do not let native scroll anchoring apply a second correction to a
  // different block after the browser finishes its layout pass.
  const root = document.documentElement
  const previous = root.style.getPropertyValue('overflow-anchor')
  root.style.setProperty('overflow-anchor', 'none')
  const controller = new AbortController()
  const { signal } = controller
  function align() {
    if (signal.aborted) return
    let delta = document.documentElement.scrollHeight - innerHeight - scrollY
    if (remaining > 2) {
      const anchor = anchors.find(({ node }) => node.isConnected && node.getClientRects().length)
      if (!anchor) return
      previousAnchor.set(anchor.node, anchor.top)
      delta = anchor.node.getBoundingClientRect().top - anchor.top
    }
    if (Math.abs(delta) >= 1) window.scrollBy({ top: delta, behavior: 'instant' })
  }
  const observer = new ResizeObserver(align)
  const timeout = window.setTimeout(stop, 700)
  function stop() {
    if (signal.aborted) return
    controller.abort()
    root.style.setProperty('overflow-anchor', previous)
    observer.disconnect()
    clearTimeout(timeout)
  }
  for (const event of ['pointerdown', 'touchstart', 'wheel', 'keydown', 'resize']) {
    window.addEventListener(event, stop, { passive: true, capture: true, signal })
  }
  observer.observe(main)
  observer.observe(document.body)
  void nextTick(align)
  requestAnimationFrame(align)
  return stop
}
