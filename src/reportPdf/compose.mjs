import { selectSlots } from './slots.mjs'
import { PDFDocument, PDFName, PDFDict, PDFHexString } from 'pdf-lib'
import layout from './typography.json' with { type: 'json' }
import { glyph, extraAdvance, typeset, continuation } from './flow.mjs'
import { drawFigures } from './figures.mjs'

const name = PDFName.of
const fmt = (n) => Number(n.toFixed(5))
const hex = (n) => n.toString(16).padStart(2, '0')
// Each line carries styled tab stops in points. Text is supplied by the caller.
// Newly composed paragraphs specify a single style and their own origin.
export async function compose(master, fields, figures, details = []) {
  const { pages, notes } = typeset(fields)
  // Refer to the printed page, accounting for omitted optional sheets.
  const continued = continuation(
    [...notes, ...details].map(([page, text]) => [
      pages.slice(0, page).filter(p => p.length).length, text,
    ]),
    figures.locale,
  )
  const doc = await PDFDocument.load(master, { updateMetadata: false, parseSpeed: 500 })
  const template = [...doc.getPages()]
  for (const extraPage of continued) {
    template.push(doc.addPage([594.96, 841.92]))
    pages.push(extraPage)
  }
  const pool = template[0].node.Resources().lookup(name('Font'), PDFDict)
  let extra
  for (const [index, page] of template.entries()) {
    const frame = pages[index]
    // Preserve the opacity groups in the cover and upgrade panels.
    const faded =
      {
        1: { 0: 0.9, 3: 0.94, 4: 0.94 },
        20: { 3: 0.95, 4: 0.95, 5: 0.95, 6: 0.95, 9: 0.8, 19: 0.8 },
        21: { 32: 0.72, 33: 0.72, 29: 0.82 },
        27: { 24: 0.6 },
      }[index + 1] || {}
    if (index === 20) for (let i = 17; i <= 26; i++) faded[i] = 0.82
    page.node.normalize()
    selectSlots(doc, page, index + 1, figures)
    const resources = page.node.Resources()
    const fonts = doc.context.obj({})
    resources.set(name('Font'), fonts)
    const pieces = ['q', ...drawFigures(index + 1, figures, doc, page)]
    const h = page.getHeight()
    for (const photo of figures.portraits ?? []) {
      if (photo.page !== index + 1) continue
      const [, , left, baseline] = layout.pages[index][photo.row][0][0]
      const image = await doc.embedJpg(photo.data)
      const ref = page.node.newXObject('Locked', image.ref)
      pieces.push(`q 32 0 0 39 ${left - 5} ${h - baseline - 14} cm ${ref} Do Q`)
    }
    if (index >= layout.pages.length) {
      pieces.push('q 0.06 0.24 0.43 rg 52 774 491 2 re f 0.94 0.486 0.102 rg 52 774 38 2 re f Q')
    }
    // Redraw the treatment tags for the actual label length and wrapped
    // lines. A fixed short chip can cover only half of a longer method.
    if (index === 6 || index === 7) {
      const slots = index === 6 ? [11, 31, 46, 58] : [11, 21, 36, 48]
      for (const [i, id] of slots.entries()) {
        const item = frame[id]
        if (!item) continue
        const y = item.runs[0][3]
        const height = 19.25 + 18 * (item.lineCount - 1)
        const width = Math.min(68, item.lineWidth + 13.5)
        const color = i % 2 ? '.9333 .9569 .9843' : '.9294 .9686 .9451'
        const w = width, b = height
        pieces.push(`q 1 0 0 1 109.4983 ${h-y+12.75-height} cm ${color} rg
          8 0 m ${w-8} 0 l ${w} 0 ${w} 8 v ${w} ${b-8} l ${w} ${b} ${w-8} ${b} v
          8 ${b} l 0 ${b} 0 ${b-8} v 0 8 l 0 0 8 0 v h f Q`)
      }
    }
    // The design opens the first FAQ and collapses the rest. Keep each
    // other answer available via a native PDF comment beside its question.
    if (index === 25)
      figures.answers?.forEach((text, j) => {
        const y = h - layout.pages[index][6 + j][0][0][3]
        const arrow = doc.context.flateStream(
          '0.1216 0.1686 0.2235 rg 4 3.5 m 10.59 7.33 l 4 11.16 l h f',
          { Type: 'XObject', Subtype: 'Form', BBox: [0, 0, 15, 15], Resources: {} },
        )
        const comment = doc.context.obj({
          Type: 'Annot',
          Subtype: 'Text',
          Name: 'Comment',
          Rect: [50, y - 3.5, 65, y + 11.5],
          AP: { N: doc.context.register(arrow) },
          C: [0.1216, 0.1686, 0.2235],
          Open: false,
          Contents: PDFHexString.fromText(text),
        })
        page.node.addAnnot(doc.context.register(comment))
      })
    for (const [i, entry] of frame.entries()) {
      if (!entry) continue
      if (entry.uri) {
        const y = h - entry.runs[0][3]
        page.node.addAnnot(doc.context.register(doc.context.obj({
          Type: 'Annot', Subtype: 'Link', Rect: [52, y - 4, 543, y + 13], Border: [0, 0, 0],
          A: { S: 'URI', URI: PDFHexString.fromText(entry.uri) },
        })))
      }
      if (faded[i]) {
        const key = page.node.newExtGState('Alpha', doc.context.obj({ Type: 'ExtGState', ca: faded[i] }))
        pieces.push('q ' + key + ' gs')
      }
      const start = pieces.length
      const runs = entry.runs
      const chars = Array.from(entry.text)
      let col = 0,
        x,
        y,
        size,
        family,
        color
      for (let j = 0; j < chars.length; j++) {
        if (runs[col]?.[0] === j) {
          const [, style, left, baseline] = runs[col++]
          ;[family, size, color] = layout.styles[style]
          color = entry.ink ?? color
          size *= entry.scale || 1
          x = left
          y = h - baseline
          pieces.push(color.join(' ') + ' rg')
        }
        const ch = chars[j],
          g = glyph(family, ch)
        if (!g) {
          extra ??= await (await import('./fonts/extend.mjs')).extend(doc)
          const [ref, encoded, face] = await extra(ch)
          fonts.set(name(face), ref)
          pieces.push(`BT /${face} ${fmt(size)} Tf 1 0 0 1 ${fmt(x)} ${fmt(y)} Tm ${encoded} Tj ET`)
          x += size * extraAdvance(ch)
          continue
        }
        const [f, code, width] = g
        const ref = name('F' + f)
        if (!fonts.has(ref)) fonts.set(ref, pool.get(ref))
        pieces.push(`BT /F${f} ${fmt(size)} Tf 1 0 0 1 ${fmt(x)} ${fmt(y)} Tm <${hex(code)}> Tj ET`)
        x += width * size
      }
      if (faded[i]) {
        // Browser-generated PDFs composite the line as a transparency group.
        // Preserve that blending while retaining real font and text operators.
        const form = doc.context.flateStream(pieces.splice(start).join('\n'), {
          Type: 'XObject', Subtype: 'Form', BBox: [0, 0, page.getWidth(), h],
          Group: { Type: 'Group', S: 'Transparency', I: true },
          Resources: { Font: fonts },
        })
        const key = page.node.newXObject('Line', doc.context.register(form))
        pieces.push(key + ' Do Q')
      }
    }
    pieces.push('Q')
    const stream = doc.context.flateStream(pieces.join('\n'))
    page.node.addContentStream(doc.context.register(stream))
  }
  for (let i = template.length - 1; i >= 0; i--) if (!pages[i].length) doc.removePage(i)
  return doc.save({ objectsPerTick: 250 })
}
