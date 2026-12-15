<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ImplantLandingLayer, { type LandingAction, type LandingContext } from '@/components/common/ImplantLandingLayer.vue'
import { flatten, floating, idsFor, nodeId, sections, sourceFor, type ImplantNode } from '@/data/implant-landing/layout'
import { labels, extraCopy, extraAnswers, localizedLines, type ExtraLocale } from '@/data/implant-landing/copy'
import faqSource from '@/data/implant-landing/faq.json'
import { useAppStore } from '@/stores/app'
import { publicContacts } from '@/data/publicContacts'
import { useWhatsAppContact, useWhatsAppTopic } from '@/composables/useWhatsAppContact'

const app=useAppStore()
const lang=computed(()=>app.locale), chinese=computed(()=>lang.value==='zh')
const extraLocale=computed<ExtraLocale|undefined>(()=>lang.value==='zh'||lang.value==='en'?undefined:lang.value)
const words=computed(()=>labels[lang.value]), ids=computed(()=>idsFor(chinese.value))
const source=computed(()=>sourceFor(chinese.value)), design=computed(()=>source.value.root.children[0]!)
const selectedCase=ref(0), expanded=ref(-1)
const filmActive=ref({doctor:false,cases:false})
const floatVisible=ref(false)
const mobileRoot=ref<HTMLElement>()
const socialRowId=computed(()=>chinese.value?'5393:691':'5393:1304')
const width=ref(typeof window==='undefined'?375:window.innerWidth)
const desktop=computed(()=>width.value>900)
const mobileScale=computed(()=>Math.min(width.value,460)/375)
const sectionNodes=computed(()=>design.value.children.filter(n=>!n.hidden && n.id!==nodeId(ids.value.doctorPlay)))
const doctorPlay=computed(()=>design.value.children.find(n=>n.id===nodeId(ids.value.doctorPlay))!)
const lookup=computed(()=>new Map(flatten(design.value).map(n=>[n.id,n])))
const layers=computed(()=>sectionNodes.value.map((node,i)=>({node,kind:sections[i]!})))
const faq=computed(()=>lookup.value.get(nodeId(ids.value.faq))!)
watch(desktop,()=>{filmActive.value={doctor:false,cases:false}})
watch(chinese,()=>{filmActive.value={doctor:false,cases:false}})
const contact = Object.fromEntries(['booking','hero','final','phone','sticky','social'].map(x=>[x,useWhatsAppContact(`implant-landing-${x}`).whatsappHref]))
useWhatsAppTopic(computed(()=> 'dental'))

