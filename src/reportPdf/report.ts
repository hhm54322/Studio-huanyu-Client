import { countrySamples } from '@/services/reportSamples'
import type { GeneratedReport } from '@/services/reportSubmissions'
import type { AningReport } from '@/services/aning'
import { sum, mid, type Range } from '@/utils/aning'
import { comparisons, familyNotes } from '@/data/freeReportCopy'
import { publicContacts } from '@/data/publicContacts'
import { translateSiteCopy } from '@/i18n/siteCopy'
import masterUrl from './stationery.pdf?url'
import { compose } from './compose.mjs'

type Route = AningReport['world']['routes'][number]
type Field = {
  page: number
  rows: number[]
  value: string
  width?: number
  rich?: boolean
  align?: string
  left?: number
  dy?: number
  ink?: number[]
  leading?: number
  lines?: number
}
type Context = {
  report: GeneratedReport
  patient: string
  locale: string
  date: string
  alert?: string
  choices: Route[]
  radar: Route[]
  waits: Route[]
  qa: string[][]
  flow: string[]
  steps: string[]
  labels: string[]
  metrics: (string | undefined)[][]
}
const icons = Array.from('💰🌏📊🏥👨🗓🔍📦💬🤝')
const headings = [
  '一、来华治疗要花多少钱',
  '二、在世界各地治，分别要多少钱',
  '三、一张图看懂各国差别',
  '四、建议去的医院',
  '五、会由哪些医生给你看',
  '六、从现在到治疗的四个步骤',
  '七、免费初步评估和专业版报告，差在哪',
  '八、三种服务包',
  '九、你可能想问的',
  '十、想对陪伴你的家人说几句',
]
const sequence = (start: number, end: number) => Array.from({ length: end - start + 1 }, (_, i) => start + i)

