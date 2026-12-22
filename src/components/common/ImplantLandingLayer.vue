<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { headings, type ImplantNode } from '@/data/implant-landing/layout'

export type LandingAction = { label?: string; action?: string; to?: RouteLocationRaw; href?: string; outside?: boolean; entry?: string; expanded?: boolean; controls?: string; current?: boolean }
export type LandingContext = {
  actions: Record<string, LandingAction | undefined>
  suppress: Set<string>
  text: Record<string, string>
  lines?: Record<string, { width?: number; accent?: number; price?: boolean }>
  filmActive: Record<'doctor'|'cases', boolean>
  filmLabel: Record<'doctor'|'cases', string>
}
const props = defineProps<{ node: ImplantNode; context: LandingContext; root?: boolean }>()
const emit = defineEmits<{ activate: [action: string] }>()
const n = computed(() => props.node)
const control = computed(() => props.context.actions[n.value.id])
const tag = computed(() => control.value?.to ? RouterLink : control.value?.href ? 'a' : control.value?.action ? 'button'
  : headings[n.value.id] || (n.value.type === 'TEXT' ? 'span' : 'div'))
const style = computed(() => {
  const v = n.value
  const localizedWidth = props.context.lines?.[v.id]?.width
  // Neutralize the node's local offset (or mirrored button transform) only
  // when the responsive parent explicitly owns geometry.
  const authored = props.root ? v.css.replace(/(?:^|;)transform(?:-origin)?:[^;]+/g, '') : v.css
  return `${authored};left:${props.root ? 0 : v.x}px;top:${props.root ? 0 : v.y}px;width:${localizedWidth ?? v.w}px;height:${v.h}px;`
})
const text = computed(() => props.context.text[n.value.id] ?? n.value.text)
const isTranslated=computed(()=>text.value!==n.value.text)
const localizedHint=computed(()=>props.context.lines?.[n.value.id])
const lastRun=computed(()=>n.value.runs?.slice(-1)[0])
const lines = computed(() => {
  if(text.value!==n.value.text || !n.value.text) return []
  const value = n.value.text
  const sourceRuns = n.value.runs || [{text:value,css:''}]
  const breaks = [0,...(n.value.breaks||value.split('\n').slice(0,-1).map((_,i,a)=>a.slice(0,i+1).join('\n').length+1)),value.length]
  return breaks.slice(0,-1).map((start,i)=>{
    const end=breaks[i+1]!
    let pos=0
    return sourceRuns.flatMap(r=>{
      const from=Math.max(0,start-pos),to=Math.min(r.text.length,end-pos)
      pos+=r.text.length
      return to>from?[{css:r.css,text:r.text.slice(from,to).replace(/\n$/,'')}]:[]
    })
  })
})
const styleBinding = computed(() => control.value?.to ? { to:control.value.to } : control.value?.href ? {
  href:control.value.href, target:control.value.outside?'_blank':undefined, rel:control.value.outside?'noopener noreferrer':undefined,
} : control.value?.action ? { type:'button' } : {})
</script>

<template>
  <component v-if="!n.hidden && !context.suppress.has(n.id)" :is="tag" v-bind="styleBinding"
    class="implant-fig-layer" :class="{ 'implant-fig-root':root, 'implant-fig-text': n.type === 'TEXT', 'implant-fig-control':control, 'implant-fig-translated':isTranslated }"
    :style="style" :data-figma-node="n.id" :data-implant-name="n.name" :aria-label="control?.label"
    :aria-expanded="control?.expanded" :aria-controls="control?.controls" :aria-current="control?.current ? 'true' : undefined" :data-contact-entry="control?.entry"
    @click="control?.action && emit('activate',control.action)">
    <i v-for="(paint,i) in n.paints" :key="i" class="implant-fig-paint" :style="paint" aria-hidden="true"/>
    <span v-if="n.vector" class="implant-fig-vector" aria-hidden="true" v-html="n.vector"/>
    <template v-if="lines.length"><span v-for="(line,l) in lines" :key="l" class="implant-fig-line"><span v-for="(run,i) in line" :key="i" :style="run.css">{{ run.text }}</span></span></template>
    <template v-else-if="isTranslated && localizedHint?.price && text">
      <span :style="n.runs?.[0]?.css">{{ text.slice(0,-5) }}</span><span :style="lastRun?.css">{{ text.slice(-5) }}</span>
    </template>
    <template v-else-if="isTranslated && localizedHint?.accent !== undefined && text">
      <span v-for="(line,i) in text.split('\n')" :key="i" class="implant-fig-translated-line" :style="i===localizedHint.accent?lastRun?.css:undefined">{{ line }}</span>
    </template>
    <template v-else-if="text">{{ text }}</template>
    <template v-if="n.video">
      <video v-if="context.filmActive[n.video]" :key="n.video" class="implant-fig-film" :src="`/videos/implant-landing/${n.video}.mp4`"
        :poster="n.poster" controls autoplay playsinline preload="metadata" :aria-label="context.filmLabel[n.video]"/>
    </template>
    <ImplantLandingLayer v-for="child in n.children" :key="child.id" :node="child" :context="context" @activate="emit('activate',$event)"/>
  </component>
</template>

<style>
.implant-fig-layer { position:absolute; box-sizing:border-box; display:block; margin:0; padding:0; max-width:none; min-width:0; }
.implant-fig-layer:not(.implant-fig-text) { isolation:auto; }
.implant-fig-paint { position:absolute; inset:0; pointer-events:none; border-radius:inherit; }
.implant-fig-vector { position:absolute; inset:0; pointer-events:none; }
.implant-fig-vector svg { overflow:visible; display:block; }
.implant-fig-line { display:block; white-space:pre; }
.implant-fig-translated-line { display:block; white-space:normal; }
.implant-fig-control { cursor:pointer; appearance:none; color:inherit; text-decoration:none; }
.implant-fig-control:not([style*="border-style"]) { border:0; }
.implant-fig-control:not([style*="background:"]) { background:transparent; }
.implant-fig-control:focus-visible { outline:2px solid #2d88ee; outline-offset:3px; z-index:2; }
.implant-fig-film { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block; border-radius:inherit; background:#071827; }
</style>
