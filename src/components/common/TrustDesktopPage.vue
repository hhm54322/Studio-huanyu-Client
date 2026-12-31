<script setup lang="ts">
import { toolkitCardRows } from '@/utils/toolkitCardRows'
import { useSiteCopy } from '@/i18n/siteCopy'
const { tx } = useSiteCopy()

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import HomeSourceNode from './HomeSourceNode.vue'
import { trustArticleDialog } from './trustArticleDialog'
import { sourceAtOrigin } from '@/utils/sourceAtOrigin'
import { figmaFullBleedStyles } from '@/utils/figmaFullBleed'
import { trustSource, trustTravel, trustAftercare, trustAssuranceState, trustNode, trustNodes, trustDescendants, trustArticles, trustAssurances, trustFaqRows, trustActions, type TrustArticleKey } from '@/data/trustFigmaSource'
const width = ref(innerWidth)
const localizedHeight = ref(0)
// Keep reading state in the route owner, so a responsive branch switch does
// not discard cards and FAQ answers the visitor has already opened.
const expanded = defineModel<Set<number>>('expandedAssurances', { required: true })
const expandedFaq = defineModel<Set<number>>('expandedFaq', { required: true })
const article = ref<TrustArticleKey | null>(null), languageOpen = ref(false)
const root = ref<HTMLElement | null>(null)
let toolkitObserver: ResizeObserver | undefined
let stickyFrame = 0
let trigger: HTMLElement | null = null
const scale = computed(() => Math.min(1, width.value / 1440))
const extraHeight = trustTravel.height + trustAftercare.height
const answerHeight = trustNode('143:2605').height
const faqDelta = computed(() => (expandedFaq.value.size - 1) * answerHeight)
const pageHeight = computed(() => trustSource.height + extraHeight + faqDelta.value)
const assuranceNodes = new Map(trustDescendants(trustAssuranceState).map(n => [n.id, n]))
const assuranceDetails = [
  ['143:2552', '143:2544'],
  ['143:3644', '143:2559'],
  ['143:3658', '143:2570'],
  ['143:3672', '143:2581'],
] as const
const baselineNodes = [...trustNodes.values(), ...assuranceNodes.values()].filter(n => n.textLines).map(n => n.id)
const texts = { '143:2669': '一药一码，全链路可追溯' }
const faqCopy = ['', '根据疾病类型和治疗方向，优先匹配主任医师、教授、学科带头人及多学科会诊团队，专家信息可在预约前核验。', '合作医院执行国家医疗质量和院感规范，部分机构通过 JCI 等国际体系认证，具体标准会随医院推荐一并说明。', '平台会按病情核对药物可及性、设备条件和适应证，涉及具体用药与治疗方案时，以执业医生评估为准。']
const attributes = computed(() => {
  const result: Record<string, Record<string, string | number | boolean>> = {}
  trustArticles.forEach(([id,key,title,heading]) => { result[id] = { role:'button', tabindex:0, 'aria-label':`阅读全文：${title}`, 'aria-haspopup':'dialog', 'data-trust-article':key }; result[heading] = {role:'heading','aria-level':3} })
  trustAssurances.forEach((id,i) => { result[id] = {'aria-expanded':expanded.value.has(i),'data-trust-assurance':i} })
  ;['143:2598','143:2611','143:2619','143:2627'].forEach((id,i) => { result[id] = {'aria-expanded':expandedFaq.value.has(i),'aria-controls':`trust-answer-${i}`} })
  result['143:2605']={id:'trust-answer-0','aria-hidden':!expandedFaq.value.has(0)}
  return result
})
const styles = computed(() => {
  const result: Record<string,string>=figmaFullBleedStyles(trustSource,width.value,['143:2531','143:2937'])
  Object.assign(result, toolkitCardRows, {
    '143:2649': 'top:136px;', '143:2657': 'top:136px;', '143:2693': 'top:144px;',
  })
  trustAssurances.forEach((id,i) => {
    const [detail, body] = assuranceDetails[i]!
    const open = expanded.value.has(i)
    const detailHeight = open ? (trustNodes.get(detail) ?? assuranceNodes.get(detail))!.height : 0
    // Hidden text must not take part in measuring the translated grid.
    result[id] = `height:${262 + detailHeight}px;overflow:hidden;`
    result[body] = `height:${102 + detailHeight}px;`
    result[detail] = `height:${detailHeight}px;overflow:hidden;opacity:${open ? 1 : 0};visibility:${open ? 'visible' : 'hidden'};transition:opacity .3s ease,visibility 0s ${open ? '0s' : '.3s'};`
  })
  let top=67
  trustFaqRows.forEach((id,i) => { const height=78+(expandedFaq.value.has(i)?answerHeight:0); result[id]=`top:${top}px;height:${height}px;`; top+=height })
  result['143:2605']=`height:${expandedFaq.value.has(0)?answerHeight:0}px;overflow:hidden;`
  // The exported SVG already contains the selected node's 180-degree matrix.
  // Apply that transform once, retaining the copied 2.08px vertical inset.
  ;['143:2602','143:2615','143:2623','143:2631'].forEach(id=>{result[id]='left:0;top:2.08px;transform:none;'})
  ;['143:2601','143:2614','143:2622','143:2630'].forEach((id,i) => {result[id]=`transform:rotate(${expandedFaq.value.has(i)===(i===0)?0:180}deg);`})
  return result
})
// Assemble the authored state trees once. FAQ expansion only moves a handful
// of ancestors; keep every unaffected source subtree stable across toggles.
const staticPageTree = (() => {
  const node=structuredClone(trustSource),nodes=new Map(trustDescendants(node).map(n=>[n.id,n]))
  // Add the three authored expanded subtrees (including exact text lines and
  // Dev Mode styles), rather than rebuilding their copy and geometry by hand.
  assuranceDetails.slice(1).forEach(([id, parent]) => {
    nodes.get(parent)!.children.push(structuredClone(assuranceNodes.get(id)!))
  })
  for(const id of ['143:2528','143:2529','143:2530']){const n=nodes.get(id)!;n.height+=extraHeight;n.css+=`;height:${n.height}px;`}
  const faq=nodes.get('143:2589')!;faq.css+=`;height:${faq.height}px;`
  for(const id of ['143:2638','204:5636','1582:2002','143:2937']){const n=nodes.get(id)!;if(['1582:2002','143:2937'].includes(id))n.y+=extraHeight;n.css+=`;top:${n.y}px;`}
  const toolkit=nodes.get('204:5636')!;toolkit.height+=extraHeight;toolkit.css+=`;height:${toolkit.height}px;overflow:visible;`
  const first=nodes.get('204:5637')!,fixed=nodes.get('204:5638')!
  first.children=first.children.filter(n=>n.id!==fixed.id)
  first.layoutCss+=';position:absolute;'
  fixed.css+=';position:absolute;left:112px;top:273px;height:204px;z-index:1;'
  // The rail is lifted out of its source grid for sticky scrolling. Its
  // reflow metadata must retain that absolute column, too.
  fixed.layoutCss+=';position:absolute;'
  nodes.get('204:5639')!.css+=';top:0px;'
  toolkit.children.unshift(fixed)
  for(const [source,offset,left] of [[trustTravel,754,'204:5815'],[trustAftercare,2029,'204:6015']] as const){
    const stage=structuredClone(source);stage.css+=`;position:absolute;left:0;top:${offset}px;`
    trustDescendants(stage).find(n=>n.id===left)!.visible=false;toolkit.children.push(stage)
  }
  nodes.get('484:1463')!.visible=false
  return sourceAtOrigin(node)
})()
const heightIds = new Set(['143:2528','143:2529','143:2530','143:2589'])
const movedIds = new Set(['143:2638','204:5636','1582:2002','143:2937'])
const faqPaths = new Set<string>()
function recordFaqPaths(node: typeof staticPageTree): boolean {
  const children = node.children.map(recordFaqPaths)
  const affected = heightIds.has(node.id) || movedIds.has(node.id) || children.some(Boolean)
  if (affected) faqPaths.add(node.id)
  return affected
}
recordFaqPaths(staticPageTree)
const pageTree = computed(() => {
  const delta = faqDelta.value
  if (!delta) return staticPageTree
  function shift(node: typeof staticPageTree): typeof staticPageTree {
    if (!faqPaths.has(node.id)) return node
    const result = { ...node, children: node.children.map(shift) }
    if (heightIds.has(node.id)) { result.height += delta; result.css += `;height:${result.height}px;` }
    if (movedIds.has(node.id)) { result.y += delta; result.css += `;top:${result.y}px;` }
    return result
  }
  return shift(staticPageTree)
})
function activate(value:string){
  if(value==='consultation')window.dispatchEvent(new CustomEvent('open-consultation'))
  else if(value==='language')languageOpen.value=!languageOpen.value
  else if(value.startsWith('assurance:')){const i=Number(value.split(':')[1]),next=new Set(expanded.value);next.has(i)?next.delete(i):next.add(i);expanded.value=next}
  else if(value.startsWith('faq:')){const i=Number(value.split(':')[1]),next=new Set(expandedFaq.value);next.has(i)?next.delete(i):next.add(i);expandedFaq.value=next}
}
function openArticle(event:MouseEvent|KeyboardEvent){
  const el=(event.target as HTMLElement).closest<HTMLElement>('[data-trust-article]')
  if(!el || event instanceof KeyboardEvent && !['Enter',' '].includes(event.key))return
  event.preventDefault();trigger=el;el.focus({preventScroll:true});article.value=el.dataset.trustArticle as TrustArticleKey
}
async function closeArticle(){article.value=null;await nextTick();trigger?.focus({preventScroll:true})}
// Match the centered toolkit sidebar on the unscaled page. In this canvas
// native sticky would use the unscaled viewport. Keep the right column in
// normal flow and move only the left rail within the three toolkit stages.
function updateToolkitSticky(){
  stickyFrame=0
  const toolkit=root.value?.querySelector<HTMLElement>('[data-figma-node="204:5636"]')
  const rail=toolkit?.querySelector<HTMLElement>('[data-figma-node="204:5638"]')
  if(!toolkit||!rail)return
  const bounds=toolkit.getBoundingClientRect()
  const {height}=rail.getBoundingClientRect()
  const origin=rail.offsetTop*scale.value
  const centered=(innerHeight-height)/2
  const end=bounds.height-96*scale.value-height
  const offset=Math.max(0,Math.min(centered-bounds.top,end)-origin)
  toolkit.style.setProperty('--toolkit-offset',`${offset/scale.value}px`)
}
function scheduleSticky(){if(!stickyFrame)stickyFrame=requestAnimationFrame(updateToolkitSticky)}
function resize(){width.value=innerWidth;languageOpen.value=false;void nextTick(scheduleSticky)}
watch([faqDelta,localizedHeight],()=>void nextTick(scheduleSticky))
function outside(e:MouseEvent){if(!(e.target as HTMLElement).closest('.trust-source-languages,[data-figma-node="484:1496"]'))languageOpen.value=false}
let observer:IntersectionObserver|undefined
const animations=new Set<Animation>()
onMounted(()=>{
  addEventListener('resize',resize,{passive:true});addEventListener('scroll',scheduleSticky,{passive:true});document.addEventListener('click',outside);updateToolkitSticky()
  toolkitObserver=new ResizeObserver(scheduleSticky)
  root.value?.querySelectorAll('[data-figma-node="204:5636"],[data-figma-node="204:5638"]').forEach(el=>toolkitObserver?.observe(el))
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
  observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;observer?.unobserve(entry.target);const animation=entry.target.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:620,easing:'cubic-bezier(.22,1,.36,1)'});animations.add(animation);animation.finished.catch(()=>{}).finally(()=>animations.delete(animation))}),{threshold:.05})
  trustArticles.forEach(([id])=>{const el=root.value?.querySelector(`[data-figma-node="${id}"]`);if(el)observer?.observe(el)})
})
onBeforeUnmount(()=>{toolkitObserver?.disconnect();removeEventListener('resize',resize);removeEventListener('scroll',scheduleSticky);if(stickyFrame)cancelAnimationFrame(stickyFrame);document.removeEventListener('click',outside);observer?.disconnect();animations.forEach(a=>a.cancel())})
</script>
<template>
  <div ref="root" class="trust-desktop-source" :style="{height:`${Math.max(pageHeight,localizedHeight)*scale}px`}" @click="openArticle" @keydown="openArticle">
    <div class="trust-desktop-source__canvas" :style="{transform:`translateX(-50%) scale(${scale})`}">
      <HomeSourceNode :node="pageTree" root :actions="trustActions" :attributes="attributes" :texts="texts" :styles="styles" :baseline-nodes="baselineNodes" @layout="localizedHeight=$event" @activate="activate">
        <template #after="{node}">
          <div v-if="trustFaqRows.includes(node.id)&&trustFaqRows.indexOf(node.id)>0" :id="`trust-answer-${trustFaqRows.indexOf(node.id)}`" class="trust-source-faq-answer" :style="{height:expandedFaq.has(trustFaqRows.indexOf(node.id))?`${answerHeight}px`:'0px'}" :aria-hidden="!expandedFaq.has(trustFaqRows.indexOf(node.id))"><div class="trust-source-faq-copy">{{ tx(faqCopy[trustFaqRows.indexOf(node.id)]) }}</div></div>
        </template>
      </HomeSourceNode>
    </div>

    <component :is="trustArticleDialog(article)" v-if="article" :key="article" :article="article" @close="closeArticle" />
  </div>
