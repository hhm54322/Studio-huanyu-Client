import layout from './typography.json' with { type: 'json' }

import widths from './fonts/widths.json' with { type: 'json' }
export const extraAdvance = (ch) => widths[ch] ?? 1
export const glyph = (family, ch) =>
  layout.fonts[family][ch] ||
  layout.fonts['NotoSansCJKsc-Regular'][ch] ||
  layout.fonts['NotoSansCJKsc-Bold'][ch] ||
  layout.fonts.NotoColorEmoji[ch] ||
  layout.fonts['NotoSansCJKsc-Black'][ch] ||
  layout.fonts.DejaVuSans[ch]
const measure = (ch, style) => {
  const [family, size] = layout.styles[style]
  return (glyph(family, ch)?.[2] ?? extraAdvance(ch)) * size
}

// Walk the editable text columns. A newline is a soft author-specified line
// boundary; text without line breaks flows across all lines of the field.
export function typeset(fields) {
  const pages = layout.pages.map((p) => Array(p.length).fill(null))
  const notes = []
  for (const { page, rows, value, width, align, left, dy = 0, ink, rich, leading, lines: lineCount } of fields) {
    if (!value) continue
    const dest = pages[page - 1]
    const source = layout.pages[page - 1]
    const available = Array.from(
      value
        .replace(/\r\n?/g, '\n')
        .replace(/\t/g, ' ')
        .replace(/[\uFE0E\uFE0F]/g, '')
        .trim(),
    )
    if (!available.length) continue
    const frames = rows.map((id) => source[id])
    // Reserve the complete card or table cell, independent of the sample length.
    if (lineCount) {
      const [[[, style, x, y]]] = frames[frames.length - 1]
      for (let i = 1; i <= lineCount - rows.length; i++)
        frames.push([[[0, style, x, y + i * leading]], x + width])
    }
    const limit = (x) => (width == null ? right - x : Math.min(width, 552 - x))
    const right = Math.max(...frames.map((r) => r[1]))
    let fitted
    for (let step = 0; step < 7; step++) {
      const scale = 1 - step * 0.05
      const lines = []
      let offset = 0
      for (const [tabs] of frames) {
        if (offset >= available.length) break
        const [, style, origin, y] = tabs[0]
        const x = left ?? origin
        const span = limit(x)
        let text = '',
          w = 0,
          runs = [],
          k = 0,
          active = style
        for (let j = 0; offset < available.length; j++) {
          const ch = available[offset]
          if (ch === '\n') {
            offset++
            if (!j) {
              j--
              continue
            }
            break
          }
          // Body lines can switch between emphasis, regular copy and pictograms.
          // Keep values in centered counters in a single consistent face.
          if (
            (!j ||
              width == null ||
              (!align &&
                (rich || rows.length > 1 ||
                  tabs[k]?.[1] === style ||
                  layout.styles[style][0] === 'NotoColorEmoji'))) &&
            tabs[k]?.[0] === j
          ) {
            const [, s, tracking, base] = tabs[k++]
            active = s
            if (j) w += Math.max(tracking, -measure(available[offset - 1], runs[runs.length - 1][1]) * 0.501)
            runs.push([j, s, x + w * scale, base + dy])
          }
          if (width && j && /[0-9A-Za-zÀ-ÿ$¥]/.test(ch) && !/[0-9A-Za-zÀ-ÿ$¥]/.test(available[offset - 1])) {
            let token = 0
            for (let t = offset; t < available.length && /[0-9A-Za-zÀ-ÿ,.%$¥]/.test(available[t]); t++)
              token += measure(available[t], active)
            if (token * scale <= span && (w + token) * scale > span + 0.08) break
          }
          const advance = measure(ch, active)
          const next = available[offset + 1]
          if (
            width &&
            j &&
            next &&
            /[，。？！：；、）》]/.test(next) &&
            (w + advance + measure(next, active)) * scale > span + 0.08
          )
            break
          if ((w + advance) * scale > span + 0.08 && j > 0) break
          text += ch
          w += advance
          offset++
        }
        if (!text) continue
        const shift = align === 'center' ? (span - w * scale) / 2 : align === 'end' ? span - w * scale : 0
        if (shift) for (const run of runs) run[2] += shift
        lines.push({ text, runs, scale, ink, lineWidth: w * scale })
      }
      fitted = lines
      if (offset === available.length) break
      if (step === 6) {
        const last = lines[lines.length - 1]
        const tag = '[' + (notes.length + 1) + ']'
        notes.push([page, tag + ' ' + value])
        const [, s, x, y] = last.runs[0]
        const span = limit(x)
        // Measure real glyph advances: a Latin word is much narrower than a row
        // of em squares. Keep the full value in its numbered continuation.
        const suffix = '…' + tag
        const prefix = Array.from(last.text)
        let used = Array.from(last.text + suffix).reduce((w, ch) => w + measure(ch, s), 0)
        while (prefix.length && used * scale > span) used -= measure(prefix.pop(), s)
        let copy = prefix.join('').trimEnd()
        const boundary = copy.lastIndexOf(' ')
        if (boundary >= copy.length * 0.6 && /[a-zÀ-ÿ]$/i.test(copy)) copy = copy.slice(0, boundary)
        last.text = copy + suffix
        last.runs = [[0, s, x, y]]
        last.scale = Math.min(scale, span / Array.from(last.text).reduce((w, c) => w + measure(c, s), 0))
      }
    }
    fitted[0].lineCount = fitted.length
    fitted[0].lineWidth = Math.max(...fitted.map(line => line.lineWidth))
    fitted.forEach((line, j) => {
      if (j >= rows.length) dest.push(line)
      else dest[rows[j]] = line
    })
  }
  return { pages: pages.map((p) => (p.some(Boolean) ? p : [])), notes }
}