function activate(action:string) {
  if(action==='play-cases'||action==='play-doctor') filmActive.value={...filmActive.value,[action.slice(5)]:true}
  if(action==='previous'||action==='next') selectedCase.value=1-selectedCase.value
  if(action==='case-0'||action==='case-1') selectedCase.value=Number(action.slice(-1))
}
const external=(href:string,entry?:string,label?:string):LandingAction=>({href,outside:true,entry,label})
const context=computed<LandingContext>(()=>{
  const t=ids.value, copy=words.value
  const nav=(action:string,label:string,extra:Partial<LandingAction>={}):LandingAction=>({action,label,...extra})
  const whatsApp=(entry:string,label?:string)=>external(contact[entry]!.value,`implant-landing-${entry}`,label)
  const social=[publicContacts.phoneHref,publicContacts.emailHref,contact.social!.value,publicContacts.instagramHref,publicContacts.facebookHref,publicContacts.youtubeHref]
  const actions:LandingContext['actions']={
    [nodeId(t.book)]:whatsApp('booking'),
    [nodeId(t.heroCta)]:whatsApp('hero'),
    [nodeId(t.action)]:whatsApp('final'),
    [nodeId(t.phone)]:whatsApp('phone'),
    [nodeId(t.site)]:{to:'/',label:'huanyumedical.com'},
    [nodeId(t.casePlay)]:nav('play-cases',copy.playCases),
    [nodeId(t.doctorPlay)]:nav('play-doctor',copy.playDoctor),
    [nodeId(t.previous)]:nav('previous',copy.previous),
    [nodeId(t.next)]:nav('next',copy.next),
    [nodeId(t.first)]:nav('case-0',`${copy.case} 1`,{current:selectedCase.value===0}),
    [nodeId(t.second)]:nav('case-1',`${copy.case} 2`,{current:selectedCase.value===1}),
    '5393:1483':whatsApp('sticky','WhatsApp'),
    '5393:1487':external(publicContacts.facebookHref,undefined,'Facebook'),
    ...Object.fromEntries(t.socials.map((id,i)=>[nodeId(id),social[i] ? {...external(social[i]!,i===2?'implant-landing-social':undefined,
      [copy.phone,copy.email,'WhatsApp','Instagram','Facebook','YouTube'][i]),outside:i>1}:undefined])),
  }
  return {actions, text:extraLocale.value ? extraCopy(extraLocale.value) : {}, lines:extraLocale.value ? localizedLines : undefined,
    suppress:new Set([t.caseCard,t.caseNavigation,t.faq,...t.fake,...(filmActive.value.cases?[t.casePlay]:[])].map(nodeId)),
    filmActive:filmActive.value,filmLabel:{doctor:copy.playDoctor,cases:copy.playCases}}
})
const caseNode=computed(()=>selectedCase.value ? source.value.secondCase : lookup.value.get(nodeId(ids.value.caseCard))!)
const booking=computed(()=>lookup.value.get(nodeId(ids.value.book))!)
const overlayContext=computed(()=>({...context.value,suppress:new Set<string>()}))
const caseHeight=computed(()=>caseNode.value.h)
const caseTop=computed(()=>lookup.value.get(nodeId(ids.value.caseCard))!.y)
const caseNavigation=computed(()=>{
  const n=lookup.value.get(nodeId(ids.value.caseNavigation))!, t=ids.value
  const activeDot=lookup.value.get(nodeId(t.first))!
  const inactiveDot=lookup.value.get(nodeId(t.second))!
  return {...n,children:n.children.map(item=>item.id===nodeId(t.first)||item.id===nodeId(t.second)
    ? {...item,css:((item.id===activeDot.id)===(selectedCase.value===0)?activeDot:inactiveDot).css} : item)}
})
const faqRows=computed(()=>faq.value.children.map((n,i)=>{
  const [question, icon] = flatten(n.children[0]!).filter(x=>x.type==='TEXT')
  const body = faqSource[chinese.value?'zh':'en'][i]!
  return {id:n.id, question:question!, questionText:context.value.text[question!.id]??question!.text,
    icon:icon!, body:extraLocale.value?{...body,text:extraAnswers[extraLocale.value][i]!,runs:undefined}:body}
}))
const faqEl=ref<HTMLElement>(), faqHeight=ref(420)
let ro:ResizeObserver|undefined, mobileObserver:ResizeObserver|undefined
let socialRow:HTMLElement|null=null
let floatFrame=0
function measure() { width.value=window.innerWidth; if(faqEl.value) faqHeight.value=faqEl.value.offsetHeight }
function updateFloat() {
  floatFrame=0
  // Do not let the fixed shortcuts cover the equivalent footer links.
  floatVisible.value=Boolean(mobileRoot.value && window.scrollY>120 &&
    (!socialRow || socialRow.getBoundingClientRect().top>=window.innerHeight))
}
function scheduleFloat() { if(!floatFrame) floatFrame=requestAnimationFrame(updateFloat) }
watch([mobileRoot,socialRowId],()=>{
  socialRow=mobileRoot.value?.querySelector<HTMLElement>(`[data-figma-node="${socialRowId.value}"]`)??null
  mobileObserver?.disconnect()
  if(mobileRoot.value) mobileObserver?.observe(mobileRoot.value)
  scheduleFloat()
},{flush:'post'})
function observe(el:unknown) {
  if(!(el instanceof HTMLElement)) return
  faqEl.value=el
  ro?.disconnect()
  ro?.observe(el)
  measure()
}
onMounted(()=>{
  ro=new ResizeObserver(measure)
  if(faqEl.value) ro.observe(faqEl.value)
  mobileObserver=new ResizeObserver(scheduleFloat)
  if(mobileRoot.value) mobileObserver.observe(mobileRoot.value)
  window.addEventListener('resize',measure,{passive:true})
  window.addEventListener('resize',scheduleFloat,{passive:true})
  window.addEventListener('scroll',scheduleFloat,{passive:true})
  measure()
  scheduleFloat()
})
onBeforeUnmount(()=>{
  ro?.disconnect()
  mobileObserver?.disconnect()
  if(floatFrame) cancelAnimationFrame(floatFrame)
  window.removeEventListener('resize',measure)
  window.removeEventListener('resize',scheduleFloat)
  window.removeEventListener('scroll',scheduleFloat)
})

