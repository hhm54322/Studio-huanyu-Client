const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')
const root = path.resolve(__dirname, '..')
const cache = new Map()
function load(file) {
  if (cache.has(file)) return cache.get(file)
  const module = { exports: {} }
  const requireLocal = name => {
    const target = name.startsWith('@/') ? path.join(root, 'src', name.slice(2)) : path.resolve(path.dirname(file), name)
    return fs.existsSync(target + '.ts') ? load(target + '.ts') : require(target)
  }
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText
  vm.runInThisContext(`(function(module,exports,require){${code}\n})`, { filename: file })(module, module.exports, requireLocal)
  cache.set(file, module.exports)
  return module.exports
}
const util = load(path.join(root, 'src/utils/whatsappContact.ts'))
const { captureLeadAcquisition, acquisitionFromSource, acquisitionPlatform } = load(path.join(root, 'src/utils/leadAcquisition.ts'))
const languages = load(path.join(root, 'src/i18n/languages.ts'))
const topics = load(path.join(root, 'src/data/contactTopics.ts'))

test('WhatsApp retains five-language text, accents, newlines and literal special characters', () => {
  for (const locale of ['zh', 'en', 'id', 'ms', 'pt']) {
    const catalog = JSON.parse(fs.readFileSync(path.join(root, `src/i18n/locales/${locale}.json`))).conversion
    for (const topic of Object.keys(topics.contactTopicAliases)) {
      assert.ok(catalog.topics[topic], `${locale}: missing ${topic}`)
      const text = catalog.whatsapp.topicMessage.replace('{disease}', catalog.topics[topic]) + '\n& + # % café 您好'
      for (const base of ['https://wa.me/8615855159472', 'https://api.whatsapp.com/message/Y42GUI2UUXBVB1?autoload=1']) {
        const url = new URL(util.whatsAppPrefillUrl(base, text))
        assert.equal(url.searchParams.get('text'), text)
        assert.equal(url.hostname, new URL(base).hostname)
      }
    }
  }
})
test('Source fields are allowlisted, bounded and safe to put in a URL', () => {
  assert.deepEqual(util.readAttribution({ utm_source:'facebook', utm_campaign:'HY-dental-id-2026', email:'person@example.test', phone:'+8612345678', gclid:'TRACKER' }), { utm_source:'facebook', utm_campaign:'HY-dental-id-2026' })
  assert.deepEqual(util.readAttribution({ utm_source:'ok\nmalicious', utm_campaign:'https://private.test/?token=123', utm_content:['a','b'], source_id:'a'.repeat(81) }), {})
  assert.equal(util.readAttribution({ step:'2' }), undefined)
  assert.deepEqual(util.parseStoredAttribution('{bad'), {})
  assert.deepEqual(util.parseStoredAttribution('null'), {})
  assert.deepEqual(util.parseStoredAttribution('{"utm_source":"facebook","email":"private"}'), { utm_source:'facebook' })
  assert.equal(util.contactCountry('MY'), 'MY')
  assert.equal(util.contactCountry('Malaysia\nphone'), undefined)
})
test('Language variants normalize to the five configured language codes', () => {
  for (const [input, expected] of [['pt-BR','pt'],['en-GB','en'],['zh_CN','zh'],['id','id'],['ms-MY','ms'],['ru',undefined],['bogus',undefined]]) assert.equal(languages.resolveLocale(input), expected)
})
test('Sources distinguish entry and campaign and contain no private medical notes', () => {
  const context = {locale:'pt',topic:'lung_cancer',page:'patient-home',entry:'floating',country:'pt',attribution:{utm_source:'facebook',utm_campaign:'HY-lung-pt-v1'}}
  const source = util.contactSource(context)
  assert.ok(source.includes('HY1 | lang=pt | topic=lung_cancer'))
  assert.ok(source.includes('country=PT'))
  assert.notEqual(source, util.contactSource({...context,entry:'footer-1412-6726'}))
  assert.ok(source.includes('utm_campaign=HY-lung-pt-v1'))
})

test('search landing survives first-party navigation and reload, while consult page stays independent', () => {
  const values = new Map()
  const session = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) }
  const domain = 'https://www.huanyumedical.com'
  const first = captureLeadAcquisition(`${domain}/dental/implants?lang=en`, 'https://www.google.com.sg/search?q=dental+implants', session)
  assert.deepEqual(first, { channel: 'organic-search', landing: '/dental/implants', landingLanguage: 'en', referrer: 'www.google.com.sg', referrerPath: '/search', searchQuery: 'dental implants' })
  const afterNavigation = captureLeadAcquisition(`${domain}/`, `${domain}/dental/implants`, session)
  assert.deepEqual(afterNavigation, first)
  assert.deepEqual(captureLeadAcquisition(`${domain}/`, '', session, true), first)
  const context = { locale: 'en', topic: 'general', page: 'patient-home', contactPath: '/', entry: 'm08-whatsapp', attribution: { utm_source: 'later-campaign' }, acquisition: first }
  const source = util.contactSource(context)
  const message = new URL(util.whatsAppPrefillUrl('https://wa.me/8615855159472', source)).searchParams.get('text')
  assert.equal(message, source)
  const { searchQuery, ...prefillAcquisition } = first
  assert.deepEqual(acquisitionFromSource(message), { acquisition: prefillAcquisition, contactPage: 'patient-home', contactPath: '/', entry: 'm08-whatsapp', parameters: {} })
  assert.equal(acquisitionFromSource(util.contactSource(context, { includeSearchQuery: true })).acquisition.searchQuery, searchQuery)
  assert.equal(acquisitionPlatform(first), 'Google')
  assert.equal(acquisitionFromSource('HY1 | lang=zh | page=patient-home').acquisition, undefined)
  assert.equal(acquisitionFromSource('HY1 | page=patient-home | channel=organic-search | landing=//other.test/report').acquisition.landing, undefined)
  assert.deepEqual(captureLeadAcquisition(`${domain}/`, '', session), { channel: 'unknown', landing: '/' })
})

