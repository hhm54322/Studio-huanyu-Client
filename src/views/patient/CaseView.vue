<script setup lang="ts">
import { useSiteCopy } from '@/i18n/siteCopy'
const { tx } = useSiteCopy()

import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { Check, Search } from 'lucide-vue-next'
import CountUpNumber from '@/components/common/CountUpNumber.vue'
import PatientCaseDialog from '@/components/common/PatientCaseDialog.vue'
import { patientCases, type PatientCase } from '@/data/patientCases'
import caseSource from '../../../docs/figma-source/cases/content-2026-09-29.json'

const sourceIcon = (session: number, node: number) => `/images/figma/case-source/node-${session}-${node}.svg`
const cardLayer = (patient: PatientCase, offset:number) => `4342:${Number(patient.cardId.split(':')[1]) + offset}`
const selectedCase = ref<PatientCase | null>(null)
const caseMetadata = [
  { region: '新西兰', specialty: '肿瘤科', treatment: '细胞治疗', stay: null, avatar: '4342-1279' },
  { region: '印度尼西亚', specialty: '肿瘤科', treatment: '质子治疗', stay: null, avatar: '4342-1301' },
  { region: '美国', specialty: '肿瘤科', treatment: '靶向治疗', stay: null, avatar: '4342-1325' },
  { region: '英国', specialty: '骨科', treatment: '手术治疗', stay: 5, avatar: '4342-1349' },
  { region: '美国', specialty: '骨科', treatment: '手术治疗', stay: 7, avatar: '4342-1373' },
  { region: '印度尼西亚', specialty: '肿瘤科', treatment: '综合治疗', stay: null, avatar: '4342-1397' },
] as const
const storyCases = patientCases.map((patient, index) => ({ ...caseMetadata[index]!, patient }))
const filterOptions = {
  specialty: ['肿瘤科', '骨科'],
  region: ['新西兰', '印度尼西亚', '美国', '英国'],
  treatment: ['细胞治疗', '质子治疗', '靶向治疗', '手术治疗', '综合治疗'],
  duration: ['7天内', '8-14天'],
}

const draftFilters = reactive({ specialty: '', region: '', treatment: '', duration: '' })
const activeFilters = reactive({ specialty: '', region: '', treatment: '', duration: '' })
const matchOpen = ref(false)
const matchApplied = ref(false)
const filtersChanged = ref(false)
const closeButton = ref<HTMLButtonElement | null>(null)
const matcherDialog = ref<HTMLElement | null>(null)
let matcherTrigger: HTMLElement | null = null
const matcher = reactive({ focus: '', age: '', timing: '' })

const filteredCases = computed(() => storyCases.filter((item) => {
  if (matchApplied.value && item.specialty !== matcher.focus) return false
  if (activeFilters.specialty && item.specialty !== activeFilters.specialty) return false
  if (activeFilters.region && item.region !== activeFilters.region) return false
  if (activeFilters.treatment && item.treatment !== activeFilters.treatment) return false
  if (activeFilters.duration && item.stay === null) return false
  if (activeFilters.duration === '7天内' && item.stay! > 7) return false
  if (activeFilters.duration === '8-14天' && (item.stay! < 8 || item.stay! > 14)) return false
  return true
}))

const canMatch = computed(() => Boolean(matcher.focus))

async function alignMatcherText() {
  await nextTick()
  await document.fonts.ready
  const dialog = matcherDialog.value
  if (!dialog || window.innerWidth <= 650) return
  const sourceBaselines: [string, number][] = [
    ['legend > span', 20.6399993896],
    ['fieldset > p', 16.0400009155],
    ['.matcher-option-label', 13.6875],
    ['.matcher-submit-label', 13.7600002289],
  ]
  for (const [selector, expected] of sourceBaselines) {
    for (const element of dialog.querySelectorAll<HTMLElement>(selector)) {
      element.style.transform = ''
      const marker = document.createElement('span')
      marker.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline;'
      element.append(marker)
      const scale = element.offsetHeight ? element.getBoundingClientRect().height / element.offsetHeight : 1
      const actual = (marker.getBoundingClientRect().top - element.getBoundingClientRect().top) / (scale || 1)
      marker.remove()
      element.style.transform = `translateY(${expected - actual}px)`
    }
  }
}

function applyFilters() {
  filtersChanged.value = true
  Object.assign(activeFilters, draftFilters)
  matchApplied.value = false
}

function resetFilters() {
  filtersChanged.value = true
  Object.assign(draftFilters, { specialty: '', region: '', treatment: '', duration: '' })
  Object.assign(activeFilters, draftFilters)
  matchApplied.value = false
}

function openMatcher(event?: MouseEvent) {
  const source = event?.currentTarget
  matcherTrigger = source instanceof HTMLElement
    ? source
    : document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
  matchOpen.value = true
}

function closeMatcher() {
  matchOpen.value = false
  matcherTrigger?.focus({ preventScroll: true })
}

function restoreMatcherFocus() {
  matcherTrigger?.focus({ preventScroll: true })
}

async function submitMatch() {
  if (!canMatch.value) return

  resetFilters()
  if (matcher.focus === '肿瘤科' || matcher.focus === '骨科') draftFilters.specialty = matcher.focus
  Object.assign(activeFilters, draftFilters)
  matchApplied.value = true
  closeMatcher()

  await nextTick()
  document.querySelector('#case-results')?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  })
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && matchOpen.value) { closeMatcher(); return }
  if (event.key !== 'Tab' || !matchOpen.value || !matcherDialog.value) return
  const focusable = Array.from(matcherDialog.value.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'))
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (!first || !last) return
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
}