function mobileHeight(node:ImplantNode,kind:string) {
  if(kind==='faq') return faq.value.y+faqHeight.value+40
  if(kind==='cases') return caseTop.value+caseHeight.value+92
  return node.h
}
function desktopHeroParts(node:ImplantNode) { return node.children[1]?.children || [] }
function desktopChildren(node:ImplantNode) {return node.children.filter(n=>!n.hidden && n.w>1)}
function desktopIntroCount(kind:string) {return kind==='impact'?1:2}
let startX=0, startY=0
function startSwipe(e:TouchEvent){startX=e.touches[0]?.clientX||0;startY=e.touches[0]?.clientY||0}
function endSwipe(e:TouchEvent){const dx=(e.changedTouches[0]?.clientX??startX)-startX,dy=(e.changedTouches[0]?.clientY??startY)-startY;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))selectedCase.value=1-selectedCase.value}
</script>

<template>
  <div class="implant-landing" :class="{ 'implant-landing--desktop':desktop, 'implant-landing--translated':extraLocale }" :data-figma-node="source.root.id">
    <div v-if="!desktop" ref="mobileRoot" class="implant-mobile" :style="{ '--implant-scale':mobileScale }">
      <section id="implant-booking" class="implant-mobile-booking" :style="{height:`${(layers[0]!.node.h - 50)*mobileScale}px`}">
        <div class="implant-frame">
          <ImplantLandingLayer :node="{...booking,y:booking.y-50}" :context="context" @activate="activate"/>
        </div>
      </section>
      <template v-for="{node,kind} in layers" :key="kind">
        <section v-if="kind!=='navigation'" :id="`implant-${kind}`" class="implant-mobile-section" :class="`implant-mobile-section--${kind}`" :style="{height:`${mobileHeight(node,kind)*mobileScale}px`}">
          <div class="implant-frame">
            <ImplantLandingLayer :node="{...node,h:mobileHeight(node,kind)}" :context="context" root @activate="activate"/>
            <ImplantLandingLayer v-if="kind==='doctor-film'&&!filmActive.doctor" :node="{...doctorPlay,y:node.h/2-30,x:157.5}" :context="context" @activate="activate"/>
            <div v-if="kind==='cases'" class="implant-mobile-case" :style="{top:`${caseTop}px`,height:`${caseHeight}px`}"
              @touchstart.passive="startSwipe" @touchend.passive="endSwipe">
              <Transition name="implant-case" mode="out-in"><ImplantLandingLayer :key="caseNode.id" :node="caseNode" :context="overlayContext" root @activate="activate"/></Transition>
              <ImplantLandingLayer :node="{...caseNavigation,x:0,y:caseHeight+16}" :context="overlayContext" @activate="activate"/>
            </div>
            <div v-if="kind==='faq'" :ref="observe" class="implant-faq-list implant-faq-list--mobile" :style="{top:`${faq.y}px`}" :data-figma-node="faq.id">
              <div v-for="(row,i) in faqRows" :key="row.id" class="implant-faq" :data-figma-node="row.id">
                <button type="button" class="implant-faq__question" :aria-expanded="expanded===i" :aria-controls="`implant-faq-answer-${i}`" @click="expanded=expanded===i?-1:i">
                  <span :data-figma-node="row.question.id" :style="row.question.css">{{ row.questionText }}</span><span aria-hidden="true" :style="row.icon.css">{{ expanded===i?'−':'+' }}</span>
                </button>
                <div :id="`implant-faq-answer-${i}`" class="implant-faq__reveal" :class="{ 'is-open':expanded===i }" :aria-hidden="expanded!==i" :inert="expanded!==i">
                  <div><p :data-figma-node="row.body.id" :style="row.body.css"><span v-for="(run,k) in row.body.runs || [{text:row.body.text,css:''}]" :key="k" :style="run.css">{{ run.text }}</span></p></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </template>
      <div v-if="floatVisible" class="implant-mobile-float"><ImplantLandingLayer :node="floating" :context="context" root @activate="activate"/></div>
    </div>

    <div v-else class="implant-desktop">
      <template v-for="{node,kind} in layers" :key="kind">
        <section v-if="kind!=='navigation'&&kind!=='doctor-film'" :id="`implant-${kind}`" class="implant-desktop-section"
          :class="`implant-desktop-section--${kind}`" :data-figma-node="node.id" :style="node.css">
          <i v-for="(paint,i) in node.paints" :key="i" class="implant-desktop-paint" :style="paint" aria-hidden="true"/>
          <div v-if="kind==='hero'" class="implant-desktop-inner implant-desktop-hero">
            <div v-for="part in desktopHeroParts(node)" :key="part.id" class="implant-desktop-piece" :style="{width:`${part.w}px`,height:`${part.h}px`}">
              <ImplantLandingLayer :node="part" :context="context" root @activate="activate"/>
            </div>
          </div>
          <div v-else-if="kind==='expert'" class="implant-desktop-inner implant-desktop-pair">
            <div class="implant-desktop-piece" :style="{width:`${node.children[0]!.w}px`,height:`${node.children[0]!.h}px`}"><ImplantLandingLayer :node="node.children[0]!" :context="context" root @activate="activate"/></div>
            <div class="implant-desktop-piece implant-desktop-doctor">
              <ImplantLandingLayer :node="{...layers[3]!.node,w:270,h:480}" :context="context" root @activate="activate"/>
              <ImplantLandingLayer v-if="!filmActive.doctor" :node="{...doctorPlay,x:105,y:210}" :context="context" @activate="activate"/>
            </div>
          </div>
          <div v-else-if="kind==='cases'" class="implant-desktop-inner implant-desktop-content">
            <div class="implant-desktop-piece" :style="{height:`${node.children[2]!.y-20}px`,width:'375px'}">
              <ImplantLandingLayer :node="{...node,css:'',children:node.children.slice(0,2)}" :context="context" root @activate="activate"/>
            </div>
            <div class="implant-desktop-pair">
              <div class="implant-desktop-piece" :style="{width:`${node.children[2]!.w}px`,height:`${node.children[2]!.h}px`}"><ImplantLandingLayer :node="node.children[2]!" :context="context" root @activate="activate"/></div>
              <div class="implant-desktop-piece" :style="{height:`${caseHeight+56}px`,width:'335px'}">
                <Transition name="implant-case" mode="out-in"><ImplantLandingLayer :key="caseNode.id" :node="caseNode" :context="overlayContext" root @activate="activate"/></Transition>
                <ImplantLandingLayer :node="{...caseNavigation,x:0,y:caseHeight+16}" :context="overlayContext" @activate="activate"/>
              </div>
            </div>
          </div>
          <div v-else-if="kind==='faq'" class="implant-desktop-inner implant-desktop-pair implant-desktop-faq">
            <div class="implant-desktop-piece" :style="{height:`${faq.y}px`,width:'375px'}">
              <ImplantLandingLayer :node="{...node,css:'',children:node.children.slice(0,2)}" :context="context" root @activate="activate"/>
            </div>
            <div class="implant-faq-list" :data-figma-node="faq.id">
              <div v-for="(row,i) in faqRows" :key="row.id" class="implant-faq" :data-figma-node="row.id">
                <button type="button" class="implant-faq__question" :aria-expanded="expanded===i" :aria-controls="`implant-faq-answer-${i}`" @click="expanded=expanded===i?-1:i">
                  <span :data-figma-node="row.question.id" :style="row.question.css">{{ row.questionText }}</span><span aria-hidden="true" :style="row.icon.css">{{ expanded===i?'−':'+' }}</span>
                </button>
                <div :id="`implant-faq-answer-${i}`" class="implant-faq__reveal" :class="{ 'is-open':expanded===i }" :aria-hidden="expanded!==i" :inert="expanded!==i">
                  <div><p :data-figma-node="row.body.id" :style="row.body.css"><span v-for="(run,k) in row.body.runs || [{text:row.body.text,css:''}]" :key="k" :style="run.css">{{ run.text }}</span></p></div>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="implant-desktop-inner implant-desktop-duo">
            <div class="implant-desktop-piece implant-desktop-intro" :style="{height:`${kind==='contact'||kind==='disclosure'?node.h:(desktopChildren(node)[desktopIntroCount(kind)]?.y||node.h)+6}px`,width:'375px'}">
              <ImplantLandingLayer :node="{...node,css:'',paints:undefined,children:kind==='contact'||kind==='disclosure'?node.children:desktopChildren(node).slice(0,desktopIntroCount(kind))}" :context="context" root @activate="activate"/>
            </div>
            <template v-if="kind!=='contact'&&kind!=='disclosure'">
              <div class="implant-desktop-stack">
                <div v-for="part in desktopChildren(node).slice(desktopIntroCount(kind))" :key="part.id" class="implant-desktop-piece" :style="{width:`${part.w}px`,height:`${part.h}px`}">
                  <ImplantLandingLayer :node="part" :context="context" root @activate="activate"/>
                </div>
              </div>
            </template>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<style>
