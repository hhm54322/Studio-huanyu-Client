// Typesetting calibration ONLY. Supply the editable lines recovered by the
// master compiler. This bypasses report.ts and is NOT a patient acceptance test.
// Original design dimensions are not proportional to the printed amounts.
// Never ship this fixture with the site or infer a clinical price from a bar.
import { compose } from '../src/reportPdf/compose.mjs'
import fs from 'node:fs'
const [, , input, output] = process.argv
const copy = JSON.parse(fs.readFileSync(input, 'utf8'))
const data = {
  columns: [76, 112, 100, 164],
  wait: [56, 139, 259, 407],
  score: Number(copy[0][11]),
  shares: [26, 29, 33, 37].map((i) => parseFloat(copy[2][i]) / 100),
  radar: [5, 6, 7].map((c) => Array.from({ length: 5 }, (_, i) => Number(copy[10][c + 4 * i]))),
}
const lines = copy.flatMap((p, i) => p.map((value, j) => ({ page: i + 1, rows: [j], value })))
const master = fs.readFileSync(new URL('../src/reportPdf/stationery.pdf', import.meta.url))
fs.writeFileSync(output, await compose(master, lines, data))