watch(matchOpen, async (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) {
    window.addEventListener('keydown', handleKeydown)
    await nextTick()
    closeButton.value?.focus()
    await alignMatcherText()
  } else {
    window.removeEventListener('keydown', handleKeydown)
  }
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="case-page" data-figma-node="4342:1210" data-figma-collapsed="4342:1211 4342:1212">
    <div class="case-source-hidden" hidden v-html="caseSource.hiddenHtml" />
    <section class="case-hero" data-figma-node="4342:1213">
      <div class="case-hero__shape" aria-hidden="true" />
      <div class="hy-container case-hero__content" data-figma-node="4342:1214" data-reveal>
        <div class="case-hero__copy" data-figma-node="4342:1215">
        <h1 data-figma-node="4342:1230" data-figma-collapsed="4342:1229">{{ tx("患者真实就医经历") }}</h1>
        <p data-figma-node="4342:1232" data-figma-collapsed="4342:1231">{{ tx("按科室、来源地区、治疗类型筛选了解国际患者从咨询到康复的完整路径") }}</p>
        <button class="case-match-button" data-figma-node="4342:1233" type="button" @click="openMatcher">
          <img :src="sourceIcon(190, 5324)" data-figma-node="4342:1234" data-figma-collapsed="4342:1235 4342:1236" alt="" />
          <span class="button-label" data-figma-node="4342:1237">{{ tx("开始智能匹配") }}</span>
        </button>
        </div>
      </div>
    </section>

    <section id="case-results" class="case-directory hy-section" data-figma-node="4342:1238">
      <div class="hy-container">
        <form class="case-filters" data-figma-node="4342:1240" data-figma-collapsed="4342:1239" :aria-label="tx('患者案例筛选')" @submit.prevent="applyFilters">
          <label data-figma-node="4342:1241">
            <span>{{ tx("科室/病种") }}</span>
            <select v-model="draftFilters.specialty">
              <option value="" data-figma-node="4342:1242">{{ tx("科室/病种") }}</option>
              <option v-for="item in filterOptions.specialty" :key="item" :value="item">{{ tx(item) }}</option>
            </select>
            <span class="filter-arrow" data-figma-node="4342:1243"><img :src="sourceIcon(221, 6196)" data-figma-node="4342:1244" data-figma-collapsed="4342:1245" alt="" /></span>
          </label>
          <label data-figma-node="4342:1246">
            <span>{{ tx("来源地区") }}</span>
            <select v-model="draftFilters.region">
              <option value="" data-figma-node="4342:1247">{{ tx("来源地区") }}</option>
              <option v-for="item in filterOptions.region" :key="item" :value="item">{{ tx(item) }}</option>
            </select>
            <span class="filter-arrow" data-figma-node="4342:1248"><img :src="sourceIcon(221, 6201)" data-figma-node="4342:1249" data-figma-collapsed="4342:1250" alt="" /></span>
          </label>
          <label data-figma-node="4342:1251">
            <span>{{ tx("治疗类型") }}</span>
            <select v-model="draftFilters.treatment">
              <option value="" data-figma-node="4342:1252">{{ tx("治疗类型") }}</option>
              <option v-for="item in filterOptions.treatment" :key="item" :value="item">{{ tx(item) }}</option>
            </select>
            <span class="filter-arrow" data-figma-node="4342:1253"><img :src="sourceIcon(221, 6206)" data-figma-node="4342:1254" data-figma-collapsed="4342:1255" alt="" /></span>
          </label>
          <label data-figma-node="4342:1256">
            <span>{{ tx("就诊时长") }}</span>
            <select v-model="draftFilters.duration">
              <option value="" data-figma-node="4342:1257">{{ tx("就诊时长") }}</option>
              <option v-for="item in filterOptions.duration" :key="item" :value="item">{{ tx(item) }}</option>
            </select>
            <span class="filter-arrow" data-figma-node="4342:1258"><img :src="sourceIcon(221, 6211)" data-figma-node="4342:1259" data-figma-collapsed="4342:1260" alt="" /></span>
          </label>
          <button class="case-filter-submit" data-figma-node="4342:1261" type="submit"><img :src="sourceIcon(221, 6214)" data-figma-node="4342:1262" data-figma-collapsed="4342:1263" alt="" /><span class="button-label" data-figma-node="4342:1264">{{ tx("筛选") }}</span></button>
          <button class="case-filter-reset" data-figma-node="4342:1265" type="button" @click="resetFilters"><img :src="sourceIcon(221, 6218)" data-figma-node="4342:1266" data-figma-collapsed="4342:1267" alt="" /><span class="button-label" data-figma-node="4342:1268">{{ tx("重置") }}</span></button>
        </form>

        <Transition name="match-note">
          <div v-if="matchApplied" class="case-match-note" role="status">
            <Check class="h-5 w-5" />
            <span>{{ filteredCases.length ? tx('已按所选健康问题筛选案例。') : tx('暂未找到与所选健康问题匹配的案例。') }}</span>
            <button type="button" @click="openMatcher">{{ tx("重新匹配") }}</button>
          </div>
        </Transition>

        <div v-if="filteredCases.length" class="case-grid" data-figma-node="4342:1275">
          <article v-for="(item, index) in filteredCases" :key="item.patient.id"
            data-reveal :class="{ 'is-visible': filtersChanged }" :data-figma-node="item.patient.cardId"
            :style="{ '--reveal-delay': `${index * 90}ms` }" role="button" tabindex="0"
            @click="selectedCase = item.patient" @keydown.enter.prevent="selectedCase = item.patient" @keydown.space.prevent="selectedCase = item.patient">
            <header :data-figma-node="cardLayer(item.patient, 1)">
              <div class="case-avatar" :class="`case-avatar--${item.patient.id}`" :data-figma-node="cardLayer(item.patient, 2)"><img :data-figma-node="cardLayer(item.patient, 3)" :src="`/images/patient-stories/figma-${item.avatar}.webp`" :alt="tx('患者照片')" /></div>
              <div class="case-identity" :data-figma-node="cardLayer(item.patient, 4)"><h2 :data-figma-node="item.patient.name.nodeId" :data-figma-collapsed="cardLayer(item.patient, 5)">{{ tx(item.patient.name.text) }}</h2><p :data-figma-node="item.patient.specialty.nodeId" :data-figma-collapsed="cardLayer(item.patient, 7)">{{ tx(item.patient.specialty.text) }}</p></div>
            </header>
            <div class="case-card__body" :data-figma-node="cardLayer(item.patient, item.patient.id === 1 ? 9 : 11)"><h3 :data-figma-node="item.patient.headline.nodeId" :data-figma-collapsed="cardLayer(item.patient, item.patient.id === 1 ? 10 : 12)">{{ tx(item.patient.headline.text) }}</h3>
              <dl><div v-for="field in item.patient.cardFields" :key="field.nodeId" :data-figma-node="field.nodeId" :data-figma-collapsed="`4342:${Number(field.nodeId.split(':')[1]) - 1}`"><dd><template v-if="tx(field.text).search(/[：:]/) > 0"><strong>{{ tx(field.text).slice(0, tx(field.text).search(/[：:]/) + 1) }}</strong>{{ tx(field.text).slice(tx(field.text).search(/[：:]/) + 1) }}</template><template v-else>{{ tx(field.text) }}</template></dd></div></dl>
            </div>
          </article>
        </div>

        <div v-else class="case-empty">
          <Search class="h-7 w-7" />
          <h2>{{ tx("暂未找到完全匹配的案例") }}</h2>
          <p>{{ tx("调整筛选条件，或使用智能匹配获取更接近的参考路径。") }}</p>
          <button type="button" @click="resetFilters">{{ tx("查看全部案例") }}</button>
        </div>
      </div>
    </section>

    <section class="case-summary" data-figma-node="4342:1464" :aria-label="tx('服务数据')">
      <div class="hy-container" data-figma-node="4342:1466" data-figma-collapsed="4342:1465">
        <div v-for="(metric, index) in caseSource.metrics" :key="metric.nodeId" class="summary-metric" :data-figma-node="`4342:${1467 + index * 5}`">
          <CountUpNumber :value="metric.value" :data-figma-node="`4342:${1469 + index * 5}`" :data-figma-collapsed="`4342:${1468 + index * 5}`" /><span :data-figma-node="`4342:${1471 + index * 5}`" :data-figma-collapsed="`4342:${1470 + index * 5}`">{{ tx(metric.label) }}</span>
        </div>
        <i v-for="index in 3" :key="index" class="summary-divider" :data-figma-node="`4342:${1486 + index}`" aria-hidden="true" />
      </div>
    </section>

    <PatientCaseDialog :patient="selectedCase" @close="selectedCase = null" />

    <Teleport to="body">
      <Transition name="matcher" @after-leave="restoreMatcherFocus">
        <div v-if="matchOpen" class="matcher-backdrop" @mousedown.self.prevent="closeMatcher">
          <section ref="matcherDialog" class="matcher-dialog" role="dialog" aria-modal="true" aria-labelledby="matcher-title">
            <header>
              <div>
                <h2 id="matcher-title">{{ tx("智能匹配") }}</h2>
              </div>
              <button ref="closeButton" type="button" :aria-label="tx('关闭智能匹配')" @click="closeMatcher"><img src="/images/figma/smart-match-close.svg" alt="" /></button>
            </header>

            <div class="matcher-dialog__body">
              <fieldset>
                  <legend><b>1</b><span>{{ tx("您主要关注哪类健康问题? ") }}<em>*</em></span></legend>
                <p>{{ tx("选择大类即可，无需填写具体病情") }}</p>
                <div class="matcher-options matcher-options--wide">
                  <button
                    v-for="item in ['肿瘤科', '心血管', '骨科', '生殖医学', '消化系统', '体检筛查', '牙科', '其他']"
                    :key="item"
                    type="button"
                    :class="{ active: matcher.focus === item }"
                    :aria-pressed="matcher.focus === item"
                    @click="matcher.focus = item"
                  ><span class="matcher-option-label">{{ tx(item) }}</span></button>
                </div>
              </fieldset>

              <fieldset>
                <legend><b>2</b><span>{{ tx("方便分享一下年龄吗？") }}</span></legend>
                <p>{{ tx("年龄暂不参与案例筛选，不作为健康判断依据") }}</p>
                <div class="matcher-options">
                  <button
                    v-for="item in ['18-30', '31-45', '46-60', '60+']"
                    :key="item"
                    type="button"
                    :class="{ active: matcher.age === item }"
                    :aria-pressed="matcher.age === item"
                    @click="matcher.age = item"
                  ><span class="matcher-option-label">{{ tx(item) }}</span></button>
                </div>
              </fieldset>

              <fieldset>
                  <legend><b>3</b><span>{{ tx("您计划在哪个时间段就医?") }}</span></legend>
                <p>{{ tx("就医时间暂不参与案例筛选") }}</p>
                <div class="matcher-options">
                  <button
                    v-for="item in ['1个月内', '1-3个月', '3-6个月', '暂未确定']"
                    :key="item"
                    type="button"
                    :class="{ active: matcher.timing === item }"
                    :aria-pressed="matcher.timing === item"
                    @click="matcher.timing = item"
                  ><span class="matcher-option-label">{{ tx(item) }}</span></button>
                </div>
              </fieldset>
            </div>

            <footer>
              <button type="button" :disabled="!canMatch" @click="submitMatch">
                <span class="matcher-submit-label">{{ tx("为我推荐相似病例") }}</span><img src="/images/figma/smart-match-arrow.svg" alt="" />
              </button>
            </footer>
          </section>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.case-page { margin-top: -72px; }
.case-hero { position: relative; min-height: 600px; overflow: hidden; background: #edf7fb; }
.case-hero::before { position:absolute; inset:0; background:linear-gradient(90deg,rgba(239,248,252,.98) 0%,rgba(239,248,252,.86) 45%,rgba(239,248,252,.1) 73%),url('/images/patient-case.jpg') 82% 35%/52% auto no-repeat; content:''; }
.case-hero__shape { position: absolute; top: 0; right: -1px; width: 34%; height: 100%; border-left:1px solid rgba(54,120,239,.07); background: rgba(229,242,248,.14); clip-path: polygon(58% 0, 100% 0, 100% 100%, 0 100%); }
.case-hero__content { position: relative; z-index: 1; padding-top: 185px; padding-bottom: 80px; }
.case-hero h1 { max-width: 700px; margin: 17px 0 18px; color: #173565; font-size: 48px; line-height: 1.22; font-weight: 760; }
.case-hero p { max-width: 600px; margin: 0; color: #667987; font-size: 14px; line-height: 1.8; }
.case-match-button { display: inline-flex; min-height: 46px; align-items: center; gap: 9px; margin-top: 30px; border: 0; border-radius: 7px; padding: 0 21px; background: #173565; color: #fff; box-shadow: 0 10px 22px rgba(23, 53, 101, .16); font-size: 12px; font-weight: 700; cursor: pointer; transition: transform .28s cubic-bezier(.22, 1, .36, 1), background .2s ease, box-shadow .28s ease; }
.case-match-button svg:last-child { margin-left: 4px; transition: transform .25s ease; }
.case-match-button:hover { background: #214879; box-shadow: 0 17px 34px rgba(23, 53, 101, .24); transform: translateY(-3px); }
.case-match-button:hover svg:last-child { transform: translateX(4px); }

.case-directory { scroll-margin-top: 88px; background: #fff; }
.case-filters { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)) auto auto; gap: 14px; align-items: end; }
.case-filters label { min-width: 0; }
.case-filters label > span { display: block; margin-bottom: 7px; color: #8293a1; font-size: 11px; font-weight: 700; }
.case-filters select { width: 100%; height: 50px; border: 1px solid #dce4e9; border-radius: 7px; padding: 0 40px 0 16px; outline: 0; background: #fff; color: #516676; font-size: 13px; cursor: pointer; transition: border-color .2s ease, box-shadow .2s ease; }
.case-filters select:focus { border-color: var(--hy-blue); box-shadow: 0 0 0 3px rgba(22, 133, 195, .1); }
.case-filter-submit, .case-filter-reset { display: inline-flex; height: 50px; align-items: center; justify-content: center; gap: 7px; border-radius: 7px; padding: 0 18px; font-size: 13px; font-weight: 700; cursor: pointer; transition: transform .2s ease, background .2s ease, color .2s ease; }
.case-filter-submit { border: 1px solid #e56e1b; background: #e56e1b; color: #fff; }
.case-filter-submit:hover { background: #d96111; transform: translateY(-2px); }
.case-filter-reset { border: 0; background: transparent; color: #657b8a; }
.case-filter-reset:hover { color: var(--hy-blue); }
.case-match-note { display: flex; align-items: center; gap: 10px; margin-top: 28px; border: 1px solid #cfe6f1; border-radius: 7px; padding: 13px 16px; background: #f2f9fc; color: #36576c; font-size: 13px; }
.case-match-note > svg { flex: none; color: #24a475; }
.case-match-note button { margin-left: auto; border: 0; background: transparent; color: var(--hy-blue); font-weight: 700; cursor: pointer; }
.match-note-enter-active, .match-note-leave-active { transition: opacity .25s ease, transform .35s cubic-bezier(.22, 1, .36, 1); }
.match-note-enter-from, .match-note-leave-to { opacity: 0; transform: translateY(-8px); }

.case-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 26px; margin-top: 48px; }
.case-grid article { overflow: hidden; border: 1px solid #e7ecef; border-radius: 8px; background: #f5f6f7; transition: transform .35s cubic-bezier(.22, 1, .36, 1), box-shadow .35s ease, border-color .25s ease; }
.case-grid article:hover { border-color: #d2e3eb; box-shadow: 0 20px 48px rgba(16, 53, 76, .11); transform: translateY(-6px); }
.case-grid header { display: flex; align-items: center; gap: 13px; padding: 24px 26px 0; }
.case-avatar { width: 58px; height: 58px; flex: none; overflow: hidden; border: 3px solid #fff; border-radius: 50%; box-shadow: 0 5px 16px rgba(19, 57, 80, .12); }
.case-avatar img { width: 100%; height: 100%; object-fit: cover; transform: scale(1.9); }
.case-grid header h2 { margin: 0; color: #213b54; font-size: 17px; }
.case-grid header p { margin: 3px 0 0; color: #8a9aa5; font-size: 11px; }
.case-grid header > span { margin-left: auto; border-radius: 20px; padding: 5px 10px; background: #dff3eb; color: #16865f; font-size: 10px; font-weight: 800; }
.case-card__body { padding: 27px 26px 30px; }
.case-card__body h3 { margin: 0 0 20px; color: #173653; font-size: 23px; line-height: 1.35; }
.case-card__body dl { display: grid; gap: 10px; margin: 0; }
.case-card__body dl > div { display: flex; align-items: baseline; color: #526675; font-size: 12px; line-height: 1.75; }
.case-card__body dt { flex: none; color: #253e53; font-weight: 750; }
.case-card__body dd { margin: 0; }
.case-empty { display: grid; min-height: 320px; margin-top: 48px; place-items: center; align-content: center; border: 1px dashed #cedde5; border-radius: 8px; background: #f8fbfc; color: #8093a1; text-align: center; }
.case-empty h2 { margin: 14px 0 3px; color: #26455d; font-size: 20px; }
.case-empty p { margin: 0 0 16px; font-size: 13px; }
.case-empty button { border: 0; background: transparent; color: var(--hy-blue); font-weight: 750; cursor: pointer; }

.case-summary { padding: 66px 0; background: #173565; color: #fff; }
.case-summary > div { display: grid; grid-template-columns: repeat(4, 1fr); }
.case-summary div > div { padding: 0 30px; border-left: 1px solid rgba(255, 255, 255, .13); text-align: center; }
.case-summary div > div:first-child { border-left: 0; }
.case-summary strong { display: block; color: #38d9ef; font-size: 48px; line-height: 1.1; }
.case-summary span { display: block; margin-top: 12px; color: rgba(255, 255, 255, .7); font-size: 12px; }

.matcher-backdrop { position: fixed; z-index: 100; inset: 0; display: grid; place-items: center; overflow-y: auto; padding: 28px; background: rgba(4, 22, 36, .64); backdrop-filter: blur(5px); }
.matcher-dialog { width: min(920px, 100%); max-height: calc(100vh - 56px); overflow: hidden; border-radius: 8px; background: #fff; box-shadow: 0 32px 100px rgba(2, 20, 33, .3); }
.matcher-dialog > header { display: flex; align-items: flex-start; justify-content: space-between; padding: 28px 34px 17px; }
.matcher-dialog > header span { display: flex; align-items: center; gap: 7px; color: var(--hy-blue); font-size: 10px; font-weight: 800; }
.matcher-dialog > header h2 { margin: 5px 0 0; color: #173653; font-size: 31px; }
.matcher-dialog > header > button { display: grid; width: 38px; height: 38px; place-items: center; border: 0; border-radius: 50%; background: #f2f6f8; color: #587083; cursor: pointer; transition: background .2s ease, color .2s ease, transform .2s ease; }
.matcher-dialog > header > button:hover { background: #e6f2f7; color: var(--hy-blue); transform: rotate(5deg); }
.matcher-dialog__body { max-height: calc(100vh - 260px); overflow-y: auto; padding: 8px 34px 24px; }
.matcher-dialog fieldset { margin: 0; border: 0; padding: 21px 0 4px; }
.matcher-dialog fieldset + fieldset { margin-top: 8px; border-top: 1px solid #edf1f3; }
.matcher-dialog legend { display: flex; align-items: center; gap: 10px; padding: 0; color: #203b55; font-size: 20px; font-weight: 750; }
.matcher-dialog legend b { display: grid; width: 24px; height: 24px; flex: none; place-items: center; border-radius: 50%; background: #e56e1b; color: #fff; font-size: 11px; }
.matcher-dialog legend em { margin-left: 3px; color: #c63232; font-style: normal; }
.matcher-dialog fieldset > p { margin: 6px 0 14px 34px; color: #8999a4; font-size: 11px; }
.matcher-options { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-left: 34px; }
.matcher-options--wide { grid-template-columns: repeat(5, minmax(0, 1fr)); }
.matcher-options button { position: relative; display: flex; min-height: 48px; align-items: center; justify-content: center; gap: 6px; border: 1px solid #e1e7eb; border-radius: 7px; background: #f8f9fa; color: #455b6b; font-size: 13px; cursor: pointer; transition: border-color .2s ease, background .2s ease, color .2s ease, transform .2s ease; }
.matcher-options button svg { width: 0; opacity: 0; transition: width .2s ease, opacity .2s ease; }
.matcher-options button:hover { border-color: #b8d9e8; background: #f2f9fc; color: var(--hy-blue); transform: translateY(-1px); }
.matcher-option-label { display:block; height:16px; line-height:16px; white-space:nowrap; }
.matcher-submit-label { display:block; flex:none; width:127px; height:16px; line-height:16px; white-space:nowrap; }
.matcher-options button.active { border-color: var(--hy-blue); background: #eaf6fb; color: #136f9e; font-weight: 750; }
.matcher-options button.active svg { width: 16px; opacity: 1; }
.matcher-dialog > footer { display: flex; align-items: center; justify-content: space-between; gap: 24px; border-top: 1px solid #e8eef1; padding: 20px 34px; background: #fafcfd; }
.matcher-dialog > footer p { margin: 0; color: #8b9aa4; font-size: 10px; }
.matcher-dialog > footer button { display: inline-flex; min-height: 50px; flex: none; align-items: center; gap: 9px; border: 0; border-radius: 7px; padding: 0 22px; background: #e56e1b; color: #fff; font-size: 13px; font-weight: 750; cursor: pointer; transition: background .2s ease, transform .2s ease, opacity .2s ease; }
.matcher-dialog > footer button:hover:not(:disabled) { background: #d76010; transform: translateY(-2px); }
.matcher-dialog > footer button:disabled { cursor: not-allowed; opacity: .42; }
.matcher-enter-active, .matcher-leave-active { transition: opacity .28s ease; }
.matcher-enter-active .matcher-dialog, .matcher-leave-active .matcher-dialog { transition: transform .42s cubic-bezier(.22, 1, .36, 1), opacity .28s ease; }
.matcher-enter-from, .matcher-leave-to { opacity: 0; }
.matcher-enter-from .matcher-dialog { opacity: 0; transform: translateY(26px) scale(.98); }
.matcher-leave-to .matcher-dialog { opacity: 0; transform: translateY(12px) scale(.99); }

@media (max-width: 1080px) {
  .case-filters { grid-template-columns: repeat(2, minmax(0, 1fr)) auto auto; }
  .case-hero h1 { font-size: 54px; }
}

@media (max-width: 760px) {
  .case-page { margin-top: -64px; }
  .case-hero { min-height: 540px; }
  .case-hero__shape { width: 58%; opacity: .72; }
  .case-hero__content { padding-top: 150px; padding-bottom: 62px; }
  .case-hero h1 { margin-top: 14px; font-size: 42px; }
  .case-hero p { font-size: 15px; }
  .case-match-button { min-height: 54px; margin-top: 26px; }
  .case-directory { padding-block: 68px; }
  .case-filters { grid-template-columns: 1fr 1fr; }
  .case-filter-submit, .case-filter-reset { width: 100%; }
  .case-grid { grid-template-columns: 1fr; margin-top: 34px; }
  .case-summary > div { grid-template-columns: repeat(2, 1fr); gap: 40px 0; }
  .case-summary div > div:nth-child(3) { border-left: 0; }
  .case-summary strong { font-size: 39px; }
  .matcher-backdrop { align-items: end; padding: 12px; }
  .matcher-dialog { max-height: calc(100vh - 24px); border-radius: 8px 8px 0 0; }
  .matcher-dialog > header { padding: 23px 21px 13px; }
  .matcher-dialog > header h2 { font-size: 27px; }
  .matcher-dialog__body { max-height: calc(100vh - 244px); padding: 4px 21px 20px; }
  .matcher-dialog legend { align-items: flex-start; font-size: 17px; }
  .matcher-dialog fieldset > p { margin-left: 34px; }
  .matcher-options, .matcher-options--wide { grid-template-columns: repeat(2, minmax(0, 1fr)); margin-left: 0; }
  .matcher-dialog > footer { align-items: stretch; flex-direction: column; gap: 11px; padding: 16px 21px 20px; }
  .matcher-dialog > footer button { justify-content: center; }
}

@media (max-width: 480px) {
  .case-hero h1 { font-size: 36px; }
  .case-filters { grid-template-columns: 1fr; }
  .case-filters label > span { margin-bottom: 5px; }
  .case-grid header { position: relative; align-items: flex-start; padding: 21px 20px 0; }
  .case-grid header > span { position: absolute; top: 21px; right: 20px; }
  .case-card__body { padding: 25px 20px; }
  .case-card__body h3 { font-size: 21px; }
  .case-card__body dl > div { display: block; }
  .case-match-note { align-items: flex-start; flex-wrap: wrap; }
  .case-match-note button { margin-left: 30px; }
}

@media (prefers-reduced-motion: reduce) {
  .case-match-button, .case-grid article, .matcher-dialog, .matcher-options button { transition-duration: .01ms !important; }
}

/* Figma state 190:5550: centered 896 x 754 matcher at the authored desktop viewport. */
.matcher-backdrop {
  padding: 40px;
  background: rgba(0, 0, 0, .5);
  backdrop-filter: blur(4px);
}
.matcher-dialog {
  width: 896px;
  height: 754px;
  max-height: calc(100vh - 80px);
  display: flex;
  flex-direction: column;
  border-radius: 24px;
  box-shadow: none;
}
.matcher-dialog > header {
  position: relative;
  height: 64px;
  flex: none;
  justify-content: flex-start;
  padding: 32px 32px 0;
}
.matcher-dialog > header h2 {
  margin: 0;
  color: #1e3a5f;
  font-size: 32px;
  line-height: 32px;
  font-weight: 600;
  font-family: "PingFang SC", sans-serif;
  letter-spacing: .3955078125px;
  width: 130px;
  text-align: center;
}
.matcher-dialog > header > button {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 36px;
  height: 36px;
  padding: 8px;
  backdrop-filter: blur(8px);
  border-radius: 9999px;
  background: transparent;
  color: #173653;
}
.matcher-dialog > header > button:hover {
  background: transparent;
  color: var(--hy-blue);
  transform: none;
}
.matcher-dialog__body {
  height: 558px;
  max-height: none;
  flex: none;
  overflow: visible;
  padding: 32px 32px 0;
}
.matcher-dialog fieldset {
  padding: 0;
}
.matcher-dialog fieldset + fieldset {
  margin-top: 32px;
  border-top: 0;
}
.matcher-dialog legend {
  gap: 8px;
  color: #1e3a5f;
  font: 600 24px/24px "PingFang SC", sans-serif;
  letter-spacing: -.3125px;
}
.matcher-dialog legend b { background: #dd6b20; font: 700 12px/16px "SF Pro", -apple-system, sans-serif; }
.matcher-dialog legend em { margin-left: 0; color: #d0021b; }
.matcher-dialog fieldset > p {
  margin: 12px 0 0 32px;
  color: #6b7280;
  font: 400 14px/22px "PingFang SC", sans-serif;
}
.matcher-options,
.matcher-options--wide {
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 24px;
  margin-top: 24px;
  margin-left: 32px;
}
.matcher-options--wide {
  grid-template-columns: repeat(5, minmax(0, 1fr));
  row-gap: 24px;
}
.matcher-options button {
  height: 48px;
  min-height: 48px;
  border: 2px solid #f3f4f6;
  border-radius: 14px;
  background: #f9fafb;
  color: #4b5563;
  font: 400 16px/16px "SF Pro", -apple-system, "PingFang SC", sans-serif;
  letter-spacing: -.150390625px;
}
.matcher-options button.active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #2563eb;
}
.matcher-options button:hover {
  transform: none;
}
.matcher-dialog > footer {
  height: 132px;
  flex: none;
  justify-content: center;
  border-top: 0;
  padding: 48px 32px 32px;
  background: #fff;
}
.matcher-dialog > footer button {
  width: auto;
  height: 48px;
  min-height: 48px;
  justify-content: center;
  border-radius: 14px;
  padding: 16px 24px;
  background: #dd6b20;
  font: 600 16px/16px "PingFang SC", sans-serif;
  letter-spacing: -.150390625px;
  width: 203px;
  height: 52px;
  min-height: 52px;
  white-space: nowrap;
}
.matcher-dialog > footer button:disabled {
  opacity: 1;
}
.matcher-dialog > footer button img,
.matcher-dialog > header > button img {
  width: 20px;
  height: 20px;
  flex: none;
}

@media (max-width: 650px) {
  .matcher-backdrop { padding: 12px; }
  .matcher-dialog {
    width: 100%;
    height: auto;
    max-height: calc(100vh - 24px);
    border-radius: 24px 24px 0 0;
  }
  .matcher-dialog > header { padding: 23px 21px 13px; }
  .matcher-dialog > header h2 { font-size: 27px; }
  .matcher-dialog__body {
    height: auto;
    max-height: calc(100vh - 205px);
    flex: 1;
    overflow-y: auto;
    padding: 4px 21px 20px;
  }
  .matcher-dialog legend { font-size: 17px; line-height: 24px; }
  .matcher-dialog fieldset > p { margin: 6px 0 14px 34px; font-size: 11px; line-height: 1.5; }
  .matcher-options,
  .matcher-options--wide {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-left: 0;
  }
  .matcher-dialog fieldset { padding-bottom: 21px; }
  .matcher-dialog fieldset legend,
  .matcher-dialog fieldset > p,
  .matcher-dialog fieldset .matcher-options { top: 0; }
  .matcher-options button { min-height: 48px; border-radius: 7px; font-size: 13px; }
  .matcher-dialog > footer { height: auto; align-items: stretch; flex-direction: column; gap: 11px; padding: 16px 21px 20px; }
  .matcher-dialog > footer button { width: 100%; min-height: 50px; border-radius: 7px; font-size: 13px; }
}

/* Figma node 190:5300 exact desktop geometry. */
.case-page {
  margin-top: -64px;
}
.case-page :deep(.hy-container) {
  width: min(1216px, calc(100% - 64px));
}
.case-hero {
  position: relative;
  height: 460px;
  min-height: 0;
  overflow: hidden;
  padding-top: 64px;
  background: #eef7fc;
}
.case-hero::before {
  position: absolute;
  inset: 64px 0 0;
  background: url('/images/figma/case-hero-background.png') center / cover no-repeat;
  content: '';
}
.case-hero__shape {
  display: none;
}
.case-hero__content {
  position: absolute;
  inset: 64px 0 0;
  width: 100% !important;
  height: 396px;
  padding: 0;
  overflow: visible;
  clip-path: none;
  pointer-events: none;
  white-space: normal;
}
.case-hero__content > :not(.case-match-button) {
  visibility: hidden;
}
.case-hero__content .case-match-button {
  position: absolute;
  top: 239px;
  left: max(112px, calc((100% - 1216px) / 2));
  width: 196px;
  height: 62px;
  min-height: 0;
  margin: 0;
  opacity: 0;
  pointer-events: auto;
}

.case-directory {
  height: 622px;
  padding: 96px 0;
  background: #fff;
}
.case-filters {
  grid-template-columns: repeat(4, minmax(0, 216px)) auto auto;
  gap: 16px;
  align-items: center;
}
.case-filters label > span {
  display: none;
}
.case-filters select,
.case-filter-submit,
.case-filter-reset {
  height: 42px;
}
.case-filters select {
  border-radius: 10px;
  padding: 0 38px 0 16px;
  color: #9aa9b7;
  font-size: 16px;
}
.case-filter-submit {
  min-width: 100px;
  border-radius: 15px;
  padding: 0 18px;
  font-size: 16px;
}
.case-filter-reset {
  min-width: 104px;
  border: 1px solid #dce4e9;
  border-radius: 15px;
  padding: 0 16px;
  color: #8795a3;
  font-size: 16px;
}
.case-grid {
  grid-template-columns: repeat(2, 389px);
  gap: 24px;
  margin-top: 46px;
}
.case-grid article {
  height: 332px;
  border: 0;
  border-radius: 24px;
  box-shadow: none;
}
.case-grid header {
  padding: 23px 24px 0;
}
.case-avatar {
  width: 58px;
  height: 58px;
}
.case-avatar img {
  transform: scale(1);
}
.case-grid header h2 {
  font-size: 18px;
}
.case-grid header p {
  font-size: 14px;
}
.case-grid header > span {
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 13px;
}
.case-card__body {
  padding: 38px 24px 24px;
}
.case-card__body h3 {
  margin-bottom: 21px;
  font-size: 24px;
}
.case-card__body dl {
  gap: 7px;
}
.case-card__body dl > div {
  font-size: 14px;
  line-height: 1.55;
}

.case-summary {
  height: 284px;
  padding: 96px 0;
  background: #1e3a5f url('/images/figma/case-summary-background.png') center / cover no-repeat;
}
.case-summary > .hy-container {
  width: 1px !important;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

@media (max-width: 900px) {
  .case-filters {
    grid-template-columns: repeat(2, minmax(0, 1fr)) auto auto;
  }
  .case-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 650px) {
  .case-page :deep(.hy-container) {
    width: calc(100% - 32px);
  }
  .case-hero {
    height: 620px;
    padding-top: 64px;
  }
  .case-hero::before {
    inset: 64px 0 0;
    background:
      linear-gradient(180deg, rgba(238, 247, 252, 0.05), #eef7fc 74%),
      url('/images/figma/case-hero-background.png') 72% center / cover no-repeat;
  }
  .case-hero__content {
    position: relative;
    inset: auto;
    display: flex;
    width: calc(100% - 32px) !important;
    height: 556px;
    flex-direction: column;
    justify-content: flex-end;
    overflow: visible;
    padding-bottom: 54px;
    pointer-events: auto;
  }
  .case-hero__content > :not(.case-match-button) {
    visibility: visible;
  }
  .case-hero__content .case-match-button {
    position: static;
    width: auto;
    height: auto;
    min-height: 54px;
    margin-top: 26px;
    opacity: 1;
  }
  .case-directory {
    height: auto;
    padding: 64px 0;
  }
  .case-filters,
  .case-grid {
    grid-template-columns: 1fr;
  }
  .case-grid article {
    height: 332px;
  }
  .case-summary {
    height: auto;
    padding: 64px 0;
    background: #1e3a5f;
  }
  .case-summary > .hy-container {
    width: calc(100% - 32px) !important;
    height: auto;
    overflow: visible;
    clip-path: none;
  }
}
/* Locked source frame 190:5300, copied after the complete node inventory. */
.case-page { font-family: "SF Pro", -apple-system, "PingFang SC", sans-serif; }
.case-hero { padding: 0; }
.case-hero::before { inset: 0; background: url('/images/figma/case-source/node-190-5303.webp') lightgray 0 -78.03px / 100% 123.964% no-repeat; }
.case-hero__content {
  position: relative;
  inset: auto;
  display: flex;
  width: min(1216px, calc(100% - 64px)) !important;
  height: 235px;
  margin: 129.5px auto 0;
  padding: 0;
  align-items: center;
  justify-content: space-between;
  pointer-events: auto;
}
.case-hero__content > :not(.case-match-button) { visibility: visible; }
.case-hero__copy { display: flex; width: 568px; flex-direction: column; align-items: flex-start; gap: 24px; }
.case-hero h1 { width: 515px; max-width: none; margin: 0; color: #143162; font: 600 64px/96px "PingFang SC", sans-serif; white-space: nowrap; letter-spacing: 0; }
.case-hero p { width: 627px; max-width: none; margin: 0; color: #5b606a; font: 400 20px/29px "PingFang SC", sans-serif; white-space: nowrap; }
.case-hero__content .case-match-button {
  position: static;
  top: auto;
  left: auto;
  display: inline-flex;
  width: 199px;
  height: 62px;
  min-height: 0;
  margin: 0;
  padding: 16px 24px;
  gap: 8px;
  opacity: 1;
  border-radius: 14px;
  background: #1e3a5f;
  box-shadow: 0 4px 6px -4px rgba(0,0,0,.1);
  font: 600 20px/30px "PingFang SC", sans-serif;
  white-space: nowrap;
}
.case-match-button > img { width: 24px; height: 24px; flex: none; }
.case-filters { display: grid; grid-template-columns: repeat(4, 220px) 104px 106px; gap: 16px; }
.case-filters > label { position: relative; height: 42px; }
.case-filters label > span:first-child { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.case-filters select { appearance: none; height: 42px; border: 1px solid #dbdee6; border-radius: 10px; padding: 1px 38px 1px 16px; color: #9ca3af; background: #fff; font: 400 16px/16px "PingFang SC", sans-serif; }
.case-filters label > .filter-arrow { position: absolute; right: 16px; top: 1.75px; display: flex; width: 20px; height: 38.5px; align-items: center; justify-content: center; pointer-events: none; }
.filter-arrow img { display: block; width: 10px; height: 6px; }
.case-filter-submit, .case-filter-reset { height: 42px; min-width: 0; gap: 8px; border-radius: 14px; padding: 16px 24px; font: 500 16px/16px "PingFang SC", sans-serif; }
.case-filter-submit { border: 0; background: #dd6b20; }
.case-filter-reset { border: 1px solid #dbdee6; color: #6b7280; background: transparent; box-shadow: 0 4px 6px -4px rgba(0,0,0,.1); }
.case-filter-submit > img, .case-filter-reset > img { width: 16px; height: 16px; flex: none; }
.case-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; margin: 0; padding-top: 48px; }
.case-grid article { position: relative; height: 340px; padding: 24px; border: 0; border-radius: 24px; background: #f5f6f7; }
.case-grid header { position: static; width: 220.398px; gap: 12px; height: 60px; padding: 0; align-items: center; }
.case-avatar { position: relative; width: 60px; height: 60px; border: 0; border-radius: 16px; box-shadow: none; }
.case-avatar img { position: absolute; object-fit: fill; transform: none; }
.case-identity { display: flex; width: 148.398px; flex-direction: column; gap: 8px; }
.case-grid header h2 { margin: 0; color: #1e3a5f; font: 590 18px/18px "SF Pro", -apple-system, sans-serif; }
.case-grid header p { margin: 0; color: #9ca3af; font: 400 14px/20px "PingFang SC", sans-serif; white-space: nowrap; }
.case-grid header > .case-recommendation { position: absolute; top: 16px; right: 15.667px; display: block; width: 64px; height: 28px; margin: 0; padding: 8px; border-radius: 8px; background: #03956d; color: #fff; font: 500 12px/12px "PingFang SC", sans-serif; }
.case-card__body { margin-top: 80px; padding: 0; }
.case-card__body h3 { height: 40px; margin: 0 0 8px; padding-bottom: 16px; color: #1e3a5f; font: 500 24px/24px "PingFang SC", sans-serif; }
.case-card__body dl { gap: 8px; }
.case-card__body dl > div { display: block; color: #4b5563; font: 400 14px/22px "PingFang SC", sans-serif; }
.case-card__body dt { display: inline; color: #1e3a5f; font-weight: 500; }
.case-card__body dd { display: inline; }
.case-summary { position: relative; background: #1e3a5f; }
.case-summary::before { position: absolute; inset: 0; content: ''; background: url('/images/figma/case-source/node-190-5402.webp') center/cover no-repeat; opacity: .5; }
.case-summary > .hy-container { position: relative; display: grid; width: min(1216px, calc(100% - 64px)) !important; height: auto; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 24px; overflow: visible; clip-path: none; }
.case-summary .summary-metric { min-height: 92px; min-width: 0; padding: 0; border: 0; text-align: center; }
.case-summary strong { display: block; height: 56px; color: #52e8ff; font: 700 56px/56px "SF Pro", -apple-system, sans-serif; letter-spacing: .352px; white-space: nowrap; }
.case-summary span { min-height: 36px; margin: 0; padding-top: 16px; color: #fff; font: 400 14px/20px "SF Pro", -apple-system, "PingFang SC", sans-serif; letter-spacing: -.15px; white-space: normal; text-wrap: balance; }
.summary-divider { position: absolute; top: 11px; width: 1px; height: 70px; background: rgba(255,255,255,.1); }
.summary-divider:nth-of-type(1) { left: calc(25% - 6px); }
.summary-divider:nth-of-type(2) { left: 50%; }
.summary-divider:nth-of-type(3) { right: calc(25% - 6px); }
/* Translated labels must be allowed to size the controls in the compiled
   lazy-loaded page chunk. The source frame remains fixed for Chinese; these
   higher-specificity rules only apply to the non-Chinese presentation. */
.case-page:not(:lang(zh)) .case-hero__content .case-match-button {
  width: fit-content;
  max-width: 100%;
  height: auto;
  min-height: 62px;
  white-space: normal;
}
.case-page:not(:lang(zh)) .case-hero__content .case-match-button .button-label {
  width: auto;
  max-width: 100%;
  height: auto;
  min-width: 0;
  white-space: normal;
  overflow-wrap: anywhere;
}
.case-page:not(:lang(zh)) .case-filters :is(.case-filter-submit, .case-filter-reset) {
  width: max-content;
  min-width: 104px;
  max-width: 100%;
  height: 42px;
  min-height: 42px;
  padding: 0 16px;
  white-space: nowrap;
}
.case-page:not(:lang(zh)) .case-filters :is(.case-filter-submit, .case-filter-reset) .button-label {
  width: auto;
  height: auto;
  min-width: 0;
  white-space: nowrap;
  overflow-wrap: normal;
}
.case-page:not(:lang(zh)) .case-filters {
  grid-template-columns: repeat(4, minmax(0, 1fr)) max-content max-content;
}
@media (max-width: 1000px) {
  .case-page:not(:lang(zh)) .case-filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 650px) {
  .case-page:not(:lang(zh)) .case-filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .case-page:not(:lang(zh)) .case-filters :is(.case-filter-submit, .case-filter-reset) {
    width: 100%;
    min-width: 0;
    height: auto;
    padding-block: 10px;
  }
  .case-page:not(:lang(zh)) .case-filters :is(.case-filter-submit, .case-filter-reset) .button-label {
    white-space: normal;
  }
}
@media (max-width: 1300px) {
  .case-filters { grid-template-columns: repeat(4,minmax(0,1fr)) 104px 106px; }
}
@media (max-width: 1000px) {
  .case-directory { height: auto; }
  .case-filters { grid-template-columns: repeat(2,minmax(0,1fr)) 104px 106px; }
  .case-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .summary-divider { display: none; }
  .case-summary { height: auto; }
  .case-summary > .hy-container { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 650px) {
  .case-hero { height: 620px; }
  .case-hero::before { background-color: #eef7fc; background-position: 72% top; background-size: auto 350px; }
  .case-hero__content { width: calc(100% - 32px) !important; height: auto; margin-top: 350px; }
  .case-hero__copy { width: 100%; gap: 20px; }
  .case-hero h1 { width: 100%; font-size: 38px; line-height: 49px; white-space: normal; text-wrap: balance; }
  .case-hero p { width: 100%; font-size: 14px; line-height: 22px; white-space: normal; }
  .case-hero__content .case-match-button { width: 199px; height: 62px; min-height: 0; margin: 0; font-size: 20px; }
  .case-directory { height: auto; padding: 64px 0; }
  .case-filters { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .case-filters select { font-size: 14px; }
  .case-grid { grid-template-columns: 1fr; gap: 24px; padding-top: 32px; }
  .case-grid article { height: auto; min-height: 340px; }
  .case-identity { max-width: calc(100% - 72px); }
  .case-grid header p { white-space: normal; }
  .case-summary { height: auto; padding: 64px 0; }
  .case-summary > .hy-container { width: calc(100% - 32px) !important; height: auto; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 32px 16px; }
  .case-summary strong { font-size: 40px; }
  .case-summary span { font-size: 12px; white-space: normal; }
}
@media (min-width: 651px) and (max-width: 920px) {
  .matcher-backdrop { padding: 12px; }
  .matcher-dialog { width: calc(100vw - 24px); height: auto; max-height: calc(100vh - 24px); }
  .matcher-dialog__body { height: auto; max-height: calc(100vh - 205px); overflow-y: auto; }
  .matcher-options, .matcher-options--wide { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .matcher-dialog > footer { height: auto; }
}
@media (hover:none), (prefers-reduced-motion:reduce) {
  .case-grid article:hover, .case-match-button:hover, .case-filter-submit:hover { transform: none; }
}
/* Patient case revision: the content height follows the authored long cards. */
@media (min-width: 651px) {
  .case-directory { height: auto; }
  .case-grid article { height: auto; min-height: 340px; }
  .case-grid header { width: auto; }
  .case-grid header p { white-space: normal; }
  .case-card__body h3 { height: auto; line-height: 1.35; }
}
.case-grid article { cursor:pointer; }
.case-card__body { margin-top: 48px; }
.case-card__body h3 { height: auto; padding-bottom: 0; font-size: 20px; line-height: 28px; }
.case-card__body dl > div { overflow-wrap: anywhere; }
.case-grid header { width: auto; height: auto; min-height: 60px; align-items: flex-start; }
@supports (grid-template-rows: subgrid) {
  @media (min-width: 651px) {
    .case-grid article {
      display: grid;
      grid-row: span 3;
      grid-template-rows: subgrid;
      row-gap: 0;
    }
    .case-card__body {
      display: grid;
      grid-row: span 2;
      grid-template-rows: subgrid;
      row-gap: 0;
    }
    .case-card__body dl { align-content: start; }
  }
}
.case-grid header p { white-space: normal; }
.case-identity { width:auto; flex:1; min-width:0; }
.case-card__body dd strong { color:#1e3a5f; font-weight:500; }
.case-hero { background-image: url('/images/patient-stories/figma-4342-1213.webp'); }
.case-grid article:focus-visible { outline:3px solid #286ce7; outline-offset:3px; }
.case-avatar img { position:absolute; max-width:none; object-fit:cover; }
.case-avatar--1 img { left:-148.142%; top:-68.018%; width:382.701%; height:269.025%; }
.case-avatar--2 img { left:-288.888%; top:-166.667%; width:583.333%; height:571.667%; }
.case-avatar--3 img { left:-182.778%; top:-30%; width:285%; height:190%; }
.case-avatar--4 img { left:-160%; top:-135%; width:388.333%; height:266.667%; }
.case-avatar--5 img { left:-68.888%; top:-46.667%; width:200%; height:353.333%; }
.case-avatar--6 img { left:-201.111%; top:-10%; width:491.667%; height:276.667%; }
@media (min-width:701px) {
  .case-page:not(:lang(zh)) .case-hero h1 { width:auto; max-width:568px; font-size:48px; line-height:1.15; }
}
@media (max-width:700px) {
  .case-page:not(:lang(zh)) .case-hero h1 { font-size:34px; line-height:1.2; }
  .case-grid header { height:auto; min-height:60px; padding:0; }
  .case-grid header h2 { line-height:1.25; overflow-wrap:anywhere; }
  .case-grid header p { overflow-wrap:anywhere; }
  .case-card__body { margin-top:24px; }
  .case-filters select { font-size:16px; }
}
.case-page:not(:lang(zh)) .case-filters :is(.case-filter-submit,.case-filter-reset) {
  align-self: stretch;
  min-height: 42px;
  height: auto;
}
</style>
