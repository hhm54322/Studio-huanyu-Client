// Exercise real public-copy resolution without making translation requests.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')

function loadTs(file, require) {
  const module = { exports: {} }
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
  }).outputText
  vm.runInNewContext(code, { module, exports: module.exports, require })
  return module.exports
}
const { siteCopyKey } = loadTs('src/i18n/copyKey.ts')
const catalog = Object.fromEntries([
  ['查看{arg0}', 'View {arg0}'],
  ['查看{arg0}详情', 'View details for {arg0}'],
  ['查看{name}（{department}）详情', 'View {name} ({department}) profile'],
  ['张医生', 'Dr. Zhang'], ['中医科', 'Traditional Chinese medicine'],
  ['上海曜影医院', 'Shanghai SinoUnited Hospital'],
  ['打开{arg0}官网', 'Open {arg0} website'],
  ['共 {count} 位医生', '{count} physicians'],
  ['患者评价 · {arg0}', 'Patient reviews · {arg0}'],
  ['上海', 'Shanghai'], ['治疗', 'Treatment'], ['随访', 'Follow-up'],
  ['0T磁共振', 'Zero-tesla MRI'],
].map(([source, target]) => [siteCopyKey(source), target]))
const brandAliases = {}
const api = loadTs('src/i18n/siteCopy.ts', id => {
  if (id === 'vue') return { computed: fn => ({ get value() { return fn() } }) }
  if (id === './index') return { default: { global: { locale: { value: 'en' }, getLocaleMessage: () => ({ siteCopy: catalog }) } } }
  if (id === 'virtual:huanyu-patient-copy') return { brandAliases }
  if (id === './siteEditorial') return loadTs('src/i18n/siteEditorial.ts', () => loadTs('src/i18n/patientInfo.ts'))
  if (id === './copyKey') return { siteCopyKey }
  if (id === './languages') return { resolveLocale: code => ['zh', 'en', 'id', 'ms', 'pt'].includes(code) ? code : undefined }
  if (id === './site-copy/templates.json') return { default: JSON.parse(fs.readFileSync('src/i18n/site-copy/templates.json', 'utf8')) }
  throw Error(`Unexpected import ${id}`)
})
const { translateSiteCopy: tx, formatSiteCopy: tf } = api

test('specific details patterns win over a generic view prefix', () => {
  assert.equal(tx('查看张医生详情'), 'View details for Dr. Zhang')
  assert.equal(tx('查看上海曜影医院详情'), 'View details for Shanghai SinoUnited Hospital')
  assert.equal(tx('查看张医生'), 'View Dr. Zhang')
})
test('public arguments, named counters and surrounding whitespace are preserved', () => {
  assert.equal(tx(' 打开上海曜影医院官网 '), ' Open Shanghai SinoUnited Hospital website ')
  assert.equal(tf('共 {count} 位医生', { count: 177 }), '177 physicians')
  assert.equal(tf('查看{name}（{department}）详情', { name: 'LIM SIEW JUE（Jue Lim）', department: 'Chiropractic' }), 'View LIM SIEW JUE（Jue Lim） (Chiropractic) profile')
})
test('composite public labels and document lines resolve independently', () => {
  assert.equal(tx('上海 · 中医科'), 'Shanghai · Traditional Chinese medicine')
  assert.equal(tx('治疗\n随访'), 'Treatment\nFollow-up')
  assert.equal(tx('3.0T磁共振'), '3.0T磁共振')
})
test('a route-scoped counted label translates without a standalone prefix entry', () => {
  assert.equal(catalog[siteCopyKey('患者评价')], undefined)
  assert.equal(tx('患者评价 · 1'), 'Patient reviews · 1')
  assert.equal(tx('患者评价 · 128'), 'Patient reviews · 128')
})
test('Chinese and unknown values are unchanged; only supplied static copy is translated', () => {
  assert.equal(tx('查看张医生详情', 'zh'), '查看张医生详情')
  assert.equal(tx('patient-upload-123.pdf'), 'patient-upload-123.pdf')
  assert.equal(tx('未登记的文字'), '未登记的文字')
  assert.equal(tx(24), 24)
})

test('large Chinese counts retain their value in translated currency and statistics', async () => {
  const { copyNumbers } = await import('./site-i18n-values.mjs')
  assert.equal(copyNumbers('25岁，60万美元'), copyNumbers('Age 25, USD 600,000'))
  assert.equal(copyNumbers('94万医生'), copyNumbers('940000 physicians'))
  assert.equal(copyNumbers('1.28亿元'), copyNumbers('CNY 128000000'))
  assert.notEqual(copyNumbers('60万美元'), copyNumbers('USD 60000'))
})