</template>
<style scoped>
.trust-desktop-source :deep([data-figma-node="204:5638"]) { translate:0 var(--toolkit-offset, 0px); }
.trust-desktop-source{position:relative;overflow-anchor:none;font-family:'PingFang SC',sans-serif;-webkit-font-smoothing:antialiased}
.trust-desktop-source__canvas,.trust-desktop-source__header>div:first-child{position:absolute;top:0;left:50%;width:1440px;transform-origin:top center}
.trust-desktop-source__header{position:fixed;inset:0 0 auto;z-index:60;height:64px;pointer-events:none}
.trust-desktop-source__header :deep(a),.trust-desktop-source__header :deep(button){pointer-events:auto}
.trust-desktop-source :deep([data-trust-article]){cursor:pointer}
.trust-desktop-source :deep([data-trust-article]:focus-visible),.trust-desktop-source :deep(button:focus-visible),.trust-desktop-source :deep(a:focus-visible){outline:2px solid #2563eb;outline-offset:3px}
.trust-source-faq-answer{position:absolute;left:0;top:77px;width:802.66669px;overflow:hidden;transition:height .38s cubic-bezier(.22,1,.36,1)}
.trust-source-faq-copy{width:100%;color:#4b5563;font-size:16px;line-height:24px;padding-bottom:23.04px}
.trust-source-languages{position:absolute;top:56px;right:max(16px,calc((100vw - 1216px)/2));border-radius:12px;background:white;box-shadow:0 12px 24px #0002;padding:12px;pointer-events:auto}
.trust-desktop-source :deep([data-trust-assurance]){transition:height .38s cubic-bezier(.22,1,.36,1)}
.trust-desktop-source :deep([data-figma-node="143:2605"]),.trust-desktop-source :deep([data-figma-node="143:2597"]),.trust-desktop-source :deep([data-figma-node="143:2610"]),.trust-desktop-source :deep([data-figma-node="143:2618"]),.trust-desktop-source :deep([data-figma-node="143:2626"]){transition:height .38s cubic-bezier(.22,1,.36,1),top .38s cubic-bezier(.22,1,.36,1)}
.trust-desktop-source :deep([data-figma-node="143:2638"]),.trust-desktop-source :deep([data-figma-node="204:5636"]),.trust-desktop-source :deep([data-figma-node="1582:2002"]),.trust-desktop-source :deep([data-figma-node="143:2937"]){transition:top .38s cubic-bezier(.22,1,.36,1)}
@media(prefers-reduced-motion:reduce){.trust-desktop-source :deep(*){transition:none!important}}
</style>
