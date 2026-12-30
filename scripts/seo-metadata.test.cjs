const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')
const filename = path.resolve('src/seo/metadata.ts')
const compile = file => ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText
const localeSandbox = { exports: {} }
vm.runInNewContext(compile('src/i18n/languages.ts'), localeSandbox)
const { defaultPatientLocale, patientLocalePreferenceKey, initialAppLocale, rememberPatientLocale } = localeSandbox.exports
const contacts = { exports: {} }
vm.runInNewContext(compile('src/data/publicContacts.ts'), contacts)
const source = compile(filename)
const sandbox = { exports: {}, URL, require: key => key === '../data/publicContacts' ? contacts.exports : key === './catalog.json' ? require('../src/seo/catalog.json') : key === '../i18n/languages' ? localeSandbox.exports : require(key) }
vm.runInNewContext(source, sandbox, { filename })
const { pageSeo, seoDocument, seoPublicPaths, seoLanguages } = sandbox.exports

test('home and the implant landing default to English in the initial HTML; supported languages still win', () => {
  for (const route of ['/', '/dental-implant']) {
    for (const [query, lang] of [['','en'],['?utm_source=qa','en'],['?lang=unknown','en'],['?lang=zh','zh'],['?lang=pt-BR','en']]) {
      const seo = pageSeo(route+query)
      const html = seoDocument('<html><head></head><body></body></html>', route+query)
      assert.equal(seo.language,lang)
      assert.match(html,new RegExp(`<html lang="${lang==='zh'?'zh-CN':lang}">`))
      assert.equal(seo.canonical,`https://www.univadoc.com/${lang}${route}`)
      assert.equal(seo.alternates.find(item=>item.language==='x-default').url,`https://www.univadoc.com/en${route}`)
    }
  }
})

test('boot and app agree on English defaults, legacy preference, manual choice and blocked storage', () => {
  const html = fs.readFileSync('index.html','utf8')
  const settings = JSON.stringify({ defaultLocale: defaultPatientLocale, preferenceKey: patientLocalePreferenceKey, codes: [...seoLanguages] })
  const boot = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(([, code])=>code.includes('__HUANYU_PATIENT_LOCALE_SETTINGS__'))[1]
    .replace('__HUANYU_PATIENT_LOCALE_SETTINGS__', settings)
  const storage = new Map([['locale','zh']])
  localeSandbox.localStorage = { getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value) }
  const languageBeforeApp = (search, pathname='/') => {
    const window = {}
    vm.runInNewContext(boot, {window, URLSearchParams, location:{search,pathname}, localStorage:localeSandbox.localStorage})
    return window.__huanyuInitialLocale
  }
  assert.equal(initialAppLocale('/'), 'en')
  assert.equal(initialAppLocale('/dental-implant'), 'en')
  assert.equal(initialAppLocale('/hospital'), 'zh')
  assert.equal(languageBeforeApp(''), 'en')
  assert.equal(languageBeforeApp('?lang=zh'), 'zh')
  assert.equal(initialAppLocale('/'), 'en', 'a localized link does not overwrite the preference')
  assert.deepEqual([...seoLanguages].sort(), ['en','id','ms','zh'])
  rememberPatientLocale('ms')
  assert.equal(initialAppLocale('/dental-implant'), 'ms')
  assert.equal(languageBeforeApp('', '/dental-implant'), 'ms')
  assert.equal(languageBeforeApp('?lang=zh', '/dental-implant'), 'zh')
  assert.equal(initialAppLocale('/'), 'ms')
  assert.equal(languageBeforeApp('?lang=unknown'), 'en')
  assert.equal(languageBeforeApp('?lang=en'), 'en')
  for (const lang of seoLanguages) {
    assert.equal(languageBeforeApp('', '/'+lang+'/steps'),lang)
    assert.equal(initialAppLocale('/'+lang+'/steps'),lang)
  }
  assert.equal(initialAppLocale('/pt/steps'), 'en')
  storage.set(patientLocalePreferenceKey,'pt')
  assert.equal(initialAppLocale('/'), 'en')
  storage.delete(patientLocalePreferenceKey)
  localeSandbox.navigator = { languages: ['de-DE','id-ID'] }
  assert.equal(initialAppLocale('/'), 'id')
  delete localeSandbox.navigator
  localeSandbox.localStorage = { getItem(){throw Error('storage blocked')} }
  assert.equal(initialAppLocale('/'), 'en')
  assert.equal(languageBeforeApp(''), 'en')
})