// Only trusted published references receive clickable annotations.
// Page labels in the appendix refer to the actual printed page.
function reference(text) {
  const match = text.match(/https:\/\/[^\s]+$/)
  if (!match) return
  try {
    const url = new URL(match[0])
    if (!url.username && !url.password && !url.port &&
      ((url.hostname === 'ft.shdingzhidental.com' && /^\/zj-yczz\/(326|327|329)\.html$/.test(url.pathname) && !url.search && !url.hash) ||
       (['www.univadoc.com', 'univadoc.com', 'huanyumedical.com'].includes(url.hostname) && /^\/dental\/doctors\/(che-yinglin|wan-qiancheng|zheng-rui|huang-jianrong|li-teng|jiang-gang)$/.test(url.pathname) && url.search === '?lang=zh' && !url.hash) ||
       ['www.jiahui.com','casadental.com.sg','drjameswilson.co.uk','drstoute.com','www.bjcancer.org.cn','www.londonspine.com','en.z2hospital.com','qd3y.cn','summitks.com','osshealth.com','www.ramsayhealth.co.uk',
        'www.singhealth.com.sg','doi.org','hje.org.uk','scottishmedicines.org.uk','www.ahslyy.com.cn','english.pkuph.cn','muhn.edu.cn','www.spirehealthcare.com','www.nice.org.uk','www.newvictoria.co.uk','toothi.co.uk','www.moh.gov.sg'].includes(url.hostname) ||
      /(?:^|\.)(?:gov\.cn|edu\.cn|cicams\.ac\.cn|shca\.org\.cn|cancer\.gov|qst\.go\.jp|osaka-himak\.or\.jp)$/.test(url.hostname))) return url.href
  } catch { /* leave malformed URLs as plain text */ }
}

export function continuation(notes, locale) {
  const pages = []
  const zh = locale === 'zh'
  let y = 900
  const body = layout.styles.findIndex(
    ([font, size, c]) => font.endsWith('Regular') && size > 11 && size < 12 && c[0] < 0.15,
  )
  const heading = layout.styles.findIndex(([font, size]) => font.endsWith('Bold') && size > 11 && size < 14)
  const addPage = () => {
    const label = {
      zh: '分项说明与资料来源', en: 'Report details', id: 'Rincian laporan dan sumber',
      ms: 'Butiran laporan dan sumber', pt: 'Detalhes do relatório e fontes',
    }[locale] ?? 'Report details'
    pages.push([{ text: label + '   /   ' + (pages.length + 1), runs: [[0, heading, 52, 55]], ink: [0.06, 0.24, 0.43] }])
    y = 95
  }
  for (const [page, copy] of notes) {
    const uri = reference(copy)
    const display = uri ? copy.replace(/https:\/\/[^\s]+$/, (zh ? '点击查阅 ' : '') + new URL(uri).hostname) : copy
    const chars = Array.from(display.replace(/\s+/g, ' '))
    const lines = []
    while (chars.length) {
      let w = 0, i = 0
      while (i < chars.length && (w += measure(chars[i], body)) < 441) i++
      // A paragraph may continue on another page. Avoid splitting a Latin
      // word, amount or continuation label at the right margin.
      if (i < chars.length && !zh) {
        const boundary = chars.lastIndexOf(' ', i)
        if (boundary > 0) i = boundary
      }
      lines.push(chars.splice(0, Math.max(1, i)).join('').trimEnd())
      while (chars[0] === ' ') chars.shift()
    }
    if (y > 770 || (lines.length <= 34 && y + (lines.length - 1) * 20 > 770)) addPage()
    for (const [i, text] of lines.entries()) {
      if (y > 770) addPage()
      const sheet = pages.at(-1)
      if (!i) sheet.push({ text: (zh ? '第' + page + '页' : ({id:'hlm. ',ms:'ms. ',pt:'p. '}[locale] ?? 'p.') + page), runs: [[0, body, 52, y]], ink: [0.76, 0.32, 0.05], scale: 0.85 })
      sheet.push({ text, runs: [[0, body, 100, y]], uri, ink: uri ? [0.06, 0.29, 0.49] : undefined })
      y += 20
    }
    y += 12
  }
  return pages
}