test('paid, tagged, private and unavailable sources are not misattributed to organic search', () => {
  const domain = 'https://www.huanyumedical.com'
  const google = 'https://www.google.com'
  const paid = captureLeadAcquisition(`${domain}/?gclid=PRIVATE`, '')
  assert.deepEqual(paid, { channel: 'paid', landing: '/', paidPlatform: 'google' })
  assert.equal(acquisitionPlatform(paid), 'Google Ads')
  assert.equal(acquisitionPlatform(captureLeadAcquisition(`${domain}/?msclkid=PRIVATE`, '')), 'Microsoft Advertising')
  assert.equal(acquisitionPlatform(captureLeadAcquisition(`${domain}/`, 'https://l.facebook.com')), 'Facebook')
  assert.deepEqual(captureLeadAcquisition(`${domain}/`, 'https://news.example.com/health/story?token=PRIVATE'), {
    channel: 'referral', landing: '/', referrer: 'news.example.com', referrerPath: '/health/story',
  })
  assert.equal(captureLeadAcquisition(`${domain}/`, 'https://example.com/records/12345').referrerPath, undefined)
  assert.equal(captureLeadAcquisition(`${domain}/`, `${google}/search?q=call+12025550123`).searchQuery, undefined)
  assert.equal(captureLeadAcquisition(`${domain}/`, `${google}/search?q=me%40example.test`).searchQuery, undefined)
  assert.equal(captureLeadAcquisition(`${domain}/`, google).searchQuery, undefined)
  assert.equal(captureLeadAcquisition(`${domain}/?utm_source=google&utm_medium=cpc`, google).channel, 'paid')
  assert.equal(captureLeadAcquisition(`${domain}/?utm_source=newsletter`, google).channel, 'campaign')
  assert.equal(captureLeadAcquisition(`${domain}/`, 'https://www.google.com.example.test').channel, 'referral')
  assert.equal(captureLeadAcquisition(`${domain}/`, 'https://www.google.com/maps').channel, 'referral')
  assert.equal(captureLeadAcquisition(`${domain}/`, 'https://www.bing.com').channel, 'organic-search')
  assert.deepEqual(captureLeadAcquisition(`${domain}/report?submissionNo=PRIVATE`, google), { channel: 'organic-search', referrer: 'www.google.com' })
  assert.deepEqual(captureLeadAcquisition(`${domain}/dental/implants?token=PRIVATE`, ''), { channel: 'unknown' })
  assert.deepEqual(captureLeadAcquisition(`${domain}/guides/assessment?note=PRIVATE`, ''), { channel: 'unknown', landing: '/guides/assessment' })
  assert.deepEqual(captureLeadAcquisition(`${domain}/`, 'https://huanyumedical.com/dental'), { channel: 'unknown', landing: '/' })
  const blockedStorage = { getItem() { throw Error('blocked') }, setItem() { throw Error('blocked') } }
  assert.equal(captureLeadAcquisition(`${domain}/`, google, blockedStorage, true).channel, 'organic-search')
})

test('first landing campaign fields, language and platform survive changes to current campaign context', () => {
  const landing = captureLeadAcquisition('https://www.huanyumedical.com/?utm_source=google&utm_medium=cpc&utm_campaign=winter&utm_term=dental&gclid=PRIVATE', 'https://www.google.com/', undefined, false, 'pt')
  const source = util.contactSource({ locale: 'zh', topic: 'general', page: 'patient-home', entry: 'm06-consultation', acquisition: landing, attribution: { utm_source: 'later' } })
  const parsed = acquisitionFromSource(source)
  assert.equal(parsed.acquisition.landingLanguage, 'pt')
  assert.equal(acquisitionPlatform(parsed.acquisition, parsed.parameters.utm_source), 'Google Ads')
  assert.deepEqual(parsed.parameters, { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'winter', utm_term: 'dental' })
  assert.doesNotMatch(source, /PRIVATE|later/)
})

test('implant WhatsApp keeps known attribution and only substitutes unknown in the outgoing message', () => {
  for (const channel of ['unknown', 'paid', 'organic-search', 'referral', 'campaign']) {
    const context = { locale: 'zh', topic: 'general', page: util.implantLandingRouteName, entry: 'm08-direct',
      acquisition: { channel, landing: '/dental-implant', searchQuery: 'private example' } }
    const text = new URL(util.implantWhatsAppHref('https://wa.me/123', context)).searchParams.get('text')
    assert.equal(text.split('\n')[0], "Hello, I'm interested in All-on-4 half-arch implants (approx. US$3,680) in Shenzhen/Shanghai. I can send my dental photos or X-ray for a free assessment.")
    assert.ok(text.includes('\nSource: HY1 | lang=zh | topic=dental'))
    assert.ok(text.includes('channel=' + (channel === 'unknown' ? 'meta' : channel)))
    assert.ok(!text.includes('private example'))
    assert.ok(util.contactSource(context).includes('channel=' + channel))
  }
})
