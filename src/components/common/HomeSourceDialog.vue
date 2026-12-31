<script setup lang="ts">
import { useSiteCopy } from '@/i18n/siteCopy'
const { tx, localized } = useSiteCopy()

import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import HomeSourceNode, { type HomeSourceAction, type HomeSourceNodeData } from './HomeSourceNode.vue'
import { homeStoryDetailPhotoIds } from '@/data/homeFigmaSource'
import { homeDialogSources } from '@/data/homeFigmaDialogSource'
import { useAutoplayCarousel } from '@/composables/useAutoplayCarousel'

const props = defineProps<{
  desktopPanel: string
  mobilePanel: string
  desktopTitle: string
  mobileTitle: string
  actions: Record<string, HomeSourceAction>
  texts?: Record<string,string>
  styles?: Record<string,string>
  scrollNode?: string
  photoCarousel?: boolean
}>()
const emit = defineEmits<{ close:[]; activate:[action:string,event:MouseEvent] }>()
const { desktop: homeDesktopNodes, mobile: homeMobileNodes } = homeDialogSources(props.desktopPanel)
const dialog = ref<HTMLDialogElement | null>(null)
const width = ref(typeof window==='undefined'?1440:window.innerWidth)
const mobile = computed(()=>width.value<=700)
const photoViewport = ref<HTMLElement | null>(null)
const photoHoverViewport = ref<HTMLElement | null>(null)
const photos = props.photoCarousel ? homeStoryDetailPhotoIds.map(id=>homeDesktopNodes.get(id)!) : []
const { activeIndex:photoIndex, select:selectPhoto, paused:photosPaused, togglePause:togglePhotos } = useAutoplayCarousel(photoViewport, props.photoCarousel ? photos.length : 0, { hoverTarget: photoHoverViewport })
const photoDots=['1466:859','1466:860','1466:861','1466:862','1466:863']
const mobilePhotoDots=['1543:55','1543:56','1543:57','1543:58','1543:59']
const showPhotos=computed(()=>props.photoCarousel&&!mobile.value)
const showMobilePhotos=computed(()=>props.photoCarousel&&mobile.value)
const sourceActions=computed(()=>({
  ...props.actions,
  ...(showPhotos.value ? Object.fromEntries(photoDots.map((id,index)=>[id,{action:`photo:${index}`,label:`查看第${index+1}张患者照片`}])) : {}),
  ...(showMobilePhotos.value ? Object.fromEntries(mobilePhotoDots.map((id,index)=>[id,{action:`photo:${index}`,label:`查看第${index+1}张患者照片`}])) : {}),
}))
const photoDotStyles=computed(()=>{
  let left=0
  return Object.fromEntries(photoDots.map((id,index)=>{
    const width=index===photoIndex.value?32:10
    const css=`left:${left}px;width:${width}px;z-index:2;background:${index===photoIndex.value?'#DD6B20':'rgba(255,255,255,.20)'};`
    left+=width+8
    return [id,css]
  }))
})
const photoAttributes=computed(()=>Object.fromEntries(photoDots.map((id,index)=>[id,{'aria-pressed':index===photoIndex.value}])))
const storyScrollContent=props.photoCarousel ? homeDesktopNodes.get('1407:30')! : undefined
const storyBottomContent=props.photoCarousel ? homeDesktopNodes.get('1414:7363')! : undefined
const storyBottomInset=storyBottomContent ? homeDesktopNodes.get('1414:7361')!.height-(storyBottomContent.height+storyBottomContent.y) : 0
const node = computed(()=>(mobile.value?homeMobileNodes.get(props.mobilePanel):homeDesktopNodes.get(props.desktopPanel))!)
const localizedHeight=ref(0)
const renderHeight=computed(()=>Math.max(node.value.height,localizedHeight.value))
const scale = computed(()=>mobile.value?1:Math.min(1,(width.value-48)/node.value.width))
const adaptive = computed(()=>mobile.value&&width.value!==375)
const titleId = computed(()=>mobile.value?props.mobileTitle:props.desktopTitle)
const fixedRoots=['1541:1074','1541:1170']
const attributes = computed<Record<string, Record<string, string | number | boolean>>>(()=>{
  const result:Record<string, Record<string, string | number | boolean>> = {[titleId.value]:{id:'home-source-dialog-title'}}
  if(mobile.value && props.mobilePanel === '1541:1050') {
    result['1541:1074'] = { tabindex:0, role:'region', 'aria-label':tx('常见治疗项目的中外费用对比：') }
  }
  if(props.scrollNode) result[props.scrollNode]={tabindex:0,'aria-label':'治疗全流程，向下滚动查看'}
  return result
})
const nodeStyles = computed(()=>{
  const result:Record<string,string>={...props.styles}
  for(const [id,control] of Object.entries(props.actions)) if(control.action?.endsWith(':close')) result[id]=(result[id]||'')+'z-index:2;'
  if(props.scrollNode&&!mobile.value) result[props.scrollNode]='overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;'
  if(props.photoCarousel&&!mobile.value) {
    result['1407:28']+='background:#fff;'
    result['1407:30']='border-radius:24px;'
  }
  if(showMobilePhotos.value) {
    result['1543:54']='z-index:2;'
    for(const [index,id] of mobilePhotoDots.entries()) result[id]=`background:${index===photoIndex.value?'#DD6B20':'rgba(255,255,255,.45)'};cursor:pointer;`
  }
  for(const id of fixedRoots) result[id]='overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;'
  if (mobile.value && props.mobilePanel === '1541:1050') {
    result['1541:1074'] += 'width:100%!important;max-width:100%;'
    result['1541:1076'] = 'width:482px!important;'
    result['1541:1138'] = 'pointer-events:none;'
    // The first two rows in the mobile export have a 100px last column.
    // Match the 120px columns of the remaining rows, including the divider.
    if (!localized.value) {
      for (const row of [1078, 1088]) {
        result['1541:' + row] = 'width:480px;'
        result['1541:' + (row + 3)] = 'width:360px;'
        result['1541:' + (row + 8)] = 'width:120px;'
      }
      result['1541:1129'] = 'height:59px;'
      result['1541:1130'] = 'top:12px;'
    }
  }
  if(!mobile.value) {
    // These labels hug their text against the left edge of the source
    // heading. Widening their boxes must not centre the translated copy.
    if(props.desktopPanel==='143:4223') {
      for(const id of ['143:4248','143:4250','143:4237','143:4245']) result[id]='text-align:left;'
    }
    return result
  }
  function visit(item:HomeSourceNodeData,parent?:HomeSourceNodeData,fixed=false){
    if(fixed) return
    if(fixedRoots.includes(item.id)) {
      result[item.id]=(result[item.id]||'')+`position:relative;left:0;top:0;width:100%;height:${item.height}px;max-width:100%;`
      return
    }
    const horizontal=parent?.layoutCss?.includes('display: flex;')&&!parent?.layoutCss?.includes('flex-direction: column;')
    const absolute=item.layoutCss?.includes('position:absolute;')
    let css='max-width:100%;'
    if(item.type==='TEXT') {
      css+=/^\d{1,2}$/.test(item.text)?'width:max-content;max-width:none;height:auto;white-space:pre;overflow-wrap:normal;':'height:auto;white-space:pre-wrap;overflow-wrap:anywhere;'
      if(item.id===titleId.value) css+='width:100%;text-align:left;line-height:1.4;'
      else if(item.text.length>70) css+='text-align:left;'
    }
    else if(!item.svg&&!props.actions[item.id]&&!absolute&&item.width>40) {
      css+=horizontal?'flex:1 1 0;width:0;':'width:100%;'
      css+='height:auto;'
    }
    result[item.id]=(result[item.id]||'')+css
    if(item.children.some(child=>child.id===titleId.value)) result[item.id]+='width:calc(100% - 36px);'
    if(props.actions[item.id]?.action?.endsWith(':close')) result[item.id]='left:auto;right:8px;z-index:2;'
    if(item.id==='1543:53') result[item.id]+='aspect-ratio:3/2;height:auto;'
    if(item.id==='1543:54') result[item.id]='top:auto;bottom:12px;left:50%;right:auto;width:112px;transform:translateX(-50%);z-index:2;'
    item.children.forEach(child=>visit(child,item))
  }
  if(adaptive.value) {
    visit(node.value)
    result[node.value.id]='width:100%;height:auto;'
  } else {
    result[titleId.value]=(result[titleId.value]||'')+'width:100%;height:auto;white-space:normal;text-align:left;line-height:1.4;'
    const visitText=(item:HomeSourceNodeData)=>{if(item.type==='TEXT'&&item.text.length>70)result[item.id]=(result[item.id]||'')+'text-align:left;';item.children.forEach(visitText)}
    visitText(node.value)
  }
  return result
})
let originalOverflow=''
let trigger:HTMLElement|null=null
function resize(){width.value=window.innerWidth}
function activate(action:string,event:MouseEvent){
  if(action.startsWith('photo:')) { selectPhoto(Number(action.split(':')[1])); return }
  if(action.endsWith(':close')) { emit('close'); return }
  emit('activate',action,event)
}
function photoKey(event:KeyboardEvent) {
  if(!['ArrowLeft','ArrowRight'].includes(event.key))return
  event.preventDefault()
  selectPhoto(photoIndex.value+(event.key==='ArrowRight'?1:-1))
}
function closeOutside(event:MouseEvent){if(event.target===dialog.value)emit('close')}
onMounted(async()=>{
  trigger=document.activeElement instanceof HTMLElement?document.activeElement:null
  originalOverflow=document.body.style.overflow
  document.body.style.overflow='hidden'
  window.addEventListener('resize',resize,{passive:true})
  dialog.value?.showModal()
  await nextTick()
  dialog.value?.querySelector<HTMLElement>('[data-source-action$=":close"]')?.focus({preventScroll:true})
})
onBeforeUnmount(()=>{
  dialog.value?.close()
  document.body.style.overflow=originalOverflow
  window.removeEventListener('resize',resize)
  trigger?.focus({preventScroll:true})
})
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialog" class="home-source-dialog" :class="{'is-mobile':mobile}" aria-labelledby="home-source-dialog-title" @cancel.prevent="emit('close')" @click="closeOutside">
      <div class="home-source-dialog__position" :style="mobile?undefined:{width:`${node.width*scale}px`,height:`${renderHeight*scale}px`}">
        <div class="home-source-dialog__canvas" :style="mobile?undefined:{width:`${node.width}px`,height:`${renderHeight}px`,transform:`scale(${scale})`}">
          <HomeSourceNode :node="node" root :fluid="adaptive" :fixed-roots="fixedRoots" :actions="sourceActions" :texts="texts" :styles="nodeStyles" :attributes="attributes" :hidden="showPhotos ? ['1407:20','1466:858'] : showMobilePhotos ? ['1543:53'] : undefined" @layout="localizedHeight=$event" @activate="activate">
            <template #after="{node:sourceNode}">
              <div v-if="showMobilePhotos&&sourceNode.id==='1543:52'" ref="photoViewport" class="home-mobile-story-photos" role="region" :aria-label="tx('患者就医照片')" @keydown="photoKey"><div ref="photoHoverViewport" class="home-mobile-story-photos__images"><div v-for="(photo,index) in photos" :key="photo.id" class="home-mobile-story-photos__image" :class="{'is-active':index===photoIndex}" :aria-hidden="index!==photoIndex" role="img" :aria-label="tx(`Michael W. 的第${index+1}张就医照片`)"><HomeSourceNode :node="photo" root /></div></div></div>
              <div v-if="showPhotos && sourceNode.id==='1407:19'" ref="photoViewport" class="home-story-photos" role="region" :aria-roledescription="tx('轮播')" :aria-label="tx('患者就医照片')" :data-story-detail-state="photoIndex+1" @keydown="photoKey">
                <div ref="photoHoverViewport" class="home-story-photos__images" :aria-label="tx('患者照片')">
                  <div v-for="(photo,index) in photos" :key="photo.id" class="home-story-photos__photo" :class="{'is-active':index===photoIndex}" :aria-hidden="index!==photoIndex" :data-detail-photo="index+1" role="img" :aria-label="tx(`Michael W. 的第${index+1}张就医照片`)"><HomeSourceNode :node="photo" root /></div>
                </div>
                <HomeSourceNode :node="homeDesktopNodes.get('1466:858')!" :actions="sourceActions" :styles="photoDotStyles" :attributes="photoAttributes" @activate="activate" />
                <button class="home-story-photos__pause" type="button" :aria-pressed="photosPaused" @click="togglePhotos">{{tx(photosPaused?'播放患者照片':'暂停患者照片')}}</button>
              </div>
              <div v-if="showPhotos && sourceNode.id==='1407:28'" aria-hidden="true" class="home-story-scroll-spacer" :style="{top:`${storyScrollContent!.height}px`,height:`${storyBottomInset}px`}" />
            </template>
          </HomeSourceNode>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.home-source-dialog { position:fixed; inset:0; width:100%; max-width:none; height:100%; max-height:none; margin:0; border:0; padding:40px 24px; overflow:auto; overscroll-behavior:contain; background:transparent; -webkit-font-smoothing:antialiased; }