test('public pages have unique titles/descriptions and reciprocal language URLs', () => {
  for (const lang of seoLanguages) {
    const titles = new Set(), descriptions = new Set()
    for (const route of seoPublicPaths) {
      const seo = pageSeo(route+'?lang='+lang+'&utm_source=qa')
      const expected = lang
      assert.equal(seo.language,expected)
      assert.equal(seo.indexable,true)
      assert.ok(seo.title.length>18)
      assert.ok(seo.description.length>40)
      if(lang!=='zh') assert.doesNotMatch(seo.title+seo.description,/[\u3400-\u9fff]/)
      assert.equal(titles.has(seo.title),false,route)
      assert.equal(descriptions.has(seo.description),false,route)
      titles.add(seo.title);descriptions.add(seo.description)
      assert.equal(seo.canonical,'https://www.univadoc.com/'+expected+route)
      assert.equal(seo.alternates.length,5)
      for (const alternate of seo.alternates) {
        const other=pageSeo(alternate.url)
        assert.equal(other.alternates.find(item=>item.language===seo.htmlLanguage).url,seo.canonical)
      }
      const graph=seo.jsonLd['@graph']
      const company=graph.find(item=>item['@type']==='Organization')
      assert.equal(company.legalName,'寰宇新辰生物科技有限公司')
      assert.equal(company.email,contacts.exports.publicContacts.email)
      const ids=new Set(graph.map(item=>item['@id']))
      const page=graph.find(item=>['WebPage','MedicalWebPage'].includes(item['@type']))
      if(page.breadcrumb)assert.ok(ids.has(page.breadcrumb['@id']))
      assert.doesNotMatch(JSON.stringify(graph),/"@type":"(?:AggregateRating|Review)"|"ratingValue":/)
    }
  }
})

test('metadata changes replace the original head and strip attribution from canonical URLs', () => {
  let html='<html lang="zh-CN"><head><title>old</title><meta name="description" content="old"></head><body><div id="app"></div></body></html>'
  html=seoDocument(html,'/dental?lang=en')
  html=seoDocument(html,'/hospitals?lang=pt')
  assert.equal((html.match(/<title>/g)||[]).length,1)
  assert.equal((html.match(/name="description"/g)||[]).length,1)
  assert.equal((html.match(/rel="canonical"/g)||[]).length,1)
  assert.match(html,/<html lang="en">/)
  assert.match(html,/Hospitals/)
  assert.doesNotMatch(html,/Dental Treatment in China/)
})

test('patient records and nonpublic workflows never publish SEO links or structured medical data', () => {
  for (const route of ['/report?submissionNo=qa','/report?sourceSubmissionNo=qa','/?report=qa','/dental?token=qa','/professional-report','/hospital','/does-not-exist']) {
    const seo=pageSeo(route,'en')
    assert.equal(seo.indexable,false,route)
    assert.match(seo.robots,/noindex/)
    assert.equal(seo.canonical,null)
    assert.equal(seo.alternates.length,0)
    assert.equal(seo.jsonLd,null)
    assert.doesNotMatch(seoDocument('<html><head></head><body></body></html>',route),/application\/ld\+json|rel="canonical"/)
  }
})

test('legacy guide and mobile doctor states use the real content canonical', () => {
  assert.equal(pageSeo('/steps/toolkit-detail?article=visa&lang=en').canonical,'https://www.univadoc.com/en/guides/visa')
  assert.equal(pageSeo('/dental?step=2&doctor=che-yinglin&detail=1&lang=en').canonical,'https://www.univadoc.com/en/dental/doctors/che-yinglin')
  assert.equal(pageSeo('/dental?step=3&lang=en').canonical,'https://www.univadoc.com/en/dental')
  const records=require('../src/data/dentalPhysicians.json').records
  for(const doctor of records) assert.match(pageSeo('/dental/doctors/'+doctor.slug+'?lang=zh').title,new RegExp(doctor.name))
})

