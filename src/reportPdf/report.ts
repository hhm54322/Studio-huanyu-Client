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
  const wrapper = root.parentElement!.cloneNode(false) as HTMLElement
  const article = root.cloneNode(true) as HTMLElement
  // Only change the detached snapshot. Export every answer and every public
  // preview, regardless of accordion state or the selected carousel slide.
  for (const answer of article.querySelectorAll<HTMLElement>('#faq .question p, [data-report-preview]'))
    answer.style.removeProperty('display')
  for (const control of article.querySelectorAll('#faq button span, #specialists .dots'))
    control.remove()
  wrapper.append(article)
  doc.body.append(wrapper)
  await Promise.all(ready)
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
  const faq = root.querySelector('#faq')
  if (faq && cuts.length > 2 && end - cuts[cuts.length - 2]! < limit * 0.4) {
    const y = Math.floor(faq.getBoundingClientRect().top - top)
    if (y > cuts[cuts.length - 3]! + limit * 0.38 && y < cuts[cuts.length - 2]! && end - y <= limit)
      cuts[cuts.length - 2] = y
  }
  return cuts
}

export async function reportPdf(root: HTMLElement) {
  const frame = document.createElement('iframe')
  try {
    const article = await desktop(root, frame)
    await Promise.all(Array.from(article.querySelectorAll('img'), (img) => img.decode()))
    await article.ownerDocument.fonts.ready
    const width = article.clientWidth
    const cuts = breaks(article, Math.floor(width * 1.4))
    const svg = await domToForeignObjectSvg(article, {
      font: false,
      style: { margin: '0' },
      backgroundColor: '#f8fafc',
    })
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
