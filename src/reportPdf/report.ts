import { PDFDocument } from 'pdf-lib'
import { domToForeignObjectSvg } from 'modern-screenshot'

// Use the actual rendered article. Narrow layouts have horizontally scrolling
// tables, so lay out that same subtree with the site's desktop styles first.
async function desktop(root: HTMLElement, frame: HTMLIFrameElement) {
  frame.style.cssText =
    'position:fixed;left:-20000px;top:0;width:1440px;height:900px;border:0;pointer-events:none'
  frame.setAttribute('aria-hidden', 'true')
  document.body.append(frame)
  const doc = frame.contentDocument!
  doc.documentElement.lang = root.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang
  const ready: Promise<void>[] = []
  document.querySelectorAll('style,link[rel="stylesheet"]').forEach((source) => {
    const copy = source.cloneNode(true) as HTMLElement
    if (copy.tagName === 'LINK')
      ready.push(
        new Promise((resolve, reject) => {
          copy.onload = () => resolve()
          copy.onerror = () => reject(new Error('Report stylesheet unavailable'))
        }),
      )
    doc.head.append(copy)
  })
  // A very short reduced-motion transition can still expose the unstyled
  // font size during pagination. Never insert the article until the print
  // document has its final styles. This applies only to the detached copy.
  const still = doc.createElement('style')
  still.textContent = [
    ':root, :root *, :root *::before, :root *::after {',
    '  transition: none !important; animation: none !important;',
    '  scroll-behavior: auto !important;',
    '}',
  ].join('\n')
  doc.head.append(still)
  await Promise.all(ready)
  const wrapper = root.parentElement!.cloneNode(false) as HTMLElement
  const article = root.cloneNode(true) as HTMLElement
  // Only change the detached snapshot. Export every answer and every public
  // preview, regardless of accordion state or the selected carousel slide.
  for (const answer of article.querySelectorAll<HTMLElement>('#faq .question p, [data-report-preview]'))
    answer.style.removeProperty('display')
  for (const control of article.querySelectorAll('#faq button span, #specialists .dots'))
    control.remove()
  // A scroll container can acquire a scrollbar inside SVG foreignObject
  // even if it fitted in the measurement frame. Only unwrap the print copy.
  for (const el of article.querySelectorAll<HTMLElement>('.scroll')) {
    el.style.overflow = 'visible'
    el.style.maxHeight = 'none'
  }
  wrapper.append(article)
  doc.body.append(wrapper)
  await Promise.all(Array.from(article.querySelectorAll('img'), (img) => img.decode()))
  // Request the actual typefaces before waiting for the font set.
  article.getBoundingClientRect()
  await doc.fonts.ready
  for (const question of article.querySelectorAll('#faq .question')) {
    const answer = question.querySelector('p')
    if (!answer?.textContent?.trim() || !answer.offsetHeight)
      throw new Error('Missing report answer')
  }
  return article
}

