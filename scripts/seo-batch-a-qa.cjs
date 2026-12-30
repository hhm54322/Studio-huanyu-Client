// Run against local Nginx or the released website. No patient or advertising requests.
const assert = require('node:assert/strict')
const {chromium} = require('playwright-core')
const fs = require('node:fs')
const out = process.argv[2] || 'artifacts/batch-a/qa'
fs.mkdirSync(out,{recursive:true})
const base=process.env.QA_BASE || 'http://127.0.0.1:4330'
assert(['http://127.0.0.1:4330','https://www.univadoc.com'].includes(base))
const nav='.patient-desktop-navigation:visible'
const ready='html[data-huanyu-app-ready=true] main'
const languages=['en','id','ms','zh']
const check = async (page, path, status=200) => {
  const res=await page.goto(base+path,{waitUntil:'domcontentloaded'})
  assert.equal(res.status(),status,path)
  if(status===200)await page.waitForSelector(ready,{state:'attached'})
}
async function navigation(page,lang) {
  const prefix='/'+lang
  await check(page,prefix+'/')
  const selector=nav+' a.patient-desktop-navigation__link'
  await page.waitForSelector(selector)
  const plain=await page.locator(selector).evaluateAll(links=>links.map(a=>a.getAttribute('href')))
  const all=plain.map(href=>({href}))
  for(const group of ['services','hospitals']){
    await page.locator(nav+' [data-navigation-trigger="'+group+'"]').click()
    const menu=page.locator('#patient-navigation-'+group+' a')
    await menu.first().waitFor()
    const urls=await menu.evaluateAll(links=>links.map(a=>a.getAttribute('href')))
    for(const href of urls)all.push({href,group})
    await page.keyboard.press('Escape')
  }
  const paths=all.map(({href})=>new URL(href,base).pathname)
  for(const slug of ['/','/why-china','/trust','/about','/news','/cases','/insurance','/my-services','/dental','/hospitals','/doctors','/diseases-technologies']){
    assert(paths.includes(prefix+slug),slug+' missing from '+paths.join(','))
  }
  for (const {href,group} of all) {
    assert(href.startsWith(prefix+'/') && !href.includes('lang='),href)
    if (group) await page.locator(nav+' [data-navigation-trigger="'+group+'"]').click()
    const link=page.locator((group?'#patient-navigation-'+group+' a':selector)+'[href="'+href+'"]').first()
    await link.click()
    const target=new URL(href,base)
    await page.waitForURL(url=>url.pathname===target.pathname)
    const reload=await page.reload({waitUntil:'domcontentloaded'})
    assert.equal(reload.status(),200,href)
    await page.waitForSelector(ready,{state:'attached'})
    assert.equal(await page.locator('html').getAttribute('data-patient-locale'),lang,href)
    assert.equal(new URL(page.url()).pathname,target.pathname)
  }
  console.log('A-01',lang,all.length,'navigation clicks and reloads')
}
async function mobileNavigation(page,lang){
  await page.setViewportSize({width:390,height:844})
  const root='/'+lang+'/'
  await check(page,root)
  const menu='#patient-mobile-navigation'
  const open=async()=>{
    await page.locator('.mobile-navigation-trigger:visible').click()
    await page.locator(menu+' a[href="'+root+'trust"]').waitFor()
  }
  await open()
  const links=await page.locator(menu+' a:visible').evaluateAll(ls=>ls.map(a=>a.getAttribute('href')))
  assert.equal(links.length,10)
  await page.keyboard.press('Escape')
  for(const href of [...links,root+'diseases-technologies']){
    assert(href.startsWith(root) && !href.includes('lang='),href)
    await open()
    if(href===root+'diseases-technologies') await page.locator(menu+' button[aria-expanded=false]').first().click()
    await page.locator(menu+' a[href="'+href+'"]').first().click()
    await page.waitForURL(u=>u.pathname===new URL(href,base).pathname)
    const res=await page.reload({waitUntil:'domcontentloaded'})
    assert.equal(res.status(),200,href)
    await page.waitForSelector(ready,{state:'attached'})
    assert.equal(await page.locator('html').getAttribute('data-patient-locale'),lang,href)
  }
  console.log('A-01',lang,links.length+1,'mobile navigation clicks and reloads')
}
async function missing(page,lang){
  await check(page,'/'+lang+'/missing-seo-a',404)
  for(const sel of ['header','nav','footer','main a[href="/'+lang+'/"]','main a[href^="/go/wa"]'])assert(await page.locator(sel).first().isVisible(),sel)
  assert.equal(await page.locator('nav a[lang]').count(),4)
  await page.screenshot({path:out+'/404-'+lang+'.png'})
  await page.setViewportSize({width:390,height:844})
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.screenshot({path:out+'/mobile404-'+lang+'.png',fullPage:true})
  const next=languages[(languages.indexOf(lang)+1)%languages.length]
  for(const target of [next,lang]){
    const [res] = await Promise.all([
      page.waitForResponse(r=>r.request().isNavigationRequest() && r.url()===base+'/'+target+'/missing-seo-a'),
      page.locator('nav a[lang="'+target+'"]').click(),
    ])
    assert.equal(res.status(),404)
    assert.equal((await page.context().cookies()).find(c=>c.name==='univadoc_locale')?.value,target)
  }
  await page.locator('main a[href="/'+lang+'/"]').click()
  await page.waitForSelector(ready,{state:'attached'})
  assert.equal(new URL(page.url()).pathname,'/'+lang+'/')
  console.log('A-02',lang,'404 and return')
}
async function switcher(page,mobile){
  await page.setViewportSize(mobile?{width:390,height:844}:{width:1600,height:900})
  const suffix='/steps?utm_source=qa#before'
  await check(page,'/zh'+suffix)
  const panel=mobile?'#patient-mobile-language':'#patient-navigation-language'
  for(const code of languages){
    await page.locator(mobile?'.mobile-language-trigger:visible':nav+' [data-navigation-trigger="language"]').click()
    const anchors=page.locator(panel+' a[hreflang]')
    await anchors.first().waitFor()
    assert.deepEqual((await anchors.evaluateAll(ls=>ls.map(a=>a.getAttribute('href')))).sort(),languages.map(l=>'/'+l+suffix))
    await page.locator(panel+' a[hreflang="'+code+'"]').click()
    await page.waitForURL(base+'/'+code+suffix)
    assert.equal(await page.locator('html').getAttribute('data-patient-locale'),code)
    assert.equal((await page.context().cookies()).find(c=>c.name==='univadoc_locale')?.value,code)
  }
  if(mobile) {
    await check(page,'/en/trust')
    const ids=()=>page.locator('#patient-faq-schema').evaluate(el=>JSON.parse(el.textContent).mainEntity.length)
    const first=page.locator('[aria-controls="trust-faq-answer-0"]')
    await first.waitFor()
    assert.equal(await ids(),4)
    for (const expanded of ['true','false']) {
      await first.click()
      assert.equal(await first.getAttribute('aria-expanded'),expanded)
      assert.equal(await ids(),4)
    }
  }
  await check(page,'/en/dental-implant')
  const select=page.locator('.implant-muse select.lang')
  await select.waitFor()
  assert.equal(await select.locator('option').count(),4)
  await select.selectOption('ms')
  await page.waitForURL(base+'/ms/dental-implant')
  console.log('A-05 to A-07',mobile?'mobile':'desktop','language links, preference and implant selector')
}
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try {
  const jobs=Object.fromEntries([...languages.map(lang=>[lang,async p=>{await navigation(p,lang);await missing(p,lang);await mobileNavigation(p,lang)}]),['mobile',p=>switcher(p,true)],['desktop',p=>switcher(p,false)]])
  const tests=process.argv.slice(3)
  const results=await Promise.allSettled((tests.length?tests:Object.keys(jobs)).map(async name=>{
    const page=await browser.newPage({viewport:{width:1600,height:900},serviceWorkers:'block',reducedMotion:'reduce'})
    page.setDefaultTimeout(base.startsWith('https:') ? 40000 : 12000)
    await page.route('**/*',r=>r.request().url().startsWith(base+'/')&&r.request().method()==='GET'&&r.request().resourceType()!=='media'&&!r.request().url().includes('/api/') ? r.continue():r.abort())
    try { await jobs[name](page) }
    catch(e){ console.error(name,page.url(),e); await page.screenshot({path:out+'/error-'+name+'.png',timeout:3000}); throw e }
    finally { await page.close() }
  }))
  assert(results.every(r=>r.status==='fulfilled'),'One or more browser checks failed')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
