const {test} = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const ts = require('typescript')
const fs = require('node:fs')
const code = ts.transpileModule(fs.readFileSync('src/utils/marketingPixel.ts','utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText
function fixture(referrer = '') {
  const scripts = [], listeners = {}
  class Element {
    constructor(origin) { this.origin = new URL(origin).origin; this.pathname = new URL(origin).pathname }
    closest() { return this }
  }
  const env = {
    exports: {}, URL, window: {}, Element,
    require: () => ({seoPublicPaths:['/', '/about', '/dental-implant', '/report']}),
    document: {referrer, createElement: () => ({}), head:{appendChild: s => scripts.push(s)},
      addEventListener: (name, fn) => { listeners[name] = fn }}
  }
  vm.runInNewContext(code, env)
  return {
    scripts,
    go(path) { env.location = new URL(path,'https://www.huanyumedical.com'); env.exports.trackMarketingPage() },
    click(origin) { listeners.click({isTrusted:true,type:'click',button:0,target:new Element(origin)}) },
    calls() { return Array.from(env.window.fbq.queue, args => Array.from(args)) }
  }
}
test('one init, no language duplicates, no event parameters, only implant WhatsApp clicks', () => {
  const f = fixture()
  f.go('/'); f.click('https://www.huanyumedical.com/go/wa')
  f.go('/dental-implant?fbclid=Ab_123')
  f.go('/dental-implant?lang=zh')
  f.click('https://wa.me.invalid'); f.click('https://www.huanyumedical.com/go/wa')
  f.go('/about'); f.click('https://www.huanyumedical.com/go/wa')
  assert.equal(f.scripts.length,1)
  assert.deepEqual(f.calls(), [
    ['set','autoConfig',false,'1893648941832194'], ['init','1893648941832194'],
    ['track','PageView'],['track','PageView'],['track','ViewContent'],['track','Contact'],['track','PageView']
  ])
})
test('no initial script for sensitive URLs or a private referrer', () => {
  const f = fixture()
  for (const path of ['/hospital','/report','/professional-report','/?token=x','/dental-implant?age=18','/dental-implant?submissionNo=x']) f.go(path)
  assert.equal(f.scripts.length,0)
  const g = fixture('https://www.huanyumedical.com/report?token=x')
  g.go('/dental-implant')
  assert.equal(g.scripts.length,0)
})