.home-source-dialog[open] { display:flex; flex-direction:column; align-items:center; }
.home-source-dialog::backdrop { background:rgba(0,0,0,.5); backdrop-filter:blur(4px); }
.home-source-dialog__position { flex:none; margin:auto; }
.home-source-dialog__canvas { transform-origin:top left; font-family:'PingFang SC',sans-serif; }
.home-source-dialog.is-mobile { padding:16px 16px 36px; }
.is-mobile .home-source-dialog__position,.is-mobile .home-source-dialog__canvas { width:100%; }
.home-mobile-story-photos{position:absolute;inset:0;overflow:hidden;border-radius:24px;z-index:1}.home-mobile-story-photos__images,.home-mobile-story-photos__image{position:absolute;inset:0}.home-mobile-story-photos__image{opacity:0;transition:opacity .5s ease}.home-mobile-story-photos__image.is-active{opacity:1}.home-mobile-story-photos__image :deep(.home-source-node--root){width:100%!important;height:100%!important;background-position:center!important;background-size:cover!important}
@media (prefers-reduced-motion:reduce){.home-mobile-story-photos__image{transition:none}}
.home-source-dialog :deep(button:focus-visible),.home-source-dialog :deep([tabindex="0"]:focus-visible) { outline:2px solid #2563eb; outline-offset:2px; }
.home-story-photos { position:absolute; inset:0; }
.home-story-photos__images { position:absolute; inset:0; pointer-events:none; }
.home-story-photos__photo { position:absolute; inset:0; opacity:0; pointer-events:none; transition:opacity .5s cubic-bezier(.22,1,.36,1); }
.home-story-photos__photo.is-active { opacity:1; pointer-events:auto; }
.home-story-photos__pause { position:absolute; right:8px; top:8px; border:0; border-radius:6px; padding:8px 12px; background:#1e3a5f; color:#fff; cursor:pointer; }
.home-story-photos__pause:not(:focus-visible) { width:1px; height:1px; padding:0; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
.home-story-scroll-spacer { position:absolute; left:0; width:100%; pointer-events:none; }
@media(prefers-reduced-motion:reduce) { .home-story-photos__photo { transition:none; } }
</style>
