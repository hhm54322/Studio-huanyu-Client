// Crop unused optional components out of the stationery *before* drawing
// data. All coordinates are design points measured from the top left.
export function selectSlots(doc, page, n, data) {
  const { doctors: d, contacts, routeCount: routes, support, packages } = data
  const omit = []
  const skip = (top, bottom, left = 40, right = 553) => omit.push([left, top, right - left, bottom - top])
  // Two underlines in the source belong to a link in the original prose.
  if (n === 1) {
    skip(601, 603, 492, 516)
    skip(620, 623, 246, 331)
  }
  if (n === 3) for (let i = data.shares.length; i < 4; i++) skip(564 + 28.5 * i, 583 + 28.5 * i, 217, 233)
  if (n === 4 && data.columns.length < 4) skip(148, 368, [45, 173, 300, 425][data.columns.length])
  // Only omit the original chip on occupied rows. Skipped rows already
  // have a clip, and need no further clipping.
  if (n === 7 || n === 8) {
    const top = n === 7 ? [87.75,264,401.24,538.49] : [87,204,341.24,477.74]
    top.forEach((y,i) => {
      if (i + (n === 8 ? 4 : 0) < (routes ?? 8)) skip(y-1,y+21,108,171)
    })
  }
  if (n === 7) skip(125, 162, 64, 93)
  if (n === 7 && routes < 4) skip([40, 254, 391, 528][routes], 709)
  if (n === 8 && routes < 8) skip([40, 194, 331, 468][Math.max(routes - 4, 0)], 608)
  if (n === 8 && !data.wait.length) skip(769, 800)
  if (n === 9 && data.wait.length < 4) skip([40, 40, 62, 86][data.wait.length], 108)
  if (n === 10 && data.radar.length < 3) skip([607, 678, 713][data.radar.length], 773)
  if (n === 12 && d?.length === 0) skip(178, 802)
  if (d && n === 13 && d.length) {
    const x = [128, 215, 293, 372, 431][contacts[0]]
    if (x) skip(42, 71, x, 520)
    if (d.length > 1) {
      const right = [126, 205, 302, 418][contacts[1]]
      if (right) skip(677, 705, right, 480)
    }
  }
  if (d && n === 14 && d.length > 2) {
    const x = [127, 224, 330, 408][contacts[2]]
    if (x) skip(563, 590, x, 488)
  }
  if (n === 13 && d?.length < 3) skip(d.length === 1 ? 93 : 726, 802)
  if (n === 15 && !(d?.[0] >= 2) && d) skip(!d[0] ? 530 : 715, 802)
  if (n === 16 && d) {
    if (!(d[0] >= 2)) skip(40, 109)
    if (!(d[0] >= 3)) skip(110, 276)
    if (!(d[1] >= 2)) skip(!d[1] ? 280 : 450, 596)
    if (!d[2]) skip(600, 802)
  }
  if (n === 17 && support < 2) skip(!support ? 40 : 200, 343)
  if (n === 24 && packages < 2) skip(packages === 0 ? 175 : 503, 802)
  if (n === 25 && packages < 3) skip(packages < 2 ? 40 : 80, 395)
  // Each native PDF comment draws its own clickable disclosure arrow.
  if (n === 26 && data.answers?.length) skip(194, 462, 52, 62)
  if (!omit.length) return
  const h = page.getHeight(),
    w = page.getWidth()
  const masks = omit.map(
    ([x, y, width, height]) =>
      '0 0 ' + w + ' ' + h + ' re ' + x + ' ' + (h - y - height) + ' ' + width + ' ' + height + ' re W* n',
  )
  const ref = (s) => doc.context.register(doc.context.flateStream(s))
  page.node.wrapContentStreams(ref('q\n' + masks.join('\n') + '\n'), ref('Q\n'))
}