@font-face { font-family:Roboto; font-style:normal; font-weight:400 700; font-display:swap; src:url('/fonts/implant-roboto-latin.woff2') format('woff2'); }
.implant-landing { color:#13202a; background:#edf5fd; font-family:'PingFang SC',Roboto,Arial,sans-serif; -webkit-font-smoothing:antialiased; }
.implant-mobile { position:relative; width:min(100%,460px); margin-inline:auto; }
.implant-landing:not(.implant-landing--desktop) { display:flow-root; background:#021d2e; padding-bottom:max(48px,env(safe-area-inset-bottom)); }
.implant-mobile-booking { position:relative; background:#04162e; }
.implant-mobile-section { position:relative; scroll-margin-top:calc(12px + 50px * var(--implant-scale)); }
.implant-mobile-section--disclosure { background:#021d2e; }
.implant-frame { position:absolute; left:50%; width:375px; transform-origin:top center; transform:translateX(-50%) scale(var(--implant-scale)); }
.implant-mobile-case { position:absolute; left:20px; width:335px; touch-action:pan-y; }
.implant-mobile-float { position:fixed; bottom:max(30px,calc(env(safe-area-inset-bottom) + 10px)); z-index:40; left:50%; width:181px; height:40px; transform:translateX(-50%); border-radius:50px; box-shadow:0 8px 20px #001b3825; }
.implant-mobile-float [data-figma-node="5393:1487"] { overflow:hidden; }
.implant-faq-list { display:grid; gap:12px; }
.implant-faq-list--mobile { position:absolute; left:20px; width:335px; }
.implant-faq { border:1px solid #ffffff80; background:#fff; border-radius:14px; overflow:hidden; }
.implant-faq__question { display:flex; width:100%; min-height:49px; align-items:center; justify-content:space-between; gap:12px; background:none; border:0; text-align:left; padding:12px 16px; cursor:pointer; }
.implant-faq__question span:last-child { flex:none; }
.implant-faq__question:focus-visible { outline:2px solid #7b67b0; outline-offset:-3px; }
.implant-faq__reveal { display:grid; grid-template-rows:0fr; transition:grid-template-rows .25s ease; }
.implant-faq__reveal.is-open { grid-template-rows:1fr; }
.implant-faq__reveal>div { overflow:hidden; }
.implant-faq__reveal p { margin:0; padding:10px 16px 14px; border-top:1px solid #f3f4f6; color:#475467; font-size:13px; line-height:20px; }
.implant-case-enter-active,.implant-case-leave-active { transition:opacity .18s ease,translate .18s ease; }
.implant-case-enter-from { opacity:0; translate:8px 0; }.implant-case-leave-to { opacity:0; translate:-8px 0; }
.implant-desktop-section { position:relative; scroll-margin-top:80px; overflow:hidden; }
.implant-desktop-inner { position:relative; width:min(1160px,calc(100% - 64px)); margin:auto; }
.implant-desktop-paint { position:absolute; inset:0; pointer-events:none; }
.implant-desktop-hero { display:grid; grid-template-columns:1fr 1fr; align-items:center; justify-items:center; gap:40px; padding-block:100px; min-height:510px; }
.implant-desktop-hero .implant-desktop-piece:first-child { scale:1.42; transform-origin:left center; }
.implant-desktop-hero .implant-desktop-piece:last-child { scale:1.18; }
.implant-desktop-piece { position:relative; flex:none; }
.implant-desktop-content { padding-block:38px 70px; }
.implant-desktop-content>.implant-desktop-piece { margin-inline:auto; }
.implant-desktop-pair { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); align-items:center; justify-items:center; gap:30px; }
.implant-desktop-section--expert .implant-desktop-pair { padding:56px 0; }
.implant-desktop-section--expert .implant-desktop-piece:first-child { scale:1.2; }
.implant-desktop-doctor { width:270px; height:480px; border-radius:20px; overflow:hidden; }
.implant-desktop-content .implant-desktop-pair { align-items:start; }
.implant-desktop-duo { display:grid; grid-template-columns:minmax(0,1fr) minmax(350px,1fr); align-items:center; justify-items:center; gap:20px; padding:52px 0; }
.implant-desktop-stack { display:grid; gap:16px; }
.implant-desktop-intro { scale:1.16; transform-origin:left center; }
.implant-desktop-section--contact .implant-desktop-intro,.implant-desktop-section--disclosure .implant-desktop-intro { scale:1; }
.implant-desktop-faq { grid-template-columns:375px minmax(0,1fr); padding:60px 0; gap:32px; }
.implant-desktop-faq .implant-faq-list { width:100%; }
.implant-desktop-section--contact .implant-desktop-duo,.implant-desktop-section--disclosure .implant-desktop-duo { grid-template-columns:1fr; padding:20px 0; }
.implant-desktop-section--disclosure .implant-desktop-duo { padding-top:0; }
.implant-landing .implant-fig-control:hover { filter:brightness(1.07); }
.implant-landing .implant-fig-layer[data-figma-node="5393:91"],.implant-landing .implant-fig-layer[data-figma-node="5393:736"] { overflow:visible; }
.implant-landing :is([data-figma-node="5393:346"],[data-figma-node="5393:967"]) { white-space:nowrap!important; overflow-wrap:normal; }
@media (max-width:1080px) { .implant-desktop-hero .implant-desktop-piece:first-child,.implant-desktop-intro { scale:1.04; } }
@media (prefers-reduced-motion:reduce) { .implant-faq__reveal,.implant-case-enter-active,.implant-case-leave-active { transition:none; } }
</style>
