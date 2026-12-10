const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium, devices } = require('/Users/hhm/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const origin = process.env.QA_BASE || 'http://127.0.0.1:5226'
const out = path.resolve(process.env.QA_OUT || 'artifacts/seo-20261202')
const dist = path.resolve(process.env.QA_DIST || 'artifacts/seo-20261202/dist')
const entries = Object.keys(JSON.parse(fs.readFileSync(path.join(dist,'seo-entry-map.json'),'utf8')).pages)
const raw = [], rendered = [], errors = []
async function checkHead(page, key) {
  const head=await page.evaluate(()=>({title:document.title,descriptions:[...document.head.querySelectorAll('meta[name=description]')].map(el=>el.content),canonicals:[...document.head.querySelectorAll('link[rel=canonical]')].map(el=>el.href),alternates:[...document.head.querySelectorAll('link[rel=alternate][hreflang]')].map(el=>({lang:el.hreflang,url:el.href})),robots:document.querySelector('meta[name=robots]')?.content,language:document.documentElement.lang,jsonLd:[...document.querySelectorAll('script[type="application/ld+json"]')].map(el=>JSON.parse(el.textContent)),width:innerWidth,scrollWidth:document.documentElement.scrollWidth}))
  const lang=new URL(key,origin).searchParams.get('lang')
  assert.equal(head.descriptions.length,1,key)
  assert.equal(head.canonicals.length,1,key)
  assert.equal(head.canonicals[0],'https://www.huanyumedical.com'+key,key)
  assert.equal(head.alternates.length,6,key)
  assert.ok(head.title.includes('Univadoc')||head.title.includes('寰宇云医'),key)
  if(lang!=='zh')assert.doesNotMatch(head.title+head.descriptions[0],/[\u3400-\u9fff]/,key)
  assert.equal(head.jsonLd.length,1,key)
  return head
}
async function main(){
 fs.mkdirSync(out,{recursive:true})
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
 try {
  // Raw HTTP HTML checks exercise server selection without executing JavaScript.
  const client=await browser.newContext({javaScriptEnabled:false,serviceWorkers:'block'})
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
   page.on('pageerror',e=>errors.push(e.message))
   try{
    for(const lang of ['zh','en','id','ms','pt'])for(const route of ['/','/dental','/hospitals','/guides/visa']){
     const key=route+'?lang='+lang
     await page.goto(origin+key,{waitUntil:'domcontentloaded'})
     await page.waitForFunction(()=>document.documentElement.dataset.huanyuAppReady==='true')
     const head=await checkHead(page,key)
     assert.equal(head.width>=head.scrollWidth,true,key+': overflow')
     rendered.push({width,key,title:head.title,canonical:head.canonicals[0],overflow:false})
     if(lang==='en'&&['/','/dental'].includes(route))await page.screenshot({path:path.join(out,`seo-${route==='/'?'home':'dental'}-${width}.png`)})
    }
    await page.goto(origin+'/?lang=en')
    await page.waitForFunction(()=>document.documentElement.dataset.huanyuAppReady==='true')
    const nav=page.locator('a[href*="/hospitals"]').first()
    await nav.evaluate(el=>el.scrollIntoView({block:'center'}))
    await nav.click()
    await page.waitForURL('**/hospitals?lang=en')
    await checkHead(page,'/hospitals?lang=en')
    await page.goBack()
    await page.waitForURL('**/?lang=en')
    await checkHead(page,'/?lang=en')
    await page.goto(origin+'/report?lang=en&submissionNo=synthetic-qa-missing')
    await page.waitForFunction(()=>document.querySelector('meta[name=robots]')?.content.includes('noindex'))
    assert.equal(await page.locator('link[rel=canonical]').count(),0)
   }finally{await context.close()}
  }
  assert.deepEqual(errors,[])
 }finally{
  await browser.close()
  fs.writeFileSync(path.join(out,'seo-qa.json'),JSON.stringify({origin,raw,rendered,errors},null,2)+'\n')
 }
 console.log('Rendered checks:',rendered.length,'runtime errors:',errors.length)
}
main().catch(error=>{console.error(error);process.exitCode=1})
