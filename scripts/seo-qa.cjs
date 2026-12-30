const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium, devices } = require('playwright-core')
const origin = process.env.QA_BASE || 'http://127.0.0.1:5226'
const out = path.resolve(process.env.QA_OUT || 'artifacts/seo-20261202')
const dist = path.resolve(process.env.QA_DIST || 'artifacts/seo-20261202/dist')
const entries = Object.keys(JSON.parse(fs.readFileSync(path.join(dist,'seo-entry-map.json'),'utf8')).pages)
const raw = [], rendered = [], errors = []
async function checkHead(page, key) {
  const head=await page.evaluate(()=>({title:document.title,descriptions:[...document.head.querySelectorAll('meta[name=description]')].map(el=>el.content),canonicals:[...document.head.querySelectorAll('link[rel=canonical]')].map(el=>el.href),alternates:[...document.head.querySelectorAll('link[rel=alternate][hreflang]')].map(el=>({lang:el.hreflang,url:el.href})),robots:document.querySelector('meta[name=robots]')?.content,language:document.documentElement.lang,jsonLd:[...document.querySelectorAll('script[type="application/ld+json"]')].map(el=>JSON.parse(el.textContent)),width:innerWidth,scrollWidth:document.documentElement.scrollWidth}))
  const lang=key.split('/')[1]
  assert.equal(head.descriptions.length,1,key)
  assert.equal(head.canonicals.length,1,key)
  assert.equal(head.canonicals[0],'https://www.univadoc.com'+key,key)
  assert.ok(head.alternates.every(link=>new URL(link.url).origin==='https://www.univadoc.com'),key)
  assert.equal(head.alternates.length,5,key)
  assert.ok(head.title.includes('Univadoc'),key)
  if(lang!=='zh')assert.doesNotMatch(head.title+head.descriptions[0],/[\u3400-\u9fff]/,key)
  const faq=['/trust','/dental/implants','/insurance'].includes(key.slice(3))
  assert.equal(head.jsonLd.length,faq ? 2 : 1,key)
  if(faq)assert.ok(head.jsonLd.some(schema=>schema['@type']==='FAQPage'),key)
  assert.ok(head.jsonLd.some(schema=>schema['@graph']?.some(item=>item.url===head.canonicals[0])),key)
  return head
}
async function main(){
 fs.mkdirSync(out,{recursive:true})
 const browser=await chromium.launch({channel:'chrome'})
 try {
  // Raw HTTP HTML checks exercise server selection without executing JavaScript.
  const client=await browser.newContext({javaScriptEnabled:false,serviceWorkers:'block'})
  await client.route('**/*',r=>r.request().url().startsWith(origin+'/') ? r.continue() : r.abort())
  const workers=Array.from({length:4},async(_,i)=>{
   const page=await client.newPage()
   try{for(let index=i;index<entries.length;index+=4){
    const key=entries[index]
    const response=await page.goto(origin+key,{waitUntil:'domcontentloaded'})
    assert.equal(response.status(),200,key)
    const head=await checkHead(page,key)
    raw.push({url:key,title:head.title,description:head.descriptions[0],canonical:head.canonicals[0],language:head.language})
   }}finally{await page.close()}
  })
  await Promise.all(workers)
  await client.close()
  console.log('Raw HTML checked:',raw.length)
  for(const width of [1440,390]){
   const context=await browser.newContext({...(width===390?devices['iPhone 13']:{}),viewport:{width,height:900},deviceScaleFactor:1,reducedMotion:'reduce'})
   const page=await context.newPage()
   await page.route('**/*',r=>r.request().url().startsWith(origin+'/') && r.request().method()==='GET' && !r.request().url().startsWith(origin+'/api/') ? r.continue() : r.abort())
   page.on('pageerror',e=>errors.push(e.message))
   try{
    for(const key of entries){
     const lang=key.slice(1,3), route=key.slice(3)
     await page.goto(origin+key,{waitUntil:'domcontentloaded'})
     await page.waitForFunction(()=>document.documentElement.dataset.huanyuAppReady==='true')
     const head=await checkHead(page,key)
     assert.equal(head.width>=head.scrollWidth,true,key+': overflow')
     const state=await page.evaluate(async () => {
       await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
       const menu = document.querySelector('.mobile-navigation-trigger')
       if (menu?.getBoundingClientRect().width) {
         menu.click()
         await new Promise(resolve => requestAnimationFrame(resolve))
       }
       const links=[...document.querySelectorAll('a[href]')].filter(a =>
         a.origin === location.origin && !/^\/(?:go\/wa|static-assets\/|images\/|assets\/)/.test(a.pathname))
       return {
         lang: document.documentElement.dataset.patientLocale,
         links: links.map(a=>a.pathname+a.search),
         oldBrand: /Joyful|Huanyu\s+Medical|Universal Doctor/i.test(document.body.innerText),
       }
     })
     assert.equal(state.lang,lang,key)
     assert.equal(state.oldBrand,false,key)
     for(const link of state.links) {
       assert(link.startsWith('/'+lang+'/') && !/[?&]lang=/.test(link),key+' links to '+link)
     }
     rendered.push({width,key,title:head.title,canonical:head.canonicals[0],overflow:false,links:state.links.length})
     if(lang==='en'&&['/','/dental'].includes(route))await page.screenshot({path:path.join(out,`seo-${route==='/'?'home':'dental'}-${width}.png`)})
    }
    await page.goto(origin+'/en/')
    await page.waitForFunction(()=>document.documentElement.dataset.huanyuAppReady==='true')
    const nav=page.locator('a[href*="/hospitals"]:visible').first()
    await nav.evaluate(el=>el.scrollIntoView({block:'center'}))
    await nav.click()
    await page.waitForURL(url=>url.pathname==='/en/hospitals')
    await checkHead(page,'/en/hospitals')
    await page.goBack()
    await page.waitForURL(url=>url.pathname==='/en/')
    // popstate changes the address before the router commits the home view.
    await page.waitForSelector('main .home-revision',{state:'attached'})
    await checkHead(page,'/en/')
    await page.goto(origin+'/en/report?submissionNo=synthetic-qa-missing')
    await page.waitForFunction(()=>document.querySelector('meta[name=robots]')?.content.includes('noindex'))
    assert.equal(await page.locator('link[rel=canonical]').count(),0)
   }finally{await context.close()}
  }
  assert.deepEqual(errors,[])
 }finally{
  await browser.close()
  fs.writeFileSync(path.join(out,'seo-qa.json'),JSON.stringify({origin,raw,rendered,errors},null,2)+'\n')
 }
 console.log('Rendered checks:',rendered.length,'internal links:',rendered.reduce((n,item)=>n+item.links,0),'runtime errors:',errors.length)
}
main().catch(error=>{console.error(error);process.exitCode=1})