function breaks(root: HTMLElement, limit: number) {
  const { top, height } = root.getBoundingClientRect()
  const end = Math.ceil(height)
  const spans: [number, number][] = []
  const lines: [number, number][] = []
  const add = (rect: DOMRect) => {
    if (rect.height && rect.height < limit * 0.86)
      spans.push([Math.floor(rect.top - top), Math.ceil(rect.bottom - top)])
  }
  root
    .querySelectorAll(
      'svg,img,tr,.card,.panel,.hospital,.question,.wait,.locked-entry,.cover,.packages,.bars,.info,.offer,.metrics,.overview,.upgrade-actions,.upgrade-actions > *,button',
    )
    .forEach((el) => add(el.getBoundingClientRect()))
  // Smaller units remain indivisible even when the enclosing preview
  // cannot fit and pagination falls back to the compact constraints.
  const keep = (start: Element, last: Element = start) => {
    const a = start.getBoundingClientRect(), b = last.getBoundingClientRect()
    if (b.bottom > a.top && b.bottom - a.top <= limit * 0.4)
      lines.push([Math.floor(a.top - top), Math.ceil(b.bottom - top)])
  }
  for (const item of root.querySelectorAll('.specialist li, .question, .fit, .info p')) keep(item)
  const family = root.querySelector('#family')
  const disclosure = root.querySelector('.disclosure')
  if (family && disclosure) keep(family, disclosure)
  for (const title of root.querySelectorAll('h2,h3,thead')) {
    const rect = title.getBoundingClientRect()
    add(new DOMRect(rect.x, rect.y, rect.width, rect.height + 65))
  }
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const range = root.ownerDocument.createRange()
  while (walker.nextNode()) {
    if (!walker.currentNode.textContent?.trim()) continue
    range.selectNodeContents(walker.currentNode)
    for (const rect of Array.from(range.getClientRects())) {
      if (rect.height > 0) lines.push([Math.floor(rect.top - top), Math.ceil(rect.bottom - top)])
    }
  }
  const first = Math.floor(root.querySelector('header')!.getBoundingClientRect().top - top)
  const cuts = [first]
  for (let pos = first; pos < end; ) {
    let y = Math.min(pos + limit, end)
    if (y < end) {
      for (const maxSpan of [limit, limit * 0.4, 0]) {
        y = pos + limit
        for (const [a, b] of lines.concat(spans.filter(([a, b]) => b - a <= maxSpan)).sort((a, b) => b[0] - a[0])) {
          if (a < y && b > y) y = a
        }
        if (y - pos > limit * 0.52) break
      }
    }
    if (y <= pos) throw new Error('Cannot paginate report safely')
    cuts.push(y)
    pos = y
  }
  // Balance short final pages at question/section boundaries. Moving
  // the entire FAQ would overflow when it spans more than one page.
  const index = cuts.length - 2
  if (index > 0 && end - cuts[index]! < limit * 0.4) {
    const previous = cuts[index - 1]!
    const candidates = Array.from(root.querySelectorAll('#faq, #faq .question, #family'))
      .map(el => Math.floor(el.getBoundingClientRect().top - top))
      .filter(y => y > previous + limit * 0.38 && y < cuts[index]! && end - y <= limit &&
        !lines.some(([a, b]) => a < y && b > y))
      .sort((a, b) => Math.abs(2 * a - previous - end) - Math.abs(2 * b - previous - end))
    if (candidates.length) cuts[index] = candidates[0]!
  }
  return cuts
}

async function snapshot(article: HTMLElement) {
  const doc = article.ownerDocument
  for (let attempt = 0; attempt < 2; attempt++) {
    const width = article.clientWidth
    if (!width) throw new Error('Empty report')
    const limit = Math.floor(width * 1.4)
    const cuts = breaks(article, limit)
    const svg = await domToForeignObjectSvg(article, {
      font: false,
      style: { margin: '0' },
      backgroundColor: '#f8fafc',
    })
    await doc.fonts.ready
    // A late reflow can change a row boundary without changing the total
    // height. Recompute all cuts, including the bottom of the disclosure.
    const finalCuts = breaks(article, limit)
    if (
      width === article.clientWidth && cuts.length > 1 &&
      cuts.length === finalCuts.length && cuts.every((cut, i) => cut === finalCuts[i]) &&
      cuts[cuts.length - 1] === Math.ceil(article.getBoundingClientRect().height)
    ) return { width, cuts, svg }
  }
  throw new Error('Report layout changed during export')
}

export async function reportPdf(root: HTMLElement) {
  const frame = document.createElement('iframe')
  try {
    const article = await desktop(root, frame)
    const { width, cuts, svg } = await snapshot(article)
    const foreign = svg.querySelector('foreignObject')!
    foreign.setAttribute('height', String(cuts[cuts.length - 1]))
    const doc = await PDFDocument.create()
    const scale = 2
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    canvas.width = width * scale
    for (let i = 1; i < cuts.length; i++) {
      const start = cuts[i - 1]!,
        h = cuts[i]! - start
      canvas.height = h * scale
      svg.setAttribute('viewBox', '0 ' + start + ' ' + width + ' ' + h)
      svg.setAttribute('width', String(canvas.width))
      svg.setAttribute('height', String(canvas.height))
      const img = new Image()
      img.src =
        'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg))
      await img.decode()
      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0)
      const png = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Failed to render report')))),
      )
      const picture = await doc.embedPng(await png.arrayBuffer())
      const page = doc.addPage([595.28, 841.89])
      const drawnHeight = (h * 563.28) / width
      page.drawText(i + ' / ' + (cuts.length - 1), { x: 280, y: 11, size: 8 })
      page.drawImage(picture, { x: 16, y: 825.89 - drawnHeight, width: 563.28, height: drawnHeight })
    }
    return new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' })
  } finally {
    frame.remove()
  }
}
