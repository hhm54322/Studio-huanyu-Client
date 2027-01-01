import { PDFDocument, PDFString } from 'pdf-lib'
import { domToForeignObjectSvg } from 'modern-screenshot'
import { publicContacts } from '../data/publicContacts'
import { resolveLocale } from '../i18n/languages'
import { seoOrigin } from '../seo/metadata'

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
      'svg,img,tr,.card,.panel,.hospital,.question,.wait,.locked-entry,.cover,.packages,.bars,.info,.offer,.metrics,.partial-total,.overview,.upgrade-actions,.upgrade-actions > *,button',
    )
    .forEach((el) => add(el.getBoundingClientRect()))
  // Smaller units remain indivisible even when the enclosing preview
  // cannot fit and pagination falls back to the compact constraints.
  const keep = (start: Element, last: Element = start) => {
    const a = start.getBoundingClientRect(), b = last.getBoundingClientRect()
    if (b.bottom > a.top && b.bottom - a.top <= limit * 0.4)
      lines.push([Math.floor(a.top - top), Math.ceil(b.bottom - top)])
  }
  for (const item of root.querySelectorAll('.specialist li, .question, .fit, .info, .info p, .note, .timeline, .hospital .metric, a[data-contact-entry], a[href="#materials"]')) keep(item)
  const family = root.querySelector('#family')
  const disclosure = root.querySelector('.disclosure')
  if (family && disclosure) keep(family, disclosure)
  // A height allowance cannot account for wrapped headings or the space
  // above a card. Use the first visible text line in the next block. These
  // bounds must survive the compact pass for long tables and notices.
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const range = root.ownerDocument.createRange()
  while (walker.nextNode()) {
    if (!walker.currentNode.textContent?.trim()) continue
    range.selectNodeContents(walker.currentNode)
    for (const rect of Array.from(range.getClientRects())) {
      if (rect.height > 0) lines.push([Math.floor(rect.top - top), Math.ceil(rect.bottom - top)])
    }
  }
  for (const title of root.querySelectorAll('h2, h3, thead, .note > b:first-child, .info > b:first-child')) {
    const next = title.nextElementSibling
    const rect = title.getBoundingClientRect()
    if (!rect.height || !next) continue
    const content = root.ownerDocument.createTreeWalker(next, NodeFilter.SHOW_TEXT)
    let following: DOMRect | undefined
    while (content.nextNode()) {
      if (!content.currentNode.textContent?.trim()) continue
      range.selectNodeContents(content.currentNode)
      for (const box of range.getClientRects()) {
        if (!box.width || !box.height || box.top < rect.bottom) continue
        if (!following || box.top < following.top) following = box
      }
    }
    if (following && following.bottom - rect.top <= limit * 0.4)
      lines.push([Math.floor(rect.top - top), Math.ceil(following.bottom - top)])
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

// SVG can round a flex/grid or inline-block label's width down by a
// fraction of a pixel. A second line would then obscure the next row.
// Record actual one-line runs, including labels next to decorative icons.
// Only the serialized copy will suppress wrapping. Long text stays fluid.
function markSingleLines(article: HTMLElement) {
  const doc = article.ownerDocument
  const range = doc.createRange()
  const walker = doc.createTreeWalker(article, NodeFilter.SHOW_TEXT)
  const labels = new Set<HTMLElement>()
  while (walker.nextNode()) {
    const text = walker.currentNode
    const label = text.parentElement
    // Table cells share intrinsic column widths. Suppressing wrapping even
    // in a single cell redistributes the entire table in the SVG renderer.
    if (text.textContent?.trim() && label && !label.closest('svg,table')) labels.add(label)
  }
  for (const label of labels) {
    range.selectNodeContents(label)
    const boxes = Array.from(range.getClientRects()).filter(rect => rect.width && rect.height)
    // A small suffix, icon and larger number can share a baseline. Adjacent
    // lines can overlap at the edges, so test the middle of the shortest run.
    if (!boxes.length) continue
    const smallest = boxes.reduce((a, b) => a.height < b.height ? a : b)
    const y = smallest.top + smallest.height / 2
    label.toggleAttribute('data-pdf-single-line', boxes.every(r => r.top < y && r.bottom > y))
  }
}

// An extra wrap in SVG can spill out of a card or table, or move a link
// away from its PDF annotation. Keep the measured lines in those blocks.
function preserveMeasuredLines(source: NodeListOf<HTMLElement>, svg: SVGElement) {
  if (!source.length) return
  const range = source[0]!.ownerDocument.createRange()
  svg.querySelectorAll<HTMLElement>('[data-pdf-block]').forEach((block) => {
    const original = source[Number(block.dataset.pdfBlock)]
    if (!original) return
    if (block.localName === 'table') block.style.tableLayout = 'fixed'
    const from = original.ownerDocument.createTreeWalker(original, NodeFilter.SHOW_TEXT)
    const to = block.ownerDocument.createTreeWalker(block, NodeFilter.SHOW_TEXT)
    while (from.nextNode() && to.nextNode()) {
      const node = from.currentNode as Text
      const copy = to.currentNode as Text
      const cell = copy.parentElement
      if (!cell || !node.data.trim() || node.data !== copy.data) continue
      range.selectNodeContents(node)
      const boxes = Array.from(range.getClientRects()).filter(r => r.height && r.width)
      if (!boxes.length) continue
      // CSS normal collapses indentation and line feeds before layout.
      const collapse = (s: string) => s.replace(/[ \t\r\n\f]+/g, ' ')
      const parts: string[] = []
      let start = 0, bottom = boxes[0]!.bottom
      for (const box of boxes) {
        // Some scripts produce several text runs on the same baseline.
        if (box.bottom <= bottom + box.height / 2) continue
        let low = start + 1, high = node.length
        while (low < high) {
          const mid = (low + high) >>> 1
          range.setEnd(node, mid)
          if (range.getBoundingClientRect().bottom > bottom + box.height / 2) high = mid
          else low = mid + 1
        }
        parts.push(collapse(node.data.slice(start, low - 1)).trimEnd())
        start = low - 1
        bottom = box.bottom
      }
      parts.push(collapse(node.data.slice(start)))
      copy.data = parts.join('\n')
      cell.style.whiteSpace = 'pre'
    }
  })
}

async function snapshot(article: HTMLElement) {
  const doc = article.ownerDocument
  for (let attempt = 0; attempt < 2; attempt++) {
    const width = article.clientWidth
    if (!width) throw new Error('Empty report')
    const limit = Math.floor(width * 1.4)
    const cuts = breaks(article, limit)
    markSingleLines(article)
    // The SVG may omit hidden entries. Identify blocks on the print copy
    // before cloning so subsequent values keep their own line breaks.
    const blocks = article.querySelectorAll<HTMLElement>('table, .hospital .metric, .intro > div')
    blocks.forEach((block, index) => { block.dataset.pdfBlock = String(index) })
    const svg = await domToForeignObjectSvg(article, {
      font: false,
      style: { margin: '0' },
      backgroundColor: '#f8fafc',
    })
    preserveMeasuredLines(blocks, svg)
    for (const label of svg.querySelectorAll<HTMLElement>('[data-pdf-single-line]'))
      label.style.whiteSpace = 'nowrap'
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

const pageWidth = 595.28
const pageHeight = 841.89
const margin = 16
const imageWidth = pageWidth - 2 * margin
const imageTop = pageHeight - margin

// The page image has no interactive elements. Map only public report actions
// onto its final bounds. Never embed a session URL or an assigned phone number.
function addReportLinks(doc: PDFDocument, article: HTMLElement, width: number, cuts: number[]) {
  const pages = doc.getPages()
  const lang = resolveLocale(article.ownerDocument.documentElement.lang)
  const bounds = article.getBoundingClientRect()
  const scale = imageWidth / width
  const pageAt = (y: number) => cuts.findIndex((start, i) => y >= start && y < cuts[i + 1]!)
  const pdfY = (i: number, y: number) => imageTop - (y - cuts[i]!) * scale
  const materials = article.querySelector<HTMLElement>('#materials')
  const target = materials ? materials.getBoundingClientRect().top - bounds.top : -1
  const destination = pageAt(target)

  for (const link of article.querySelectorAll<HTMLAnchorElement>('a[data-contact-entry], a[href="#materials"]')) {
    const rect = link.getBoundingClientRect()
    if (!rect.width || !rect.height) continue
    const y = rect.top - bounds.top
    const index = pageAt(y + rect.height / 2)
    const page = pages[index]
    if (!page) continue
    const left = margin + (rect.left - bounds.left) * scale
    const top = pdfY(index, y)
    const annotation = {
      Type: 'Annot', Subtype: 'Link', Border: [0, 0, 0],
      Rect: [left, top - rect.height * scale, left + rect.width * scale, top],
    }
    const entry = link.dataset.contactEntry
    if (lang && (entry === 'report-result-top' || entry === 'report-result-body')) {
      const url = new URL(publicContacts.whatsappHref, seoOrigin)
      url.search = new URLSearchParams({
        src: 'site', page: 'patient-report', entry, lang, intent: 'report', contact_path: '/report',
      }).toString()
      page.node.addAnnot(doc.context.register(doc.context.obj({
        ...annotation, A: { S: 'URI', URI: PDFString.of(url.href) },
      })))
    } else if (link.getAttribute('href') === '#materials' && pages[destination]) {
      page.node.addAnnot(doc.context.register(doc.context.obj({
        ...annotation, Dest: [pages[destination].ref, 'XYZ', null, pdfY(destination, target), null],
      })))
    }
  }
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
      // In WebKit a scaled or translated SVG viewBox can leave positioned
      // HTML at document coordinates on every page. Move the entire HTML
      // viewport together, then scale only the canvas.
      foreign.setAttribute('y', String(-start))
      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + h)
      svg.setAttribute('width', String(width))
      svg.setAttribute('height', String(h))
      const img = new Image()
      img.src =
        'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg))
      await img.decode()
      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.scale(scale, scale)
      ctx.drawImage(img, 0, 0)
      const png = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Failed to render report')))),
      )
      const picture = await doc.embedPng(await png.arrayBuffer())
      const page = doc.addPage([pageWidth, pageHeight])
      const drawnHeight = (h * imageWidth) / width
      page.drawText(i + ' / ' + (cuts.length - 1), { x: 280, y: 11, size: 8 })
      page.drawImage(picture, { x: margin, y: imageTop - drawnHeight, width: imageWidth, height: drawnHeight })
    }
    addReportLinks(doc, article, width, cuts)
    return new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' })
  } finally {
    frame.remove()
  }
}