test('every published patient route has metadata when new routes are added', () => {
  const router=fs.readFileSync(path.resolve('src/router/index.ts'),'utf8')
  const routes=[...router.matchAll(/path: '([^']*)',\s*name: 'patient-[^']+'/g)].map(match=>'/'+match[1])
  for(const route of routes){
    if(route.includes(':')||['/cost','/cost-generated','/equipment','/visa','/professional-report','/my-services'].includes(route))continue
    assert.ok(seoPublicPaths.includes(route),route+': missing SEO metadata')
  }
})

test('the public cache separates page/language shells and bypasses private URLs', async () => {
  const listeners={},stored=new Map(),requests=[]
  const cache={match:async key=>stored.get(key),put:async(key,response)=>stored.set(key,response)}
  const source=fs.readFileSync(path.resolve('src/bootstrap/patientCacheWorker.js'),'utf8')
    .replace('__PUBLIC_ROUTES__',JSON.stringify(['/','/dental','/dental-implant','/report']))
    .replace('__SHELL_URL__',JSON.stringify('/patient-shell/default.html'))
    .replace('__SEO_SHELLS__',JSON.stringify({'/en/':'/patient-shell/home-en.html','/en/dental':'/patient-shell/dental-en.html','/ms/dental':'/patient-shell/dental-ms.html','/en/dental-implant':'/patient-shell/implant-en.html','/zh/dental-implant':'/patient-shell/implant-zh.html'}))
    .replace('__PATIENT_DEFAULT_LOCALE__',JSON.stringify(defaultPatientLocale))
    .replace('__PATIENT_LOCALES__',JSON.stringify(seoLanguages))
    .replace('__PRIVATE_QUERY_PATTERN__',JSON.stringify(sandbox.exports.privateQueryPattern))
  vm.runInNewContext(source,{
    URL,Response,console,caches:{open:async()=>cache},
    self:{location:{origin:'https://www.univadoc.com'},addEventListener:(name,listener)=>listeners[name]=listener},
    fetch:async url=>{requests.push(url);return new Response(String(url),{headers:{'content-type':'text/html','cache-control':'public, immutable'}})},
  })
  async function navigate(path){
    let result
    listeners.fetch({request:{method:'GET',mode:'navigate',headers:new Headers(),url:'https://www.univadoc.com'+path},respondWith:value=>{result=value}})
    return result
  }
  for (const path of ['/', '/?lang=en','/dental?lang=en','/dental?lang=pt','/pt/dental','/en/dental/', '/ms/dental?lang=zh', '/en/dental?token=qa']) {
    assert.equal(await navigate(path),undefined,path)
  }
  assert.equal(await (await navigate('/en/')).text(),'/patient-shell/home-en.html')
  assert.equal(await (await navigate('/en/dental-implant?utm_source=qa')).text(),'/patient-shell/implant-en.html')
  assert.equal(await (await navigate('/zh/dental-implant')).text(),'/patient-shell/implant-zh.html')
  assert.equal(await (await navigate('/en/dental')).text(),'/patient-shell/dental-en.html')
  assert.equal(await (await navigate('/ms/dental')).text(),'/patient-shell/dental-ms.html')
  await navigate('/en/dental?utm_source=test')
  assert.equal(requests.length,5,'repeat visit must reuse the cached localized shell')
  for(const route of ['/report?submissionNo=qa','/dental?sourceSubmissionNo=qa','/dental?token=qa','/dental?detail=1&doctor=che-yinglin','/professional-report','/api/report-submissions/qa'])assert.equal(await navigate(route),undefined,route)
})

test('nginx allows every advertised sitemap page to open directly', () => {
  const config=fs.readFileSync(path.resolve('ops/nginx/patient-spa-routes.conf'),'utf8')
  const rules=[...config.matchAll(/if \(\$uri ~ "([^"]+)"\)/g)].map(match=>new RegExp(match[1]))
  for(const route of seoPublicPaths)if(route!=='/')assert.ok(rules.some(rule=>rule.test(route)),route+': missing direct nginx route')
})
