// Dist served with the production route map. Use a fresh browser page for every URL.
// Never send forms, tracking, media, API or messaging requests.
const { chromium, webkit } = require('playwright-core')
const fs = require('node:fs')
const path = require('node:path')
const base = process.env.QA_BASE || 'http://127.0.0.1:4330'
if (!['http://127.0.0.1:4330','https://www.univadoc.com'].includes(base)) throw Error('Unexpected QA host')
const out = process.env.QA_OUT || 'artifacts/patient-first-frame'
fs.mkdirSync(out,{recursive:true})
const pages = Object.keys(JSON.parse(fs.readFileSync(path.join(process.env.QA_DIST || 'dist','seo-entry-map.json'))).pages)
for (const lang of ['en','zh','id','ms']) {
  for(const route of ['/my-services','/professional-report','/dental?step=2','/dental?step=3']) pages.push('/'+lang+route)
}
const widths = (process.env.WIDTHS||'390,1440').split(',').map(Number)
const focus = process.env.FOCUS && new RegExp(process.env.FOCUS)
const jobs = widths.flatMap(width => pages.filter(url=>!focus||focus.test(url)).map(url=>({width,url})))
const slow = Number(process.env.DELAY||400)
const results = []
fs.writeFileSync(path.join(out,'frames.jsonl'),'')
const wait = ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function inspect(browser,{width,url}) {
  const height = width===390?844:width<701?860:900
  const page=await browser.newPage({viewport:{width,height},isMobile:width<701,hasTouch:width<701,serviceWorkers:'block',reducedMotion:'reduce'})
  const errors=[], delayed=new Set()
  const target=base+url
  try{
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',async route=>{
      const r=route.request(),u=new URL(r.url())
      if(u.origin!==base || r.method()!=='GET'||/^\/(api|go)\//.test(u.pathname)||r.resourceType()==='media') return route.abort()
      if(/\/(MobileHome|DentalProjectSelection|DentalDesktopFlow)-[^/]+\.js$/.test(u.pathname)){
        delayed.add(u.pathname.split('/').at(-1).split('-')[0])
        if(slow)await wait(slow)
      }
      await route.continue()
    })
    await page.addInitScript(()=>{
      const a=window.frameAudit={first:null,lowest:Infinity,visible:0,frames:0,footerShift:0}
      if (PerformanceObserver.supportedEntryTypes?.includes('layout-shift')) new PerformanceObserver(list=>{
        for(const e of list.getEntries())if(!e.hadRecentInput&&e.sources.some(s=>s.node?.closest?.('#site-footer')))a.footerShift+=e.value
      }).observe({type:'layout-shift',buffered:true})
      function probe(){
        const f=document.getElementById('site-footer')
        if(f&&!document.getElementById('huanyu-boot')&&f.offsetHeight){
          const y=Math.round(f.getBoundingClientRect().top)
          a.first??=y
          a.last=y
          a.lowest=Math.min(a.lowest,y)
          a.frames++
          if(y<innerHeight&&getComputedStyle(f).visibility!=='hidden') a.visible++
        }
        requestAnimationFrame(probe)
      }
      requestAnimationFrame(probe)
    })
    const response=await page.goto(target,{waitUntil:'domcontentloaded',timeout:40000})
    if(response.status()!==200)throw Error('HTTP '+response.status())
    await page.waitForSelector('html[data-huanyu-app-ready=true] main',{state:'attached'})
    await page.waitForTimeout((/^(\/..\/|\/..\/dental(?:\?.*)?)$/.test(url)?slow:0)+Number(process.env.SETTLE||400))
    const data=await page.evaluate(()=>{
      const f=document.getElementById('site-footer')
      return {...window.frameAudit,lang:document.documentElement.dataset.patientLocale,links:f?.querySelectorAll('a').length,
        bottom:f?Math.round(f.getBoundingClientRect().bottom):null,scrollY,overflow:document.documentElement.scrollWidth-innerWidth,main:document.querySelector('main')?.offsetHeight}
    })
    const flash=data.visible>0 && data.last>data.lowest+Math.min(180,height/4)
    const expected = url.endsWith('/') && width < 701 ? 'MobileHome'
      : url.endsWith('/dental') ? 'DentalProjectSelection'
      : url.includes('/dental?step=') && width > 900 ? 'DentalDesktopFlow' : null
    const missingBody = !!expected && !delayed.has(expected)
    const bad=missingBody || flash || data.footerShift>=0.1 || !data.frames || !data.links || !data.main || data.lang!==url.slice(1,3) || data.overflow>1 || !!errors.length
    if(process.env.SHOTS && /^\/en\/(dental)?$/.test(url))await page.screenshot({path:path.join(out,(url.endsWith('/')?'home':'dental')+'-'+width+'.png')})
    return {width,url,...data,missingBody,delayed:[...delayed],errors,flash,bad}
  }catch(e){return {width,url,bad:true,error:String(e).slice(0,300),errors}}
  finally{await page.close()}
}
async function run(){
 const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({channel:'chrome'})
 try{
   await Promise.all(Array.from({length:Number(process.env.WORKERS||5)},async()=>{
     while(jobs.length){
      const row=await inspect(browser,jobs.shift())
      results.push(row)
      fs.appendFileSync(path.join(out,'frames.jsonl'),JSON.stringify(row)+'\n')
      if(row.bad)console.log(JSON.stringify(row))
     }
   }))
 }finally{await Promise.race([browser.close(),wait(4000)])}
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(results,null,2))
 console.log('total',results.length,'flash',results.filter(x=>x.flash).length,'failed',results.filter(x=>x.bad).length)
 if(!results.length||results.some(x=>x.bad))process.exitCode=1
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>process.exit(process.exitCode||0))
