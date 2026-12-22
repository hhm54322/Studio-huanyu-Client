import { PDFName, PDFRawStream, rgb } from 'pdf-lib'
const orange = rgb(0.9412, 0.4863, 0.102)
export function drawFigures(n, d, doc, page) {
  const h = page.getHeight()
  if (n === 1 && d.score > 0)
    page.drawRectangle({ x: 63, y: h - 447, width: (121.5 * d.score) / 100, height: 5.25, color: orange })
  if (n === 3) {
    let start = -Math.PI / 2
    const palette = [
      rgb(0.941, 0.486, 0.102),
      rgb(0.976, 0.722, 0.471),
      rgb(0.059, 0.239, 0.431),
      rgb(0.616, 0.722, 0.824),
    ]
    for (const [i, portion] of d.shares.entries()) {
      const a = 2 * Math.PI * portion,
        steps = Math.ceil(a * 64)
      if (!steps) continue
      const arc = (r, j) =>
        [Math.cos(start + (a * j) / steps) * r, Math.sin(start + (a * j) / steps) * r].join(' ')
      const points = Array.from({ length: steps + 1 }, (_, j) => arc(64.5, j)).concat(
        Array.from({ length: steps + 1 }, (_, j) => arc(45.75, steps - j)),
      )
      page.drawSvgPath('M' + points.join(' L') + ' Z', { x: 134.25, y: h - 633.75, color: palette[i] })
      start += a
    }
  }
  if (n === 10) {
    const cx = 298.86911,
      cy = h - 390.96738
    const axes = [
      [0, 170],
      [161.5, 52.4],
      [99.8, -137.1],
      [-99.8, -137.1],
      [-161.5, 52.4],
    ]
    d.radar.forEach((scores, i) => {
      const axis = (v) => Math.floor(Math.abs(v) + 0.5) * Math.sign(v) * 0.10327805
      const points = scores.map((s, j) =>
        s == null ? null : { x: axis(axes[j][0] * s), y: axis(axes[j][1] * s) },
      )
      const ink = [orange, rgb(0.7608, 0.2196, 0.1804), rgb(0.1176, 0.5412, 0.298)][i]
      if (points.every(Boolean))
        page.drawSvgPath('M' + points.map((p) => [p.x, -p.y].join(' ')).join(' L') + ' Z', {
          x: cx,
          y: cy,
          color: ink,
          opacity: i ? 0.1216 : 0.2,
        })
      for (let j = 0; j < 5; j++) {
        const a = points[j],
          b = points[(j + 1) % 5]
        if (!a) continue
        const start = { x: cx + a.x, y: cy + a.y }
        if (b)
          page.drawLine({
            start,
            end: { x: cx + b.x, y: cy + b.y },
            thickness: i ? 2.58 : 3.098,
            color: ink,
            dashArray: i === 1 ? [7.23, 4.13] : i ? [2.07, 5.16] : undefined,
          })
        if (!i || !b || !points[(j + 4) % 5]) page.drawCircle({ ...start, size: 4.647, color: ink })
      }
    })
  }
  const operations = []
  function bar(pattern, x, y, w, height, r) {
    if (w <= 0 || height <= 0) return
    // Some design gradients are tiling patterns. Extend the tile to avoid
    // starting a second gradient when a wait spans a wider interval.
    if (n === 9) {
      const entry = page.node
        .Resources()
        .lookup(PDFName.of('Pattern'))
        .lookup(PDFName.of('P' + pattern))
      if (entry instanceof PDFRawStream) {
        const matrix = entry.dict
          .lookup(PDFName.of('Matrix'))
          .asArray()
          .map((v) => v.asNumber())
        const tile = entry.dict.lookup(PDFName.of('BBox')).asArray()[2].asNumber()
        matrix[0] = Math.max(matrix[0], (x + w - matrix[4]) / tile)
        entry.dict.set(PDFName.of('Matrix'), doc.context.obj(matrix))
      }
    }
    const b = h - y - height,
      t = h - y,
      e = x + w
    const radius = Math.min(w / 2, height / 2, r)
    const path = [
      x + radius,
      b,
      'm',
      e - radius,
      b,
      'l',
      e,
      b,
      e,
      b + radius,
      'v',
      e,
      t - radius,
      'l',
      e,
      t,
      e - radius,
      t,
      'v',
      x + radius,
      t,
      'l',
      x,
      t,
      x,
      t - radius,
      'v',
      x,
      b + radius,
      'l',
      x,
      b,
      x + radius,
      b,
      'v h f',
    ]
    operations.push('q /Pattern cs /P' + pattern + ' scn ' + path.join(' ') + ' Q')
  }
  if (n === 4)
    d.columns.forEach((v, i) => {
      // Price bars share a baseline. Heights are in design CSS pixels.
      const height = v * 0.75
      bar(
        [568, 587, 595, 602][i],
        [51.75, 178.5, 305.25, 431.25][i],
        363.75 - height,
        [115.5, 116.25, 115.5, 115.5][i],
        height,
        6,
      )
    })
  if (n === 8 && d.wait.length) bar(763, 129, 774.75, d.wait[0] * 0.75, 14.25, 7)
  if (n === 9)
    d.wait.slice(1).forEach((v, i) => bar([772, 780, 784][i], 129, [41.25, 66, 90][i], v * 0.75, 14.25, 7))
  return operations
}