test('numeric validation still rejects changed doses, durations and added numbers', async () => {
  const { copyNumbers } = await import('./site-i18n-values.mjs')
  assert.notEqual(copyNumbers('每日5mg，持续3天'), copyNumbers('50mg daily for 3 days'))
  assert.notEqual(copyNumbers('每日5mg，持续3天'), copyNumbers('5mg daily for 30 days'))
  assert.notEqual(copyNumbers('每周复查'), copyNumbers('Follow up every 2 weeks'))
  assert.equal(copyNumbers('六、每次5mg，持续3天'), copyNumbers('6. 5mg each time for 3 days'))
  assert.equal(copyNumbers('六、每次5mg，持续3天'), copyNumbers('VI. 5mg each time for 3 days'))
  assert.equal(copyNumbers('第十一届学会，5名委员'), copyNumbers('11th society, 5 members'))
  assert.equal(copyNumbers('第三、四版'), copyNumbers('3rd and 4th editions'))
  assert.equal(copyNumbers('说明\n一、用药\n每次5mg\n二、复查\n3天后'), copyNumbers('Note\nI. Medication\n5mg each time\nII. Follow-up\nAfter 3 days'))
  assert.notEqual(copyNumbers('说明\n一、用药\n每次5mg\n二、复查\n3天后'), copyNumbers('Note\nI. Medication\n50mg each time\nII. Follow-up\nAfter 3 days'))
  assert.notEqual(copyNumbers('六、每次5mg，持续3天'), copyNumbers('6. 50mg each time for 3 days'))
})

test('copy extraction preserves prose URLs and medical decimals while excluding resource identifiers', async () => {
  const { isCopyResource, skipJsonCopyField, stripCopyListMarker } = await import('./site-i18n-scope.mjs')
  assert.equal(isCopyResource('https://baike.baidu.com/item/北京协和医院'), true)
  assert.equal(isCopyResource('详情参阅 https://baike.baidu.com/item/北京协和医院'), false)
  assert.equal(isCopyResource('docs/source/医生资料.docx'), true)
  assert.equal(isCopyResource('docs/source/医生资料 (1).docx'), true)
  const node = { id: '1:2', type: 'TEXT', children: [], css: 'display:block;', name: '图层名称', text: '患者可读正文' }
  assert.equal(skipJsonCopyField('name', node), true)
  assert.equal(skipJsonCopyField('text', node), false)
  assert.equal(skipJsonCopyField('name', { name: '王燕' }), false)
  assert.equal(skipJsonCopyField('name', { name: 'ChatGPT Image 2026年9月15日', hash: Array(20).fill(5) }), true)
  assert.equal(skipJsonCopyField('source', { source: '2026年·患者评价' }), false)
  assert.equal(skipJsonCopyField('sourceImage', { sourceImage: '案例一.png' }), true)
  assert.equal(stripCopyListMarker('3.0T磁共振'), '3.0T磁共振')
  assert.equal(stripCopyListMarker('1. 擅长疾病：鼻炎'), '擅长疾病：鼻炎')
})

test('large public figures retain their value across local scale words and price ranges', async () => {
  const { copyNumbers } = await import('./site-i18n-values.mjs')
  for (const amount of ['US$60 billion', 'US$60 miliar', 'USD 60 bilion', 'US$ 60 bilhões']) {
    assert.equal(copyNumbers(amount), copyNumbers('600亿美元'))
  }
  for (const amount of ['7.89 million', '7,89 juta', '7.89 juta', '7,89 milhões']) {
    assert.equal(copyNumbers(amount), copyNumbers('789万'))
  }
  assert.equal(copyNumbers('¥900 000–1 400 000'), copyNumbers('¥90-140万'))
  assert.notEqual(copyNumbers('US$6 billion'), copyNumbers('600亿美元'))
  assert.notEqual(copyNumbers('US$60 million'), copyNumbers('600亿美元'))
  assert.notEqual(copyNumbers('1.28 mg'), copyNumbers('128万'))
})

test('all appointment CTA revisions resolve to one in-person price across the five catalogs', async () => {
  const { specialistVisitLabel, specialistVisitText } = loadTs('src/data/consultationCopy.ts')
  assert.equal(specialistVisitLabel, '预约专家面诊 $300起')
  for (const old of ['预约专家面诊', '预约专家面诊 $185起', '预约专家面诊 $200起']) {
    assert.equal(specialistVisitText(old), specialistVisitLabel)
  }
  assert.equal(specialistVisitText('预约主任专家视频会诊 $185起'), undefined)
  const { extract } = await import('./site-i18n-catalog.mjs')
  const { sources } = extract(true)
  assert.deepEqual(Object.values(sources).filter(text => text.startsWith('预约专家面诊')), [specialistVisitLabel])
  for (const locale of ['zh', 'en', 'id', 'ms', 'pt']) {
    const copy = JSON.parse(fs.readFileSync(`src/i18n/site-copy/${locale}.json`, 'utf8'))
    assert.match(copy[siteCopyKey(specialistVisitLabel)], /\$300\b/, locale)
  }
})