// Each field owns one or more baselines of the design. Multiple columns are
// interleaved in visual reading order. Content always comes from this report.
export function documentFields(c: Context) {
  const { report: r, patient, locale, date, radar, choices, waits } = c
  const { budget: b, world: w, team: t, rate } = r.aning!
  const tx = (s: string) => translateSiteCopy(s, locale)
  const zh = locale === 'zh'
  const dash = '—'
  const fields: Field[] = [],
    details: [number, string][] = []
  function put(
    page: number,
    rows: number | number[],
    value?: string | number,
    width?: number,
    options: Partial<Field> = {},
  ) {
    if (value != null && value !== '')
      fields.push({
        page,
        rows: Array.isArray(rows) ? rows : [rows],
        value: String(value),
        width,
        ...options,
      })
  }
  const group = (
    page: number,
    slots: (number | number[])[],
    values: (string | number | undefined)[],
    width?: number,
  ) => slots.forEach((s, i) => put(page, s, values[i], width))
  const notes = (p: number, ...parts: (string | undefined)[]) => {
    const line = parts.filter(Boolean).join(' · ')
    if (line) details.push([p, line])
  }
  const money = (v: Range, unit = 'CNY') => {
    const prefix = { CNY: '¥', USD: '$', JPY: 'JP¥', SGD: 'S$' }[unit] || unit + ' '
    return v ? [...new Set(v.map((n) => prefix + Math.round(n).toLocaleString('en-US')))].join('‒') : dash
  }
  const centered = (x: number, width: number) => ({ align: 'center', left: x - width / 2 })
  const usd = (v: Range) => (v ? money([v[0] / rate, v[1] / rate], 'USD') : dash)
  const medical = sum(b.medical),
    living = sum(b.living)
  const compact = (v: Range) =>
    !v
      ? dash
      : locale === 'zh' && v[0] >= 10000
        ? '¥' + v.map((n) => +(n / 10000).toFixed(2)).join('–') + '万'
        : money(v)
  const flag = (country: string) => {
    // The supplied emoji font uses private-use glyphs for regional pairs.
    const countries: Record<string, string> = { 中国: '󾓭', 美国: '󾓦', 日本: '󾓥', 新加坡: '🇸' }
    return countries[country] || ''
  }
  const label = (route: Route) => [route.country, route.method].filter(Boolean).join(' · ')
  ;[3, 6, 10, 12, 15, 18, 22, 24, 26, 27].forEach((p, i) => {
    put(p, 0, icons[i], 20)
    const heading = p === 12 && t.hospitals.length === 3 ? '四、建议去这三家医院' : headings[i]
    put(p, 1, zh && p === 22 ? '七、免费初步评估 和 专业版报告，差在哪' : tx(heading), locale === 'zh' ? undefined : p === 18 ? 275 : 430)
  })
  // The Chinese headings reserve a short, lower-contrast caption column.
  // Wider translated headings use the whole line.
  if (locale === 'zh') {
    put(3, 2, tx('你最关心的问题，放在最前面'))
    put(6, 2, tx('费用 · 技术 · 等待时间 · 疗效'))
    put(10, 2, tx('分数越高，对你越有利'))
    put(22, 2, tx('同一份病情，两种详细程度'))
    put(24, 2, tx('价格和服务范围以正式报价为准'))
    put(26, 2, tx('点开看你关心的问题'))
    put(27, 2, tx('这场仗是全家一起打的'))
  }
  const colon = locale === 'zh' ? '：' : ': '
  const condition = (r.disease || b.disease).split(/[（(；;，,。]/)[0].trim()
  const title = tx('你的来华就医评估报告已经准备好了')
  // Generated disease may contain a full history. Never splice an entire
  // paragraph into the title; the case field retains it with a continuation.
  const reportTitle =
    condition.length > (zh ? 14 : 40) || /[。；]/.test(condition)
      ? title
      : zh
        ? title.replace(/^你的/, (prefix) => prefix + condition)
        : condition + ' · ' + title
  const issued = new Date(r.generatedAt || r.date)
  const longDate =
    locale === 'zh' && Number.isFinite(issued.getTime())
      ? issued.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
      : date
  put(1, 0, tx('寰宇云医 · 你的专属就医评估'), 490)
  put(1, 1, tx('你好') + (locale === 'zh' ? '，' : ', ') + patient + (locale === 'zh' ? '。' : '.'), 490)
  put(1, 2, reportTitle, 490)
  const overview = tx(
    '我们把"能不能来、要花多少钱、去哪家医院、看哪位医生、大概要多久"这五件事，一次性给你讲清楚。你可以慢慢看，有任何一处看不明白，随时问我们。',
  )
  put(1, [3, 4], c.alert || overview, c.alert || locale !== 'zh' ? 490 : undefined)
  const shortCase = zh && b.disease.length > 15 && condition && condition.length <= 14
  put(1, 5, tx('病例') + colon + (shortCase ? condition : b.disease), 152)
  if (shortCase) notes(1, tx('病例'), b.disease)
  put(1, 6, tx('患者代号') + colon + patient, 66)
  put(1, 7, tx('报告编号') + colon + r.id, 155)
  put(1, 8, '📄 ' + tx('看完想算准自己的费用？把病历发给我们') + ' →', 197)
  put(1, 9, tx('出具日期') + colon + longDate, 118)
  put(
    1,
    10,
    locale === 'zh'
      ? tx('汇率参考') + colon + '1 ' + tx('美元') + ' ≈ ' + rate + ' ' + tx('元')
      : '1 USD ≈ ' + rate + ' CNY',
    115,
  )
  put(1, 11, b.score ?? dash, 104, centered(124, 104))
  put(1, 12, tx('阿宁对你说'), 270)
  const message = b.message.trim().split(/\n+/)
  if (message.length > 1) {
    put(1, [13, 15], message[0], 295)
    put(1, [18, 19, 20, 21, 22], message.slice(1).join(' '), 295)
  } else put(1, [13, 15, 18, 19, 20, 21, 22], b.message, 292)
  put(1, 14, locale === 'zh' ? '/ 100 ' + tx('分') : '/ 100', 44)
  put(
    1,
    [16, 17],
    tx('来华就医可行性评分'),
    locale === 'zh' ? undefined : 106,
    locale === 'zh' ? {} : centered(124, 106),
  )
  put(1, sequence(23, 26), '🎯 ' + b.next, 269)
  put(1, sequence(27, 30), '📌 ' + b.uncertainty, 269)
  c.metrics.forEach(([key, val, hint], i) => {
    const start = [0, 1, 6, 7][i]
    const center = i % 2 ? 425 : 171

    const text = (i ? val : medical ? compact(medical) : val) || dash
    // Qualifiers belong to the value. Never extract the first duration from
    // a paragraph that may describe several treatment options or time spans.
    const lengthy = i > 0 && text.length > 18
    put(2, start, key, 208, centered(center, 208))
    put(2, start + 2, lengthy ? text.split(/[，。；,;]/)[0] + '…' : text, 210, centered(center, 210))
    put(2, start + 4, lengthy ? text : hint, 218, centered(center, 218))
  })
  put(
    3,
    [3, 4],
    b.planComparison || tx('以下为模型估算，供规划使用。治疗方案需经医生评估，最终金额以医院账单为准。'),
    465,
  )
  put(3, 5, zh && b.alternative ? '先搞懂这两种治疗' : tx('方案'), 420)
  put(3, [6, 7], '🟢 ' + [b.standard, b.standardDescription].filter(Boolean).join(colon), 457)
  put(3, [8, 9], '🔵 ' + [b.alternative, b.alternativeDescription].filter(Boolean).join(colon), 457)
  put(3, 11, '✅ ' + tx('常规方案') + ' · ' + b.standard, 204)
  put(3, 10, '🔵 ' + (zh ? b.alternative + '（如需，需先评估）' : tx('备选方案') + ' · ' + b.alternative), 204)
  const rangeLines = (range: Range) =>
    range ? range.map((n) => '¥' + Math.round(n).toLocaleString('en-US')).join(' ‒\n') : dash
  group(
    3,
    [
      [13, 15],
      [12, 14],
    ],
    [rangeLines(medical), rangeLines(b.alternativeCny)],
    202,
  )
  const dollars = (v: Range) => zh && v
    ? '约 ' + v.map(n => Math.round(n / rate).toLocaleString('en-US')).join(' ‒ ') + ' 美元'
    : usd(v)
  group(3, [17, 16], [
    [dollars(medical), zh && b.stay && b.stay.length < 16 ? '在华停留 ' + b.stay.replace(/\s*‒\s*/g, '‒') : ''].filter(Boolean).join(' | '),
    dollars(b.alternativeCny),
  ], 203)
  group(
    3,
    [
      [19, 21, 23],
      [18, 20, 22],
    ],
    [b.standardNote, b.alternativeNote],
    204,
  )
  const sorted = [...b.medical].sort((x, y) => mid(y.cny) - mid(x.cny))
  const parts = sorted.length <= 4 ? sorted : [
    ...sorted.slice(0, 3),
    { item: tx('其他'), cny: sum(sorted.slice(3)), note: sorted.slice(3).map(line => line.item).join(' · ') },
  ]
  const shares = mid(medical) > 0 ? parts.map((x) => mid(x.cny) / mid(medical)) : []
  const chartRange = (v: Range, total = false) => {
    if (!zh || !v || v[0] < 1000) return compact(v)
    if (v[0] === v[1]) return money(v)
    const range = v.map(n => (n / 10000).toFixed(n < 10000 ? 2 : 1))
    if (range[0] === range[1]) return money(v)
    return '¥' + range.join(total ? ' ‒ ' : '‒') + (total ? ' 万' : '万')
  }
  parts.forEach((l, i) => {
    const j = [24, 27, 31, 35][i]
    put(3, j, ('chartLabel' in l && l.chartLabel) || l.item, 164)
    put(3, j + 1, chartRange(l.cny), 86, { left: 406, align: 'end' })
    if (shares.length) put(3, j + 2, Math.round(100 * shares[i]) + '%', 20)
  })
  put(3, 30, chartRange(medical, true), 86)
  put(3, 34, zh ? '预计总花费' : tx('医疗费用构成'), 60)
  put(3, 38, tx('在华生活'), 170)
  put(3, 39, chartRange(living), 86, { left: 406, align: 'end' })
  put(3, 40, tx('另计'), 24)
  put(4, [0, 2], b.costAdvice, 430.5)
  put(4, 1, tx('阿宁'), 21)
  put(4, 3, zh && choices.length === 4 ? '同一个病，四种选择，差多少钱' : tx('同一个病，不同选择，差多少钱'), 450)
  // All amounts share one scale. Keep each bar below the country caption.
  const factor = Math.min(...choices.map((x, i) => [76, 112, 100, 164][i] / Math.max(1, mid(x.usd))))
  const columns = choices.map((r, i) => {
    const [icon, method, country, price] = [
      [10, 16, 17, 20],
      [6, 11, 14, 18],
      [9, 12, 15, 19],
      [4, 5, 8, 13],
    ][i]
    put(4, icon, i >= 2 ? flag(r.country) || '🌏' : ['🎯', '⚛'][i], 24)
    const center = [109.583, 236.5198, 362.69975, 488.88445][i]
    const shortMethod = r.method.replace(/^含[^·]{1,15}示例\s*·\s*/, '')
    const display = zh && shortMethod === 'IMRT' ? '调强放疗 IMRT'
      : zh && shortMethod === '质子' ? '质子治疗' : shortMethod.replace(/([一-鿿])\/(?=[一-鿿])/g, '$1 / ')
    put(4, method, display, 108, centered(center, 108))
    put(4, country, r.country, 106, centered(center, 106))
    const height = mid(r.usd) * factor
    const cny = r.currency === 'CNY' && r.local ? r.local : r.usd ? [r.usd[0] * rate, r.usd[1] * rate] as Range : null
    const caption = zh && cny && cny[0] >= 10000
      ? (r.currency === 'CNY' ? '¥' : '约¥') + cny.map(n => Math.round(n / 10000)).join('‒') + '万'
      : money(r.usd, 'USD')
    // Keep the label inside the data bar, or above it for a short/absent bar.
    const bottom = 363.75
    const labelY = height >= 37 ? bottom - height * 0.75 + 21.745 : bottom - height * 0.75 - 4
    put(4, price, caption, 106, {
      dy: labelY - [329.2434, 301.4941, 310.4939, 262.4949][i],
      ...centered(center, 106),
      ink: height < 37 ? [0.059, 0.239, 0.431] : [1, 1, 1],
    })
    return height
  })
  if (choices.length) put(4, 7, tx('常规方案'), 54, centered(109, 54))
  const caption = '柱子高低按各方案费用中点值的比例画，只用来让你直观感受差距。贵的不一定更适合你—这种治疗要不要做，还得看病情和检查结果，由医生评估后决定。'
  put(4, [21, 22], zh ? caption : tx('费用图按区间中点绘制。没有报价的项目留空，生活费不计入治疗费。'), zh ? 495.4 : 492)
  put(5, 0, tx('这笔钱具体花在哪里'), 455)
  group(5, [1, 2, 3, 4, 5], ['类别', '项目', '人民币', '美元', '说明'].map(tx))
  put(5, [6, 12], '🏥 ' + tx('治疗本身'), 53)
  put(5, [36, 42], '🏠 ' + tx('在华生活'), 53)
  const priceRows = [
    [[8, 13], 9, [7, 11], [10, 14]],
    [[16, 20], 17, [15, 19], [18, 21]],
    [[23, 27], 24, [22, 26], [25, 28]],
    [[30, 34], 31, [29, 33], [32, 35]],
    [[38, 43], 39, [37, 41], 40],
    [45, 46, 44, 47],
    [49, 50, 48, 51],
    [53, 54, 52, 55],
  ]
  // Keep the largest items and a complete subtotal in view. Give every
  // item in the grouped row a separate amount in the detailed appendix.
  const medicalRows = b.medical.length > 4 ? parts : b.medical
  if (b.medical.length > 4) {
    sorted.slice(3).forEach(line => notes(5, tx('其他'), line.item, money(line.cny), usd(line.cny), line.note))
  }
  ;[medicalRows, b.living].forEach((lines, j) =>
    lines.forEach((line, i) => {
      const cells = priceRows[i + j * 4]
      const values = [
        line.item,
        money(line.cny).replace('‒', ' ‒ '),
        usd(line.cny).replace('‒', Array.isArray(cells?.[2]) ? ' ‒\n' : ' ‒ '),
        line.note,
      ]
      if (i >= 4) {
        notes(5, ...values)
        return
      }
      cells.forEach((slot, k) =>
        put(
          5,
          slot,
          values[k],
          [115, 107, 68, 84][k],
          k === 3 && i < 4 && j === 0 ? {} : k === 3 && i === 0 ? { lines: 2, leading: 16 } : {},
        ),
      )
    }),
  )
  put(5, 56, zh ? '合计预估' : tx('治疗费用合计'), 155)
  put(5, [57, 60], rangeLines(medical), 109)
  put(5, [58, 61], usd(medical).replace('‒', ' ‒\n'), 64)
  put(5, 59, tx('生活费用另计'), 78)
  put(5, 62, '💡 ' + tx(b.reminders.length === 3 ? '关于价格，有三句话要提醒你' : '关于价格的提醒'), 430)
  // Prioritise totals and scope on the main sheet. Preserve all conditional
  // estimates and references, with score details pointing to the cover.
  const reminders = [...b.reminders].sort((a, b) =>
    Number(/^按条件另计|^Conditional extra/.test(a)) - Number(/^按条件另计|^Conditional extra/.test(b)))
  reminders.forEach((s, i) => (i < 3 ? put(5, [63 + i * 2, 64 + i * 2], s, 458)
    : notes(/^可行性评分由模型|^Model feasibility score/.test(s) ? 1 : 5, s)))
  put(
    6,
    [3, 4],
    tx('按国家与治疗方式比较自费医疗预算，不含机票和住宿。各地收治条件和统计范围可能不同。'),
    460,
  )
  for (const p of [7, 8])
    group(p, sequence(0, 5), ['国家', '治疗方式', '费用', '技术特点', '多久能开始治', '疗效数据'].map(tx))
  const routes = [
    [[6, 12], 11, 7, 16, [8, 13, 18, 22, 24, 26], [9, 14, 19, 23, 25], [10, 15, 20]],
    [null, 31, 27, 35, [28, 32, 36, 39], [29, 33, 37], [30, 34, 38, 40]],
    [[41, 47], 46, 42, 51, [43, 48], [44, 49], [45, 50, 52, 53]],
    [null, 58, 54, 62, [55, 59, 63], [56, 60], [57, 61]],
    [[6, 12], 11, 7, 16, [8, 13], [9, 14], [10, 15]],
    [null, 21, 17, 25, [18, 22, 26, 29], [19, 23, 27], [20, 24, 28, 30]],
    [[31, 37], 36, 32, 41, [33, 38, 42, 43], [34, 39], [35, 40]],
    [null, 48, 44, 52, [45, 49, 53, 54], [46, 50], [47, 51]],
  ]
  const foreignCurrency = (usd: [number, number]) => {
    const range: [number, number] = [usd[0] * rate, usd[1] * rate]
    return zh && range[0] >= 100000
      ? range.map(n => '¥' + Math.round(n / 10000) + '万').join('‒')
      : money(range)
  }
  w.routes.forEach((route, i) => {
    const converted =
      route.usd && route.currency === 'USD'
        ? foreignCurrency(route.usd)
        : route.local && route.usd
          ? money(route.usd, 'USD')
          : ''
    const values = [
      [flag(route.country), route.country].filter(Boolean).join(' '),
      // The first two routes have a full plan description on page 3.
      // Only contract an explicit acronym, never infer one from the disease.
      i < 2 && (i === 0 ? b.standard : b.alternative) === route.method
        ? route.method.match(/[（(]([A-Z]{2,6})[）)]$/)?.[1] || route.method
        : route.method,
      route.local ? money(route.local, route.currency) : money(route.usd, 'USD'),
      converted ? (locale === 'zh' ? tx('约') + ' ' : '≈ ') + converted : '',
      route.tech,
      route.wait,
      route.outcome,
    ]
    if (i >= 8) {
      notes(8, ...values)
      return
    }
    if (i % 2 && w.routes[i - 1].country !== route.country) {
      values[1] = route.country + ' · ' + route.method
    }
    routes[i].forEach((slot, k) => {
      if (slot === null) return
      const paragraph = k >= 4
      put(
        i < 4 ? 7 : 8,
        slot,
        values[k],
        [35, 59, 109, 109, 54, 65, 80][k],
        paragraph
          ? { lines: [8, 6, 6, 8, 5, 6, 6, 6][i], leading: 19.5 }
          : k === 1
            ? { lines: 4, leading: 18 }
            : {},
      )
    })
  })
  if (w.warning) put(8, [55, 56, 57, 58], '⚠ ' + w.warning.replace(/^⚠️?\s*/u, ''), 458)
  put(8, 59, tx('把"要等多久"单独拉出来看'), 455)
  const maxDays = Math.max(1, ...waits.slice(0, 4).map((x) => mid(x.days)))
  const wait = waits.slice(0, 4).map((r, i) => {
    const p = i ? 9 : 8
    put(p, i ? (i - 1) * 3 : 61, [flag(r.country), r.country].filter(Boolean).join(' '), 69)
    let duration = r.days ? r.days.join('–') + ' ' + tx('天') : dash
    if (zh && r.days) {
      const days = r.days
      if (days[0] >= 30 && days.every(d => d % 30 === 0)) duration = '约 ' + days.map(d => d / 30).join('‒') + ' 个月'
      else if (days[0] >= 7 && days.every(d => d % 7 === 0)) duration = '约 ' + days.map(d => d / 7).join('‒') + ' 周'
    }
    put(p, i ? (i - 1) * 3 + 2 : 60, duration, 66, {
      left: 481,
      align: 'end',
    })
    // Keep one tenth of the track free, as in the design. Use the same
    // days-to-points scale for every country. Label only distinct ranks.
    const length = (mid(r.days) / maxDays) * 407
    if (zh && waits.length === 4 && waits.every(x => x.days) && new Set(waits.map(x => mid(x.days))).size === 4) {
      const tag = ['快', '较快', '中等', '慢'][i]
      const width = tag.length * 9
      if (length * 0.75 > width + 12) put(p, i ? (i - 1) * 3 + 1 : 62, tag, width, { left: 129 + length * 0.75 - width - 7 })
    }
    return length
  })
  put(
    9,
    [9, 10],
    w.waitSummary || tx('条子越短，等得越短。上面是参考范围，个案差别很大，以医院书面答复为准。'),
    490,
  )
  const disclaimer = tx(
    '模型参考分，满分 10 分。缺少依据的维度留空，不连接成面。分数不代表医院排名或个人疗效。',
  )
  put(
    10,
    [3, 4],
    tx(
      '我们从费用、技术、速度、疗效、就医体验五个角度打了分，你可以直接看图比较。评分是相对参考，不代表绝对的医疗水平排名。',
    ),
    locale === 'zh' ? undefined : 455,
  )
  put(11, 0, tx('维度'), 83)
  // The radar has a short single-line caption at each vertex. Keep the
  // same labels on the following score table and never truncate the axis.
  const axes: Record<string, string[]> = {
    en: ['Value', 'Expertise', 'Speed', 'Outcomes', 'Experience'],
    id: ['Biaya', 'Keahlian', 'Kecepatan', 'Hasil terapi', 'Pengalaman'],
    ms: ['Kos', 'Kepakaran', 'Kelajuan', 'Hasil rawatan', 'Pengalaman'],
    pt: ['Custo-benefício', 'Tecnologia', 'Rapidez', 'Resultados', 'Experiência'],
  }
  ;['费用划算', '技术实力', '看病速度', '疗效数据', '就医体验'].forEach((s, i) => {
    const title = axes[locale]?.[i] ?? tx(s)
    const id = [5, 7, 9, 8, 6][i]!
    put(10, id, title, zh ? 82 : 102, zh ? {} : centered([299, 495, 423, 175, 103][i]!, 102))
    put(11, 4 + 4 * i, title, 96)
  })
  radar.forEach((r, i) => {
    put(10, 10 + i, label(r), 460)
    put(11, 1 + i, label(r), 106)
    r.scores.forEach((s, j) => put(11, 5 + 4 * j + i, s ?? dash, 95))
  })
  const groups = radar.map(route => countrySamples(r.aning?.pricing?.studySamples, route.country))
  if (groups.some(group => group.length)) {
    const heading = tx('研究病例数')
    put(11, 24, [heading, ...groups.map((group,i) =>
      radar[i].country + ' ' + (group.map(sample => sample.count).join(' / ') || dash))].join(' · '), 490)
    notes(11, disclaimer, tx('人数按研究分组列出，点击查看原文。不同年份和治疗方式的样本不代表全国收治量，也不能用于疗效排名。'))
    groups.forEach((group,i) => group.forEach(sample =>
      notes(11, radar[i].country, sample.method, sample.period, String(sample.count), sample.url)))
  } else put(11, 24, disclaimer, 490)
  put(11, 25, '📖 ' + tx(w.interpretation.length === 3 ? '这图怎么看，我帮你总结成三句' : '维度'), 450)
  group(11, [26, 27, [28, 29]], w.interpretation, 460)
  const hospitals = t.hospitals
  put(12, [3, 4], t.selection, 462)
  const infoLabels = ['医院情况', '治疗技术', '会诊方式', '国际患者服务', '最适合'].map(tx)
  hospitals.forEach((h, i) => {
    if (i >= 3) {
      notes(
        14,
        h.name,
        h.level,
        h.volume,
        h.wait,
        h.fee,
        h.city,
        h.profile,
        h.tech,
        h.mdt,
        h.international,
        h.fit,
        h.reason,
      )
      h.doctors.forEach((d) => notes(14, h.name, d.role, d.department, d.duty, d.why))
      return
    }
    const p = 12 + i
    const offset = [9, 10, 0][i]
    const [titlePage, name, level] = [
      [12, 5, 7],
      [13, 6, 8],
      [13, 37, 38],
    ][i]
    put(titlePage, name, h.name, [144, 150, 156][i])
    put(titlePage, level, h.level, 91)
    if (h.highlight) put(titlePage, [6, 7, 40][i], (i === 2 ? '' : '👍 ') + h.highlight, i === 2 ? 105 : 129)
    ;[h.volumeLabel || '病例量或机构定位', '从接诊到开始治疗', h.feeLabel || '费用或转诊', '所在城市'].forEach((label, j) => {
      const box = centered(j % 2 ? 416.24 : 181.5, 208)
      put(p, offset + [0, 1, 4, 5][j], tx(label), 208, box)
      put(p, offset + [2, 3, 6, 7][j], [h.volume, h.wait, h.fee, h.city][j], 208, box)
    })
    put(titlePage, [8, 9, 39][i], h.serviceLabel || h.city, 67)
    put(p, offset + 8, '🏥 ' + infoLabels[0], 420)
    const slots = [
      [sequence(18, 21), [22, 23], [24, 25], [26, 27], 28],
      [
        [19, 20],
        [21, 22],
        [23, 24],
        [25, 26],
        [27, 28],
      ],
      [
        [9, 10],
        [11, 12],
        [13, 14],
        [15, 16],
        [17, 18],
      ],
    ][i]
    group(
      p,
      slots,
      [
        h.profile,
        ...[h.tech, h.mdt, h.international, h.fit].map(
          (s, j) => ['🔬', '👨', '🌏', '🧑'][j] + ' ' + infoLabels[j + 1] + colon + s,
        ),
      ],
      430,
    )
    const reason = /^.{1,18}[：:]/.test(h.reason) ? h.reason : tx('为什么推荐它') + colon + h.reason
    put(p, i === 2 ? [19, 20, 21] : [29, 30, 31], reason, 430)
    const chip = [0, 32, 22][i]
    // A lone hospital has no next card. Use the free lines in its profile
    // instead of emitting an isolated contact strip on a separate sheet.
    if (hospitals.length === 1) {
      const names = h.contacts?.length ? h.contacts : h.doctors.map(d => d.role)
      const profile = fields.find(f => f.page === p && f.rows[0] === 18)
      if (profile && names.length) profile.value += '\n' + tx('会帮你对接') + colon + names.join(' · ')
      return
    }
    put(i === 0 ? 13 : p, chip, tx('会帮你对接') + colon, 61)
    // The short department tag points to the detailed doctor profile on the next pages.
    const contacts = h.contacts?.length ? h.contacts.map(role => ({ role, department: '' })) : h.doctors
    contacts.slice(0, i ? 4 : 5).forEach((d, j) => {
      const width = [
        [68, 57, 57, 40, 69],
        [57, 75, 94, 46],
        [76, 84, 57, 57],
      ][i][j]
      const tag = d.role.length * 8 <= width ? d.role : d.department || d.role
      put(i === 0 ? 13 : p, chip + 1 + j, tag, width)
    })
  })
  if (hospitals.length === 3) {
    put(14, 27, '🧭 ' + tx('怎么选？阿宁帮你一句话对号入座'), 440)
    // The complete suitability description is in each profile. Use its
    // introductory clause as the index entry when the description is long.
    hospitals.forEach((h, i) => {
      const fit = h.fit.split(/[；;。]/u)[0]
      put(14, 28 + i, '· ' + (h.choiceSummary || fit + ' → ' + h.name), 440, { rich: true })
    })
    put(14, 31, tx('最终选哪家，我们会在看完你的完整病历后，再和你一起确认。'), 445)
  }
  const doctorNotice = tx(
    '按专科匹配、同类病例经验、国际患者接诊、语言和排期筛选。具体医生和时间由医院确认。',
  )
  put(15, [3, 4, 5], t.teamOverview || doctorNotice, 464)
  if (zh) put(15, 2, t.teamCaption, 245)
  put(15, 6, t.rolesHeading || tx('医院与专家'), 450)
  t.roles.forEach((role, i) => {
    if (i >= 5) {
      notes(15, role.title, role.description)
      return
    }
    put(15, [7, 8, 9, 10, 27][i], i + 1, 12)
    put(15, [11, 12, 13, 14, 28][i], role.title, 96)
    put(
      15,
      [[15, 19, 23, 26], [16, 20, 24], [17, 21, 25], [18, 22], 29][i],
      role.description,
      i === 4 ? 451 : 96,
    )
  })
  put(15, [30, 31], t.coordination || tx('下面按医院告诉你，每一关我们具体帮你找谁。'), 480)
  const portraits: { page: number; row: number; data: string }[] = []
  const doctorSlots: [number, number, number, number, number, number[]][][] = [
    [
      [15, 33, 34, 35, 15, [36, 37, 38]],
      [15, 39, 40, 41, 16, [0, 1]],
      [16, 2, 3, 4, 16, [5, 6, 7]],
    ],
    [
      [16, 9, 10, 11, 16, [12, 13]],
      [16, 14, 15, 16, 16, [17, 18]],
    ],
    [[16, 20, 21, 22, 16, [23, 24]]],
    [
      [17, 1, 2, 3, 17, [4, 5]],
      [17, 6, 7, 8, 17, [9, 10]],
    ],
  ]
  ;[
    ...hospitals.slice(0, 3).map((h, i) => ({ ...h, slot: i })),
    { name: tx('全程陪着你的还有这几位'), doctors: t.support, slot: 3 },
  ].forEach((h) => {
    const [p, id] = [
      [15, 32],
      [16, 8],
      [16, 19],
      [17, 0],
    ][h.slot]
    const city = hospitals[h.slot]?.city?.split('·').pop()?.trim()
    const name = city && locale === 'zh' ? tx('在') + h.name + '（' + city + '）' : h.name
    put(p, id, name, 445)
    h.doctors.forEach((d, j) => {
      const slot = doctorSlots[h.slot][j]
      if (!slot) {
        notes(15, h.name, d.role, d.department, d.duty, d.why)
        return
      }
      const [pg, title, badge, duty, whyPage, why] = slot
      put(pg, title, [d.role, d.department.length > 2 ? d.department : ''].filter(Boolean).join(' · '), 430)
      const photo = h.slot < 3 && j === 0 ? r.expertPreviews?.[h.slot]?.portrait : null
      if (photo?.startsWith('data:image/jpeg;base64,')) portraits.push({ page: pg, row: badge, data: photo })
      else put(pg, badge, d.department && d.department.length <= 2 ? d.department : String(j + 1), 24)
      put(pg, duty, d.duty, 427)
      put(whyPage, why, d.why, 420)
    })
  })
  put(
    17,
    [11, 12, 13],
    tx(
      '关于医生，我们想跟你说明白：我们不会给你推"最有名的医生"，而是按对不对口、每年看多少同类病人、接不接国际患者、能不能用你熟悉的语言沟通、近期排得上吗这五条来挑。医生的职称和出诊时间以医院官方公布为准，最后一定由你自己确认。',
    ),
    locale === 'zh' ? undefined : 450,
  )
  put(18, 2, t.duration, 122)
  t.timeline.forEach((s, i) => {
    if (i >= 4) {
      notes(18, s.time, s.title, s.description)
      return
    }
    const stage = /^第\s*\d+\s*步|^Step\s+\d/i.test(s.title)
      ? s.title
      : [i + 1, s.time, s.title].filter(Boolean).join(' · ')
    put(18, [3, 6, 9, 11][i], stage, 454)
    put(18, [[4, 5], [7, 8], 10, 12][i], s.description, 454)
  })
  put(18, 13, tx('出发前，请尽量带上这些东西'), 445)
  t.preparation.forEach((m, i) => {
    if (i >= 5) {
      notes(19, m.title, m.description)
      return
    }
    const p = i === 4 ? 19 : 18
    put(p, [14, 18, 22, 25, 0][i], m.title, 423)
    put(p, [15, 19, 23, 26, 1][i], i + 1, 12)
    put(p, [[16, 17], [20, 21], 24, 27, 2][i], m.description, 423)
  })
  put(20, 0, tx('这份是免费初步评估 · 下一步'), 146)
  put(
    20,
    [1, 2],
    tx('把病历交给我们，换一份可以照着走的专业版报告').replace(/，/, '，\n'),
    locale === 'zh' ? undefined : 375,
  )
  put(20, sequence(3, 6), t.upgradeIntro || t.upgrade, 467)
  put(20, 7, '📏 ' + tx('免费版和专业版，差在哪'), 416)
  const versions = ['免费初步评估', '专业版报告'].map(tx)
  const aspects = ['费用', '方案', '医院', '预后'].map(tx)
  const benefits = zh ? [
    ['大致区间，上下可能差两三倍', '只给治疗方向', '列出候选名单', '给人群平均水平'],
    ['核对你个人的预算区间，以医院书面报价为准', '结合你的病理、分期、身体状况给出可选方案', '核对到具体医院和专家，并确认接不接你', '按你的分期和病理类型给出针对性参考'],
  ] : [
    ['初步区间', '治疗方向', '候选名单', '群体资料参考'],
    ['按病历和医院报价核实', '结合检查结果比较方案', '核对接诊与排期', '结合分期解读证据'],
  ]
  versions.forEach((v, i) => {
    put(20, i ? 18 : 8, v, 363)
    put(22, i ? 39 : 29, v, 363)
    const caption = tx(i ? '提交病历后出具' : '你现在看的这份')
    put(20, i ? 19 : 9, caption, 330)
    put(22, i ? 40 : 30, caption, 330)
    aspects.forEach((s, j) => {
      const id = 10 + i * 10 + j * 2
      const content = tx(benefits[i][j])
      group(20, [id, id + 1], [s, content])
      const idx = id + 21
      const summary = zh && i ? ['核对个人费用，以医院书面报价为准', '结合你的病理分期给出具体方案', '核对到具体医院和专家，确认是否接诊', '按你的分期给出对应数据'][j] : content
      group(idx > 44 ? 23 : 22, [idx % 45, (idx % 45) + 1], [s, summary])
    })
  })
  put(20, [28, 29, 30, 31], t.costFactors || b.next, 425)
  put(21, 0, tx('提交这几样，我们就可以开始了'), 445)
  const required = [t.requiredRecords, t.requiredTests].filter(Boolean)
  if (!required.length) {
    const items = t.preparation.filter(x => !/既往|以往|之前/.test(x.title)).map(x => x.title)
    required.push(items.slice(0, 3).join(' · '), items.slice(3).join(' · '))
  }
  if (required[0]) put(21, 2, tx('必交'), 30)
  if (required[1]) put(21, 5, tx('必交'), 30)
  put(21, [1, 3], required[0], 393)
  put(21, 4, required[1], 393, { rich: true })
  if (t.optional) put(21, 7, tx('有就交'), 30)
  put(21, 6, t.optional, 388)
  put(21, 9, tx('说明一下'), 40)
  put(21, [8, 10], t.background, 388)
  const submissionSteps = c.steps
  c.flow.forEach((s, i) => {
    put(21, [11, 13, 15, 28][i], i + 1, 12)
    put(21, [12, 14, 16, 27][i], tx(s), i < 3 ? 101 : 380)
    put(21, [[17, 20, 23, 26], [18, 21, 24], [19, 22, 25], 29][i], tx(submissionSteps[i]), i < 3 ? 99 : 380)
  })
  put(21, 30, tx('升级专业报告') + ' · WhatsApp', 172)
  put(21, 31, tx('问阿宁'), 75)
  if (zh) {
    put(21, 32, '发送前请确认收件人和资料用途，遮挡无关的个人信息。', 440)
    put(21, 33, '先了解服务和费用，看完报告再决定下一步，不勉强。', 440)
  }
  put(21, 34, tx('免费报告看完之后，怎么往下走'), 139)
  put(22, [3, 4, 5, 6], t.upgrade, 467)
  group(22, [7, 8, 9], [tx('报告内容'), ...versions])
  const versionsTable = zh ? [
    ['病理与病情', '初步评估', '结合你提交的病历和检查结果逐条解读'],
    ['治疗路径与方案', '大致路径概述', '专家结合资料分析备选方案，并说明为什么推荐这个'],
    ['费用明细', '区间估算', '按治疗环节一项项核对，以医院书面报价为准'],
    ['医院与专家', '候选医院名单', '核对具体医院和专家的适配情况与排期'],
    ['新药与新技术', '只给方向参考', '分析你的适应条件与可及性'],
    ['检查清单', '列出要准备什么', '核对每项检查的用途，哪些能省、哪些必须补'],
  ] : comparisons
  versionsTable.forEach((row, i) => row.forEach((s, j) => put(22, 10 + 3 * i + j, tx(s), [94, 103, 234][j])))
  put(22, 28, '📏 ' + tx('一句话总结两者的差别'), 423)
  put(23, [4, 6, 7], t.quoteNote || b.costAdvice, 431)
  put(23, 5, tx('阿宁'), 21)
  put(23, 8, tx('想继续往下走？按你需要走多深，选一个'), 190, { ...centered(298, 190) })
  put(24, [3, 4], zh ? '请先核对各项服务和对应的费用。可以先选最基础的，看完报告觉得需要再升级。病情复杂、或者对现在的方案心里没底，就值得考虑多学科会诊。' : tx('价格和服务范围以正式报价为准。'), zh ? undefined : 457)
  if (r.packages.length > 1) put(24, 25, '02', 32, centered(93, 32))
  r.packages.slice(0, 3).forEach((pkg, i) => {
    const p = i === 2 ? 25 : 24,
      start = [5, 26, 2][i]
    group(
      p,
      [start, start + 1, [start + 2, start + 3]],
      [tx(c.labels[i]), pkg.price || tx('费用请与协调员确认。'), tx(pkg.subtitle || '')],
      440,
    )
    pkg.features.forEach((feature, j) => {
      if (j >= [8, 7, 7][i]) {
        notes(p, tx(c.labels[i]), tx(feature))
        return
      }
      const n = i === 1 && j === 6 ? 25 : p
      const k = n !== p ? 0 : start + 4 + j * 2
      const reversed = i === 0 && j === 7
      put(n, reversed ? k + 1 : k, /^不含/.test(feature) ? '✕' : '✓', 12)
      put(n, reversed ? k : k + 1, tx(feature), 415)
    })
  })
  put(
    25,
    [20, 22, 23],
    tx(
      '什么情况下值得做多学科会诊？三种：病情涉及好几个专科、治疗方案之间有取舍拿不定主意、或者你想再听一位医生的意见。由哪几个科室参与、用什么形式、多少钱，我们会先跟你说明白，你同意了再安排。',
    ),
    locale === 'zh' ? undefined : 422,
  )
  put(25, 21, tx('阿宁'), 21)
  const answers: string[] = []
  c.qa.forEach(([q, a], i) => {
    if (zh) {
      q = {0:'我不会说中文，到了医院怎么办？',3:'你们推荐的医院，是不是谁给你们钱就推谁？',6:'回国以后还能联系医生吗？'}[i] || q
      if (i === 0) a = '别担心，我们有医学翻译和全程陪诊，挂号、看医生、签知情同意书、取药都可以申请协助。出发前请先和我们确认具体的服务范围、陪诊语言和费用。你可以直接点开下面的 WhatsApp，先和我们聊聊。'
    }
    put(26, i === 0 ? 3 : i + 5, tx(q), 445)
    if (i === 0) put(26, [4, 5], tx(a), 490)
    else answers.push(tx(q) + ' · ' + tx(a))
  })
  familyNotes.forEach(([title, body], i) => {
    put(27, [3, 4, 11][i], tx(i === 0 ? '和医生好好聊一次' : i === 2 ? '也照顾好你自己' : title), 204)
    const note =
      i === 0
        ? '把最关心的问题提前写下来，见面时一条条问清楚，包括治疗目标、好处和风险，最好请医生给一份书面记录。'
        : i === 2
          ? '陪护是场持久战。你也需要休息，累了就请亲友换一换手，别把自己先累垮了。'
          : body
    put(27, [[5, 7, 9], [6, 8, 10], 12][i], i === 1 && t.family ? t.family : tx(note), i < 2 ? 209 : 447)
  })
  put(27, 13, zh ? '寰宇云医 Univadoc ｜ 陪海外患者来中国看病' : tx('寰宇云医 Univadoc · 陪海外患者来中国看病'), 490)
  put(27, 14, tx('帮你把病历看明白，把费用算清楚，把医院和医生匹配好，让来中国看病这件事变得简单一点。'), 482)
  put(27, 15, tx('服务'), 120)
  put(27, 17, tx('资料'), 120)
  put(27, 18, tx('联系我们'), 120)
  put(
    27,
    16,
    ['疾病中心', '费用对比', '免费初步评估', '专业版报告', '医院与医生库', '就医步骤'].map(tx).join(zh ? '｜' : ' | '),
    485,
  )
  put(27, 19, ['患者案例', '保险指南'].map(tx).join(zh ? '｜' : ' | '), 188)
  put(27, 20, (zh ? '邮箱 ' : '') + publicContacts.email, 238)
  put(27, 21, 'WhatsApp', 227)
  put(27, 22, tx('升级专业报告') + ' →', 447)
  put(27, 23, tx('有任何问题，随时通过 WhatsApp 找我们，先问清楚再决定。'), 482)
  put(27, 24, 'Copyright ' + r.date.slice(0, 4) + (zh ? ' 寰宇云医 All rights reserved. ｜ 隐私政策 ｜ 服务条款' : ' Univadoc · All rights reserved.'), 442)
  put(
    27,
    zh ? 25 : [25, 26],
    tx('本报告为免费初步评估，为你提供就医方向参考，最终的治疗决定由你和医生一起商量确定。'),
    446,
  )
  if (zh) put(27, 26, '提交病历后的专业版报告，会把费用按治疗项目逐一核对，并帮你向医院书面确认费用、等待时间和接诊条件。', 483, { left: 51.1, align: 'end' })
  return {
    fields,
    details,
    figures: {
      answers,
      locale,
      score: b.score,
      shares,
      columns,
      wait,
      radar: radar.map((r) => r.scores),
      portraits,
      doctors: hospitals.map((h) => h.doctors.length),
      contacts: hospitals.map((h) => h.contacts?.length || h.doctors.length),
      support: t.support.length,
      routeCount: w.routes.length,
      packages: r.packages.length,
    },
  }
}

export async function reportPdf(c: Context) {
  const { fields, details, figures } = documentFields(c)
  const source = await fetch(masterUrl)
  if (!source.ok) throw Error('Report layout unavailable')
  const pdf = await compose(await source.arrayBuffer(), fields, figures, details)
  return new Blob([pdf], { type: 'application/pdf' })
}
