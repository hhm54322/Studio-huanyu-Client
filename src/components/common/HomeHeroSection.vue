<script setup lang="ts">
import { useSiteCopy } from '@/i18n/siteCopy'
const { tx, localized } = useSiteCopy()

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import HomeFigmaSection from './HomeFigmaSection.vue'
import HomeSourceNode from './HomeSourceNode.vue'
import { homeDesktopNodes } from '@/data/homeSourceRegistry'
import { homeFigmaActions } from '@/data/homeFigmaActions'
import { useAutoplayCarousel } from '@/composables/useAutoplayCarousel'

const emit=defineEmits<{ activate:[action:string,event:MouseEvent] }>()
const root=ref<HTMLElement|null>(null)
const {activeIndex:active,select:selectSlide}=useAutoplayCarousel(root,4,{initialIndex:3})
const width=ref(typeof window==='undefined'?1440:window.innerWidth)
const mobileOrder=[3,0,1,2]
// The design's monthly count is an unfilled placeholder. Keep the supported
// specialties while omitting the unknown number until it is provided.
const heroTexts = { '143:1239': '覆盖肿瘤、齿科、康养、心脑血管等专科' }
const states=[
  {frame:'143:1190',content:'143:1196',image:'143:1194',previous:'143:1211',next:'143:1214',dots:['143:1218','143:1219','143:1220','143:1221']},
  {frame:'143:1222',content:'143:1228',image:'143:1226',previous:'143:1240',next:'143:1243',dots:['143:1247','143:1248','143:1249','143:1250']},
  {frame:'143:1251',content:'143:1256',image:'143:1255',previous:'143:1288',next:'143:1291',dots:['143:1295','143:1296','143:1297','143:1298']},
  {frame:'1523:33',content:'1523:47',image:'1523:37',previous:'1523:64',next:'1523:67',dots:['1523:71','1523:72','1523:73','1523:74']},
]
const selected=computed(()=>states[active.value]!)
const preloadedHeroImages = new Map<string, HTMLImageElement>()
let heroWarmup: number | undefined
let disposed = false
async function warmHeroImages() {
  if (width.value <= 700) return
  // Finish the visible bitmap first. Sequential, low-priority warming then
  // follows playback order without competing with the first hero request.
  const initial = active.value
  for (let offset = 0; offset < states.length; offset++) {
    if (disposed) return
    if (offset && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const state = states[(initial + offset) % states.length]!
    const css = homeDesktopNodes.get(state.image)?.css || ''
    const url = css.match(/url\((?:["']?)([^)"']+)/)?.[1]
    if (!url || preloadedHeroImages.has(url)) continue
    const image = new Image()
    image.decoding = 'async'
    image.fetchPriority = offset ? 'low' : 'high'
    image.src = url
    preloadedHeroImages.set(url, image)
    try { await image.decode() } catch { /* Keep manual navigation available if warming fails. */ }
  }
}
const actions={...homeFigmaActions,'143:1206':{href:'/report'},...Object.fromEntries(states.flatMap(state=>[
  [state.previous,{action:'hero:previous',label:'上一张'}],
  [state.next,{action:'hero:next',label:'下一张'}],
  ...state.dots.map((id,index)=>[id,{action:`hero:${index}`,label:`第${index+1}张`}]),
])),...Object.fromEntries(['1528:130','1528:131','1528:132','1528:133'].map((id,index)=>[id,{action:`hero:${mobileOrder[index]}`,label:`第${index+1}张`}]))}
const mobileStyles=computed(()=>{
  const node=homeDesktopNodes.get(selected.value.content)!
  const all:Record<string,string>={}
  function walk(item:typeof node) {
    all[item.id]='max-width:100%;'
    if(item.type==='TEXT') all[item.id]+='width:auto;height:auto;white-space:pre-wrap;overflow-wrap:anywhere;'
    else if(!item.svg) all[item.id]+='width:100%;height:auto;'
    item.children.forEach(walk)
  }
  walk(node)
  return all
})
const attributes=computed(()=>Object.fromEntries([...selected.value.dots.map((id,index)=>[id,{'aria-pressed':index===active.value}]),...['1528:130','1528:131','1528:132','1528:133'].map((id,index)=>[id,{'aria-pressed':mobileOrder[index]===active.value}])] ))
const styles=computed(()=>{
  const fullBleed:Record<string,string>={}
  if(width.value>1440) {
    const frame=homeDesktopNodes.get(selected.value.frame)!
    const extra=width.value-frame.width
    // Stretch the background chain, retaining the source copy's 1280px
    // centred container rather than enlarging its type on wider screens.
    function stretch(node:typeof frame) {
      if(node.id===frame.id) fullBleed[node.id]=`width:${width.value}px;transform:translateX(${-extra/2}px);`
      else if(node.width>=frame.width || node.css.includes('linear-gradient') && node.width>frame.width/2) fullBleed[node.id]=`width:${node.width*width.value/frame.width}px;`
      node.children.forEach(stretch)
    }
    stretch(frame)
    // The selected third-slide bitmap is a source crop. Its old fixed pixel
    // background-size left the extended element unpainted on wide screens.
    if (active.value === 2) fullBleed[selected.value.image] += 'background-size:cover;background-position:center;'
    const content=homeDesktopNodes.get(selected.value.content)!
    fullBleed[content.id]=`left:${content.x+extra/2}px;`
    const next=homeDesktopNodes.get(selected.value.next)!
    fullBleed[next.id]=`left:${next.x+extra}px;`
    const dots=frame.children.find(node=>node.children.some(child=>child.id===selected.value.dots[0]))!
    fullBleed[dots.id]=`left:${dots.x+extra/2}px;`
  }
  if (localized.value && width.value > 700) {
    // Long translations must stay on the copy side of the authored hero
    // artwork; let each source node grow vertically within that column.
    for (const id of ['143:1196', '143:1197', '143:1202', '143:1203', '143:1204',
      '143:1228', '143:1230', '143:1237', '143:1238', '143:1239',
      '143:1256', '143:1257', '143:1258', '143:1266', '143:1273', '143:1280', '143:1287',
      '1523:47', '1523:53', '1523:54', '1523:55']) {
      fullBleed[id] = `${fullBleed[id] || ''}max-width:700px;`
    }
    // This slide contains four longer assurance points. Keep the full copy in
    // the original hero height so automatic transitions do not shift the page.
    fullBleed['143:1258'] += 'font-size:40px;line-height:46px;'
    fullBleed['143:1259'] = 'width:636px;top:76px;'
    ;['143:1260', '143:1267', '143:1274', '143:1281'].forEach((id,index) => {
      fullBleed[id] = `width:636px;top:${index * 66}px;`
    })
    for (const id of ['143:1261', '143:1268', '143:1275', '143:1282']) fullBleed[id] = 'width:636px;'
    for (const id of ['143:1265', '143:1272', '143:1279', '143:1286']) {
      fullBleed[id] = `${fullBleed[id] || ''}width:608px;font-size:16px;line-height:20px;`
    }
    for (const id of ['143:1266', '143:1273', '143:1280', '143:1287']) {
      fullBleed[id] += 'font-size:16px;line-height:22px;'
    }
  }
  return {
  ...fullBleed,
  ...Object.fromEntries(['1528:130','1528:131','1528:132','1528:133'].map((id,index)=>[id,`background:${active.value===mobileOrder[index]?'#DD6B20':'rgba(0,0,0,.10)'};`])),
  // These selected SVGs already include the source parent's reflection.
  // Invert that reflection only on the asset, not on its button geometry.
  ...Object.fromEntries(['143:1215','143:1244','143:1292','1412:5711','1523:68'].map(id=>[id,'transform:scaleX(-1);transform-origin:center;'])),
  }
})
function select(index:number){selectSlide(index)}
function activate(action:string,event:MouseEvent) {
  const [name,value]=action.split(':')
  if(name==='hero') select(value==='previous'?active.value-1:value==='next'?active.value+1:Number(value))
  else emit('activate',action,event)
}
function resize(){width.value=window.innerWidth}
onMounted(()=>{
  window.addEventListener('resize',resize,{passive:true})
  // Let the first Vue paint commit before warming the three non-visible
  // states; the current state has already been started by the HTML preload.
  heroWarmup = window.setTimeout(() => { void warmHeroImages() }, 0)
})
onBeforeUnmount(()=>{
  disposed = true
  window.clearTimeout(heroWarmup)
  window.removeEventListener('resize',resize)
})
</script>

<template>
  <div ref="root" class="home-source-hero" tabindex="0" :data-figma-node="width>700 && active===3 ? '1523:31' : undefined" :data-hero-state="active+1" :aria-roledescription="tx('轮播')" :aria-label="tx('关于Univadoc')" @keydown.left.prevent="select(active-1)" @keydown.right.prevent="select(active+1)">
    <Transition name="home-hero-fade">
    <HomeFigmaSection v-if="width>700 || active===3" :key="selected.frame" :data-figma-node="width>700 && active===3 ? '1523:32' : undefined" :desktop-id="selected.frame" mobile-id="1528:127" :label="tx('关于Univadoc')" :actions="actions" :texts="heroTexts" :attributes="attributes" :styles="styles" :defer-images="false" @activate="activate" />
    <section v-else :key="`mobile-${active}`" class="home-source-hero__mobile" :data-figma-desktop-state="selected.frame">
      <div class="home-source-hero__mobile-image" :style="{backgroundImage:homeDesktopNodes.get(selected.image)!.css.match(/background:\s*(url\([^;]*?\))/)?.[1]}" />
      <div class="home-source-hero__mobile-copy" :class="{'is-assurance':active===2}"><HomeSourceNode :node="homeDesktopNodes.get(selected.content)!" root fluid :styles="mobileStyles" :texts="heroTexts" :actions="actions" @activate="activate" /></div>
      <div class="home-source-hero__mobile-dots"><button v-for="(state,index) in mobileOrder" :key="state" type="button" :aria-label="tx(`第${index+1}张`)" :aria-pressed="state===active" @click="select(state)" /></div>
    </section>
    </Transition>
    <Teleport to="body"><div v-if="width>700" class="home-source-hero__assistant"><HomeSourceNode :node="homeDesktopNodes.get('1523:119')!" root :actions="actions" @activate="activate" /></div></Teleport>
  </div>
</template>

<style scoped>
.home-source-hero { position:relative; }
.home-source-hero__assistant { position:fixed; right:24px; bottom:24px; z-index:55; width:158px; height:44px; pointer-events:none; }
.home-source-hero__assistant :deep(button) { pointer-events:auto; }
/* The translated label should grow the pill horizontally, never into a tall
   three-line control. Keep the original 44px height and authored icon. */
.home-source-hero__assistant:not(:lang(zh)) { width:max-content; max-width:calc(100vw - 48px); }
.home-source-hero__assistant:not(:lang(zh)) :deep([data-figma-node="1523:119"]) { position:relative!important; display:flex!important; align-items:center!important; gap:8px!important; width:max-content!important; max-width:100%!important; height:44px!important; padding:0 16px!important; }
.home-source-hero__assistant:not(:lang(zh)) :deep(:is([data-figma-node="1523:120"],[data-figma-node="1523:122"],[data-figma-node="1523:123"])) { position:relative!important; inset:auto!important; }
.home-source-hero__assistant:not(:lang(zh)) :deep([data-figma-node="1523:120"]) { flex:0 0 20px!important; }
.home-source-hero__assistant:not(:lang(zh)) :deep([data-figma-node="1523:122"]) { width:auto!important; height:auto!important; min-width:0!important; }
.home-source-hero__assistant:not(:lang(zh)) :deep([data-figma-node="1523:123"]) { width:auto!important; height:auto!important; white-space:nowrap!important; }
.home-hero-fade-enter-active,.home-hero-fade-leave-active { transition:opacity .55s cubic-bezier(.22,1,.36,1); }
.home-hero-fade-leave-active { position:absolute; inset:0; pointer-events:none; }
.home-hero-fade-enter-from,.home-hero-fade-leave-to { opacity:0; }
@media(prefers-reduced-motion:reduce) { .home-hero-fade-enter-active,.home-hero-fade-leave-active { transition:none; } }
.home-source-hero__mobile { position:relative; min-height:400px; display:flex; padding:32px 24px 48px; overflow:hidden; background:#eff4f9; }
.home-source-hero__mobile-image { position:absolute; inset:0; background-position:center; background-size:cover; opacity:.25; }
.home-source-hero__mobile-copy { position:relative; width:100%; align-self:center; }
.home-source-hero__mobile-copy :deep(.home-source-node--root) { padding:0!important; gap:24px!important; }
.home-source-hero__mobile-copy :deep(.home-source-node--text) { font-size:12px!important; line-height:18px!important; }
.home-source-hero__mobile-copy :deep([data-figma-name="Heading 1"] > .home-source-node--text) { font-size:22px!important; line-height:34px!important; }
.home-source-hero__mobile-copy :deep([data-figma-name="Heading 1"]) { gap:12px!important; }
.home-source-hero__mobile-copy.is-assurance :deep([data-figma-name="Heading 1"]) { gap:20px!important; }
.home-source-hero__mobile-copy.is-assurance :deep([data-figma-name="Heading 3"] .home-source-node--text) { font-size:14px!important; line-height:20px!important; }
.home-source-hero__mobile-dots { position:absolute; bottom:12px; left:50%; display:flex; gap:8px; transform:translateX(-50%); }
.home-source-hero__mobile-dots button { width:16px; height:4px; padding:0; border:0; border-radius:9999px; background:rgba(0,0,0,.1); }
.home-source-hero__mobile-dots button[aria-pressed="true"] { background:#dd6b20; }
</style>