test('brand corrections cover the locked public sources in every supported patient language', async () => {
  const { extract } = await import('./site-i18n-catalog.mjs')
  const { sources, brandAliases: aliases } = extract(true)
  Object.assign(brandAliases, aliases)
  const news = 'Joyful Medical 医学内容审校流程更新'
  const approved = 'Univadoc 医学内容审校流程更新'
  assert.equal(tx(news, 'zh'), approved)
  assert.equal(tx('问问寰宇小助手', 'zh'), '问阿宁')
  assert.equal(tx('Joyful Medical patient file.pdf', 'zh'), 'Joyful Medical patient file.pdf')
  assert.equal(tx('univadoc.com', 'zh'), 'univadoc.com')
  assert.equal(tx('contact@univadoc.com', 'zh'), 'contact@univadoc.com')
  for (const locale of ['zh', 'en', 'id', 'ms', 'pt']) {
    const copy = JSON.parse(fs.readFileSync('src/i18n/site-copy/' + locale + '.json', 'utf8'))
    for (const [key, source] of Object.entries(sources)) {
      assert.doesNotMatch(copy[key], /Joyful Medical|Universal Doctor|Unido?ctor|\bHuanyu\b|寰宇|Univadoc Univadoc/i, locale + '/' + key)
      if (source.includes('Univadoc')) assert.match(copy[key], /Univadoc/, locale + '/' + key)
    }
    catalog[siteCopyKey(approved)] = copy[siteCopyKey(approved)]
    assert.equal(tx(news, locale), copy[siteCopyKey(approved)])
  }
})

test('production copy removes competitor names from design chunks only and respects legal identities', async () => {
  const { publicBrandCopy } = await import('./patient-brand.mjs')
  const { patientLocalePlugin } = await import('./patient-locale-plugin.mjs')
  const { renderChunk } = patientLocalePlugin({})
  const text = '["Image (Joyful Medical 医学内容审校流程更新)","Universal Doctor 是一家跨境医疗协调平台"]'
  for (const id of ['/docs/figma-source/revision/news/source-tree.json', '/src/data/about-source/5112-381.json']) {
    assert.equal(renderChunk(text, { moduleIds: [id] }).code, '["Image (Univadoc 医学内容审校流程更新)","Univadoc 是一家跨境医疗协调平台"]')
  }
  assert.equal(renderChunk(text, { moduleIds: ['/src/data/unrelated.ts'] }), undefined)
  const identity = 'Hong Kong Huanyu Cloud Medical Technology Co., Ltd.'
  assert.equal(publicBrandCopy(identity), identity)
  assert.equal(publicBrandCopy('https://example.com/Huanyu Huanyu@example.org'), 'https://example.com/Huanyu Huanyu@example.org')
})

test('public design text uses reviewed labels in all five patient locales', () => {
  for (const code of ['zh','en','id','ms','pt']) {
    if (code !== 'en') assert.doesNotMatch(tx('01 · BEFORE TRAVEL', code), /BEFORE TRAVEL/)
    for (const label of ['Book Medical Consultation', 'Confirm Plan & Visa', 'Travel Arrangement', 'Arrival & Treatment', 'Recovery & Exploration', 'Insurance & Settlement', 'Post-Return Follow-up']) {
      assert.notEqual(tx(label, code), label)
    }
    assert.doesNotMatch(tx('20个高频就医疑问', code), /20/)
    assert.doesNotMatch(tx('每 12 个月【待核实】', code), /待核实|verified/i)
    assert.match(tx('免费初筛 / 60💲书面评估 / 235💲视频面诊', code), /\$60.*\$235/)
  }
  assert.equal(tx('语言：中文 / 英语 / 阿拉伯语', 'en'), 'Confirm language needs in advance')
  const metrics = ['10k+ patient inquiries', '5+ countries', '20+ partner clinics', '80+ certified doctors']
  assert.deepEqual(metrics.map(label => tx(label, 'zh')), ['1万+ 患者咨询', '5+ 个国家', '20+ 合作诊所', '80+ 认证医生'])
  assert.deepEqual(metrics.map(label => tx(label, 'en')), metrics)
  assert.equal(tx('LIM SIEW JUE（Jue Lim）', 'en'), 'Lim Siew Jue (Jue Lim)')
})
