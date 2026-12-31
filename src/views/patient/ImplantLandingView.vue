<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { patientLanguages, type Locale } from '@/i18n/languages'
import { useAppStore } from '@/stores/app'
import { useWhatsAppContact, useWhatsAppTopic } from '@/composables/useWhatsAppContact'
import en from '@/data/implant-landing/muse-en.json'
import zh from '@/data/implant-landing/muse-zh.json'

const app = useAppStore()
const { t } = useI18n()
import id from '@/data/implant-landing/muse-id.json'
import ms from '@/data/implant-landing/muse-ms.json'
const lang = computed(() => app.locale === 'pt' ? 'en' : app.locale)
const dictionary = { en, zh, id, ms }
const copy = computed(() => dictionary[lang.value])
const headline = computed(() => copy.value.h1.split('70%'))

async function switchLang(event: Event) {
  const select = event.target as HTMLSelectElement
  const requested = select.value as Locale
  select.value = lang.value
  await app.selectLocale(requested)
}

useWhatsAppTopic(computed(() => 'dental'))
const entries = ['booking','hero','final','phone','social','sticky'] as const
const contacts = new Map(entries.map(key => [key, useWhatsAppContact('implant-landing-' + key).whatsappHref]))
function link(key: typeof entries[number]) {
  return { href: contacts.get(key)!.value, 'data-contact-entry': 'implant-landing-' + key }
}
function askAning() {
  window.dispatchEvent(new CustomEvent('open-consultation'))
}
function backToTop() {
  window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
}
const floating = ref<HTMLAnchorElement>()
const expanded = ref(false)
let timer: number | undefined
function collapse() {
  clearTimeout(timer)
  expanded.value = false
}
function expandOnTouch(event: MouseEvent) {
  if (event.detail && matchMedia('(hover: none)').matches && !expanded.value) {
    event.preventDefault()
    expanded.value = true
    timer = window.setTimeout(collapse, 4500)
  }
}
function outside(event: Event) {
  if (!floating.value?.contains(event.target as Node)) collapse()
}
onMounted(() => document.addEventListener('click', outside))
onBeforeUnmount(() => {
  collapse()
  document.removeEventListener('click', outside)
})
</script>

<template>
<div class="implant-muse" :lang="lang">
<header><div class="wrap hbar">
  <a class="logo" href="#top" @click.prevent="backToTop" aria-label="Univadoc Dental">
    <img src="/images/implant-muse/logo-univadoc.png" alt="Univadoc Dental" />
  </a>
  <div class="hsp"></div>
  <a class="wa-top" :aria-label="copy.float" v-bind="link('booking')" target="_blank" rel="noopener noreferrer"><svg width="17" height="17" viewBox="0 0 24 24" fill="#1cab52" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2Z"></path></svg><span>WhatsApp</span></a>
  <select class="lang" :value="lang" :aria-label="patientLanguages.find(item=>item.code===lang)?.label" @focus="app.warmLanguages" @pointerenter="app.warmLanguages" @change="switchLang">
    <option v-for="item in patientLanguages" :key="item.code" :value="item.code">{{ item.short }}</option>
  </select>
</div></header>

<div id="top">
<div class="hero"><div class="wrap">
  <span class="badge"><i></i><span>{{ copy.badge }}</span></span>
  <h1>{{ headline[0] }}<span class="hl">70%</span>{{ headline[1] }}</h1>
  <p class="sub">{{ copy.sub }}</p>
  <div class="pricecard">
    <div class="price">US$3,680<small>{{ copy.perarch }}</small></div>
    <div class="save"><svg width="20" height="20" viewBox="0 0 48 48" fill="#0e9b8a" aria-hidden="true"><path d="M14 5c-6 0-10 4.6-10 11 0 4.4 1.8 7 3 11.4C8.4 32.6 9.6 43 13 43c3 0 2.7-8.6 5.4-13.2C19.8 27.3 21.6 26 24 26s4.2 1.3 5.6 3.8C32.3 34.4 32 43 35 43c3.4 0 4.6-10.4 6-15.6C42.2 23 44 20.4 44 16 44 9.6 40 5 34 5c-4 0-5.6 1.8-10 1.8S18 5 14 5Z"></path></svg><span>{{ copy.save }}</span></div>
  </div>
  <ul class="ticks">
    <li><svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#0e9b8a" stroke-width="2"></circle><path d="m8 12.5 2.6 2.6L16 9.5" stroke="#0e9b8a" stroke-width="2.2" stroke-linecap="round"></path></svg><span>{{ copy.tick1 }}</span></li>
    <li><svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#0e9b8a" stroke-width="2"></circle><path d="m8 12.5 2.6 2.6L16 9.5" stroke="#0e9b8a" stroke-width="2.2" stroke-linecap="round"></path></svg><span>{{ copy.tick2 }}</span></li>
    <li><svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#0e9b8a" stroke-width="2"></circle><path d="m8 12.5 2.6 2.6L16 9.5" stroke="#0e9b8a" stroke-width="2.2" stroke-linecap="round"></path></svg><span>{{ copy.tick3 }}</span></li>
  </ul>
  <a class="cta" v-bind="link('hero')" target="_blank" rel="noopener noreferrer"><svg width="24" height="24" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2Z"></path></svg><span>{{ copy.cta }}</span><span aria-hidden="true">›</span></a>
  <p class="cta-sub">{{ copy.ctasub }}</p>

  <div class="trust">
    <figure>
      <img id="clinicImg" fetchpriority="high" src="/images/implant-muse/clinic-treatment.jpg" :alt="copy.trust" />
      <figcaption><svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M12 3 5 5.5v5c0 4.6 3 8.4 7 10 4-1.6 7-5.4 7-10v-5L12 3Z" stroke="#0e9b8a" stroke-width="1.8"></path><path d="m9 11.5 2.2 2.2L15.5 9.5" stroke="#0e9b8a" stroke-width="2" stroke-linecap="round"></path></svg><span><b>{{ copy.trust }}</b><span>{{ copy.trust2 }}</span></span></figcaption>
    </figure>
    <div class="strip">
      <div><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0a2a4a" stroke-width="1.7"><path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M2 21h20M12 7v6M9 10h6"></path></svg><span>{{ copy.strip1 }}</span></div>
      <div><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0a2a4a" stroke-width="1.7"><path d="M4 5h16v11H9l-5 4V5Z"></path><path d="M8 9h8M8 12.5h5"></path></svg><span>{{ copy.strip2 }}</span></div>
      <div><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0a2a4a" stroke-width="1.7"><path d="M2.5 19h19M6 19 10.5 5.5a2 2 0 0 1 3.8 1L16 12l4.5 1.5-1 3L14 15l-1.6 4H9l1.4-4.4L6 13.4 4.8 16H3l1.6-3.2L6 19Z" stroke-linejoin="round"></path></svg><span>{{ copy.strip3 }}</span></div>
    </div>
  </div>
</div></div>

<section><div class="wrap">
  <h2>{{ copy.painH }}</h2>
  <div class="pains">
    <div class="pain"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0e9b8a" stroke-width="1.6" stroke-linecap="round"><path d="M7 3v7M4.5 3v4a2.5 2.5 0 0 0 5 0V3M7 10v11M17 3c-1.7 1.6-2.5 4-2.5 6.5 0 2 .8 3 2.5 3V21"></path></svg><span>{{ copy.pain1 }}</span><p>{{ copy.pain1d }}</p></div>
    <div class="pain"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0e9b8a" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="9" r="5.5"></circle><path d="M5 21c1.5-3 4-4.5 7-4.5s5.5 1.5 7 4.5M9.5 13.5c.8.7 4.2.7 5 0"></path></svg><span>{{ copy.pain2 }}</span><p>{{ copy.pain2d }}</p></div>
    <div class="pain"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0e9b8a" stroke-width="1.6" stroke-linecap="round"><path d="M4 5h13v10H9l-5 4V5Z"></path><path d="M20 8.5a4.5 4.5 0 0 1 0 6M7.5 10h.01M11 10h.01M14.5 10h.01" stroke-width="2.2"></path></svg><span>{{ copy.pain3 }}</span><p>{{ copy.pain3d }}</p></div>
    <div class="pain"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0e9b8a" stroke-width="1.6" stroke-linejoin="round"><path d="M4 4h16v5c0 1.7-1 2.5-2.2 3.4C16.6 13.3 16 14.5 16 17c0 2-1 3.5-2.4 3.5S11.4 18.6 11 16c-.2-1.2-1-1.8-2-1.8S7.2 14.8 7 16c-.4 2.6-1 4.5-2.6 4.5S2 19 2 17c0-2.5-.6-3.7-1.8-4.6C-.9 11.5-2 10.7-2 9V4" transform="translate(2 0) scale(.92)"></path></svg><span>{{ copy.pain4 }}</span><p>{{ copy.pain4d }}</p></div>
  </div>
</div></section>

<section class="docsec"><div class="wrap">
  <h2>{{ copy.docH }}</h2>
  <div class="doccard">
    <div class="ph"><img id="docImg" loading="lazy" decoding="async" src="/static-assets/c10eb0453c60a1ea99fa44ac.webp" :alt="copy.docName" /></div>
    <div class="docinfo">
      <h3>{{ copy.docName }}</h3>
      <span class="exp">✓ <span>{{ copy.docExp }}</span></span>
      <p>{{ copy.docLead }}</p>
      <ul class="doclist">
        <li>✓ <span>{{ copy.doc1 }}</span></li>
        <li>✓ <span>{{ copy.doc2 }}</span></li>
        <li>✓ <span>{{ copy.doc3 }}</span></li>
      </ul>
      <div class="badges">
        <div><b>✦</b><span>{{ copy.bdg1 }}</span></div>
        <div><b>🎓</b><span>{{ copy.bdg2 }}</span></div>
        <div><b>{{ copy.bdg3n }}</b><span>{{ copy.bdg3 }}</span></div>
      </div>
    </div>
  </div>
  <div class="vidbox"><video id="docVideo" src="/videos/implant-landing/doctor.mp4" :aria-label="copy.docVidCap" poster="/static-assets/ba58e963334360210c544722.webp" controls playsinline preload="metadata"></video></div>
  <p class="vidcap">{{ copy.docVidCap }}</p>
</div></section>

<section><div class="wrap">
  <h2>{{ copy.caseH }}</h2>
  <p class="lead">{{ copy.caseLead }}</p>
  <div class="cases">
    <article class="case">
      <h3>🦷 <span>{{ copy.case1T }}</span></h3>
      <img id="case1Img" :src="lang === 'zh' ? '/images/implant-muse/case1-zh.webp' : '/static-assets/bd9fed2d8ffc592e4300f63b.webp'" :alt="copy.case1T" loading="lazy" />
      <p class="desc">{{ copy.case1D }}</p>
      <div class="result">✓ <span>{{ copy.case1R }}</span></div>
    </article>
    <article class="case">
      <h3>🦷 <span>{{ copy.case2T }}</span></h3>
      <img id="case2Img" :src="lang === 'zh' ? '/static-assets/dfedeeb597a96c30432b1c2d.webp' : '/static-assets/fd066914197be7b2ee214d58.webp'" :alt="copy.case2T" loading="lazy" />
      <p class="desc">{{ copy.case2D }}</p>
      <div class="result">✓ <span>{{ copy.case2R }}</span></div>
    </article>
  </div>
  <div class="vidbox"><video id="caseVideo" src="/videos/implant-landing/cases.mp4" :aria-label="copy.caseVidCap" poster="/static-assets/183c211b7a18e10ba64d6b55.webp" controls playsinline preload="metadata"></video></div>
  <p class="vidcap">{{ copy.caseVidCap }}</p>
</div></section>

<section class="why"><div class="wrap">
  <h2>{{ copy.whyH }}</h2>
  <div class="ptable">
    <div class="prow head"><span>{{ copy.colCountry }}</span><span class="amt">{{ copy.colPrice }}</span></div>
    <div class="prow"><img id="sgFlag" src="/static-assets/ba906d6300ce026cd79f8f0f.webp" :alt="copy.sg" /><span>{{ copy.sg }}</span><span class="amt">US$17,000–25,000</span></div>
    <div class="prow"><img id="myFlag" src="/static-assets/b7165ce05caf6526f1a165d7.webp" :alt="copy.my" /><span>{{ copy.my }}</span><span class="amt">US$8,000–13,000</span></div>
    <div class="prow cn"><span>{{ copy.cn }}</span><span class="most">{{ copy.most }}</span><span class="amt">US$3,680</span></div>
  </div>
  <p class="foot-note">{{ copy.priceNote }}</p>
  <div class="warranty">
    <svg width="52" height="52" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10.5" stroke="rgba(255,255,255,.55)" stroke-width="1.4"></circle><path d="M12 5.5 7.5 7.2v3.9c0 3.5 2 6.3 4.5 7.6 2.5-1.3 4.5-4.1 4.5-7.6V7.2L12 5.5Z" stroke="#fff" stroke-width="1.6"></path><path d="m9.6 11.6 1.8 1.8 3.2-3.4" stroke="#fff" stroke-width="1.9" stroke-linecap="round"></path></svg>
    <div><h3>{{ copy.warH }}</h3><p>{{ copy.warD }}</p></div>
  </div>
</div></section>

<section><div class="wrap">
  <h2>{{ copy.stepsH }}</h2>
  <div class="steps">
    <div class="step"><span class="n">1</span><div><b>{{ copy.s1T }}</b><p>{{ copy.s1D }}</p></div></div>
    <div class="step"><span class="n">2</span><div><b>{{ copy.s2T }}</b><p>{{ copy.s2D }}</p></div></div>
    <div class="step"><span class="n">3</span><div><b>{{ copy.s3T }}</b><p>{{ copy.s3D }}</p></div></div>
    <div class="step"><span class="n">4</span><div><b>{{ copy.s4T }}</b><p>{{ copy.s4D }}</p></div></div>
  </div>
</div></section>

<div class="final"><div class="wrap">
  <h2>{{ copy.finalH }}</h2>
  <p class="lead">{{ copy.finalD }}</p>
  <a class="cta" v-bind="link('final')" target="_blank" rel="noopener noreferrer"><svg width="24" height="24" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2Z"></path></svg><span>{{ copy.cta }}</span><span aria-hidden="true">›</span></a>
  <p class="cta-sub">{{ copy.ctasub }}</p>
  <a class="phone" v-bind="link('phone')" target="_blank" rel="noopener noreferrer">WhatsApp</a>
</div></div>
</div>

<div class="implant-contact"><div class="wrap">
  <p><a v-bind="link('social')" target="_blank" rel="noopener noreferrer">Univadoc · WhatsApp</a> · <button class="ask" type="button" @click="askAning">{{ t('conversion.navigation.ask') }}</button></p>
  <p>{{ copy.foot2 }}</p>
  <p class="disc">{{ copy.disc }}</p>
</div></div>

<a class="float" id="floatBtn" ref="floating" :class="{ expanded }" @click="expandOnTouch" v-bind="link('sticky')" target="_blank" rel="noopener noreferrer" :aria-label="copy.float">
  <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2Z"></path></svg>
  <span>{{ copy.float }}</span>
</a>
</div>
</template>

<style scoped>

*{box-sizing:border-box;margin:0;padding:0}
.implant-muse{--navy:#0a2a4a;--teal:#0e9b8a;--teal-d:#07806f;--green:#22b85c;--green-d:#189a4a;--mint:#e7f5f2;--mint2:#d9efec;--ink:#16324a;--mut:#5b7285;--line:#d7e6e2;--gold:#f5c99b}

.implant-muse{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",Roboto,Helvetica,Arial,sans-serif;color:var(--ink);background:#f4faf9;line-height:1.5;-webkit-font-smoothing:antialiased;padding-bottom:max(env(safe-area-inset-bottom,0px),var(--bottom-padding,0px))}
img,video{max-width:100%;display:block}
a{text-decoration:none;color:inherit}
.wrap{max-width:1080px;margin:0 auto;padding:0 18px}
/* header */
header{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.96);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.hbar{display:flex;align-items:center;gap:10px;padding-top:12px;padding-bottom:12px}
.logo{display:flex;align-items:center;flex:none}
.logo img{height:46px;width:auto;display:block}
@media(max-width:520px){.logo img{height:31px}}
.hsp{flex:1}
.lang{display:flex;border:1.5px solid var(--teal);border-radius:999px;overflow:hidden;flex:none}
.lang button{border:0;background:#fff;color:var(--teal-d);font-weight:800;font-size:15px;padding:13px 17px;min-height:54px;cursor:pointer}
@media(max-width:520px){.lang button{padding:11px 12px;font-size:13px}}
.lang button.on{background:var(--teal);color:#fff}
.wa-top{display:inline-flex;align-items:center;gap:9px;border:2.5px solid var(--green);color:#0d7a3c;font-weight:800;font-size:19px;padding:13px 27px;border-radius:999px;min-height:56px;flex:none}
.wa-top svg{width:27px;height:27px;flex:none}
@media(max-width:520px){.price{font-size:32px}.save{font-size:13px;padding:9px 11px}.wa-top span{display:none}.wa-top{padding:12px 15px;min-height:54px}.wa-top svg{width:29px;height:29px}}
/* hero */
.hero{background:linear-gradient(160deg,#fff 30%,#e2f3f0 75%,#cfeae6);overflow:hidden;position:relative}
.hero .wrap{padding-top:30px;padding-bottom:34px;position:relative}
.badge{display:inline-flex;align-items:center;gap:7px;border:1.5px solid var(--teal);color:var(--teal-d);border-radius:999px;padding:5px 13px;font-size:12px;font-weight:800;letter-spacing:.12em;background:#fff}
.badge i{width:7px;height:7px;border-radius:50%;background:var(--teal)}
h1{font-size:clamp(38px,9vw,64px);line-height:1.06;color:var(--navy);letter-spacing:-.025em;margin:16px 0 10px;font-weight:850}
h1 .hl{color:var(--teal);white-space:nowrap}
.sub{font-size:clamp(16px,4.4vw,20px);color:var(--ink)}
.pricecard{flex-wrap:nowrap;margin-top:20px;background:#fff;border:2px solid #9fd8cf;border-radius:18px;padding:16px 18px;display:flex;align-items:center;gap:14px;max-width:560px;box-shadow:0 10px 30px rgba(10,90,80,.08)}
.price{font-size:clamp(34px,9vw,46px);font-weight:850;color:var(--navy);letter-spacing:-.02em;line-height:1}
.price small{display:block;font-size:13px;color:var(--teal-d);font-weight:600;letter-spacing:0;margin-top:5px}
.save{background:var(--mint);border-radius:12px;padding:10px 14px;font-weight:700;color:var(--navy);font-size:14.5px;display:flex;gap:8px;align-items:center}
.ticks{list-style:none;margin:18px 0 22px;display:grid;gap:9px;font-size:15.5px}
.ticks li{display:flex;gap:10px;align-items:flex-start}
.ticks svg{flex:none;margin-top:2px}
.cta{display:flex;align-items:center;justify-content:center;gap:12px;background:linear-gradient(180deg,#2bc765,#1cab52);color:#fff;font-weight:850;font-size:19px;padding:21px 24px;border-radius:16px;box-shadow:0 14px 30px rgba(24,154,74,.35);max-width:600px;min-height:68px;text-align:center;line-height:1.25}
.cta svg{width:30px;height:30px;flex:none}
.cta:active{transform:scale(.99)}
.cta-sub{text-align:center;max-width:600px;color:var(--mut);font-size:13.5px;margin-top:11px}
.trust{margin-top:28px;border-radius:20px;overflow:hidden;background:#fff;box-shadow:0 14px 36px rgba(10,60,80,.12)}
.trust figure{position:relative}
.trust figure img{width:100%;height:clamp(220px,52vw,420px);object-fit:cover;object-position:center 32%}
.trust figcaption{position:absolute;left:14px;bottom:14px;background:rgba(255,255,255,.96);border-radius:13px;padding:10px 14px;display:flex;gap:10px;align-items:center;box-shadow:0 8px 22px rgba(0,0,0,.14)}
.trust figcaption b{color:var(--navy);display:block;font-size:15px}
.trust figcaption span{color:var(--mut);font-size:12.5px}
.strip{display:grid;grid-template-columns:repeat(3,1fr)}
.strip div{padding:14px 6px;text-align:center;font-weight:700;font-size:13.5px;color:var(--navy);display:flex;flex-direction:column;align-items:center;gap:5px}
.strip div+div{border-left:1px solid var(--line)}
/* sections */
section{padding:42px 0 8px}
h2{font-size:clamp(26px,6.4vw,38px);color:var(--navy);text-align:center;letter-spacing:-.02em;line-height:1.18;font-weight:850}
h2::after{content:"";display:block;width:56px;height:4px;border-radius:4px;background:var(--teal);margin:12px auto 0}
.lead{text-align:center;color:var(--mut);max-width:640px;margin:14px auto 0}
.pains{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:24px}
.pain{background:var(--mint);border-radius:16px;padding:22px 12px;text-align:center;font-weight:750;color:var(--navy);font-size:16px}
.pain svg{display:inline;vertical-align:baseline;margin:0 auto 10px}
.pain p{font-weight:500;color:var(--mut);font-size:13.5px;margin-top:6px}
@media(min-width:820px){.pains{grid-template-columns:repeat(4,1fr)}}
/* doctor */
.docsec{background:linear-gradient(180deg,#eaf6f3,#f4faf9);margin-top:42px;padding-bottom:36px}
.doccard{margin-top:24px;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 14px 36px rgba(10,60,80,.1);display:grid}
.doccard .ph{height:400px;overflow:hidden;background:#f4ecdc}
.doccard .ph img{width:100%;height:100%;object-fit:cover;object-position:50% 0;transform:translateX(-21%) scale(1.75);transform-origin:74% 40%}
.docinfo{padding:24px 22px}
.docinfo h3{font-size:30px;color:var(--navy);letter-spacing:-.02em}
.exp{display:inline-flex;gap:7px;align-items:center;background:var(--teal);color:#fff;font-weight:800;border-radius:999px;padding:6px 14px;font-size:14px;margin:12px 0}
.docinfo>p{font-size:16px}
.doclist{list-style:none;margin:14px 0;display:grid;gap:8px;color:var(--ink);font-size:15px}
.doclist li{display:flex;gap:9px}
.badges{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--line);margin-top:16px;padding-top:16px;text-align:center}
.badges div{font-size:12.5px;font-weight:700;color:var(--navy);display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 4px}
.badges b{font-size:16px}
@media(min-width:820px){.doccard{grid-template-columns:1fr 1.15fr}.doccard .ph{height:auto;min-height:440px}}
.vidbox{margin:22px auto 0;max-width:380px;border-radius:20px;overflow:hidden;background:#000;box-shadow:0 14px 36px rgba(10,60,80,.18);position:relative}
.vidbox video{width:100%;aspect-ratio:9/16;object-fit:cover;background:#000}
.vidcap{text-align:center;color:var(--mut);font-size:13.5px;margin-top:10px}
/* cases */
.case{margin-top:22px;background:#fff;border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 10px 28px rgba(10,60,80,.07)}
.case h3{color:var(--navy);font-size:18px;display:flex;align-items:center;gap:9px}
.case img{width:100%;border-radius:13px;margin-top:14px}
.case .desc{color:var(--mut);font-size:14.5px;margin-top:13px}
.result{margin-top:13px;background:var(--mint);border-radius:11px;padding:11px 14px;font-weight:700;color:var(--teal-d);display:flex;gap:9px;align-items:center;font-size:15px}
@media(min-width:820px){.cases{display:grid;grid-template-columns:1fr 1fr;gap:18px}.case{margin-top:22px;display:flex;flex-direction:column}.case .desc{flex:1}.case .result{align-self:stretch}}
/* price table */
.why{background:linear-gradient(180deg,#eaf6f3,#f4faf9);margin-top:42px;padding-bottom:36px}
.ptable{margin:24px auto 0;max-width:760px;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 12px 32px rgba(10,60,80,.1)}
.prow{display:flex;align-items:center;gap:12px;padding:17px 18px;font-size:16px}
.prow+.prow{border-top:1px solid var(--line)}
.prow img{width:34px;height:24px;object-fit:cover;border-radius:4px;flex:none;box-shadow:0 0 0 1px rgba(0,0,0,.08)}
.prow .amt{margin-left:auto;font-weight:700;color:var(--ink);white-space:nowrap}
.prow.head{font-size:13px;font-weight:800;letter-spacing:.06em;color:var(--mut);padding:13px 18px;text-transform:uppercase}
.prow.cn{background:linear-gradient(90deg,#0a8f7d,#12b39b);color:#fff;font-weight:800;font-size:18px}
.prow.cn .amt{color:#fff;font-size:clamp(22px,6vw,30px);font-weight:850}
.most{background:#fff;color:var(--teal-d);font-size:10.5px;font-weight:900;letter-spacing:.1em;border-radius:999px;padding:3px 9px;vertical-align:middle;margin-left:8px;white-space:nowrap}
.foot-note{text-align:center;color:var(--mut);font-size:13px;margin-top:14px}
.warranty{margin:26px auto 0;max-width:760px;background:linear-gradient(100deg,#067a6b,#0cb39a);color:#fff;border-radius:18px;padding:22px;display:flex;gap:16px;align-items:center}
.warranty h3{font-size:clamp(20px,5.4vw,27px)}
.warranty p{opacity:.93;font-size:14.5px;margin-top:4px}
.warranty svg{flex:none}
/* steps */
.steps{margin:26px auto 0;max-width:760px;display:grid;gap:12px}
.step{background:#fff;border:1px solid var(--line);border-radius:16px;padding:17px 18px;display:flex;gap:15px;align-items:flex-start}
.step .n{flex:none;width:34px;height:34px;border-radius:50%;background:var(--teal);color:#fff;font-weight:850;display:grid;place-items:center;font-size:16px}
.step b{color:var(--navy);font-size:16.5px;display:block}
.step p{color:var(--mut);font-size:14.5px;margin-top:3px}
.step svg{margin-left:auto;flex:none}
/* final */
.final{margin-top:46px;background:linear-gradient(165deg,#e2f3f0,#cfeae6);padding:46px 0 50px;text-align:center}
.final .cta{margin:24px auto 0}
.final .cta-sub{margin-left:auto;margin-right:auto}
.phone{display:inline-flex;gap:8px;align-items:center;background:#fff;border-radius:999px;padding:15px 26px;font-weight:850;font-size:17.5px;color:var(--navy);margin-top:18px;min-height:54px}
.implant-contact{background:var(--navy);color:#cfe0ee;padding:30px 0 36px;font-size:13.5px}
.implant-contact p{margin-top:6px}
.implant-contact .disc{opacity:.72;font-size:12px;margin-top:14px;max-width:760px}
/* floating side tab: collapsed icon at right edge, expands on hover/tap/focus */
.float{position:fixed;right:0;top:56%;transform:translateY(-50%);z-index:60;display:flex;align-items:center;background:linear-gradient(180deg,#2bc765,#1cab52);color:#fff;font-weight:850;font-size:16.5px;padding:15px 14px 15px 16px;border-radius:18px 0 0 18px;box-shadow:-8px 12px 30px rgba(20,140,70,.38);min-height:62px}
.float svg{width:32px;height:32px;flex:none}
.float span{max-width:0;opacity:0;overflow:hidden;white-space:nowrap;margin-left:0;transition:max-width .35s ease,opacity .25s ease,margin-left .35s ease}
.float:hover span,.float:focus-visible span,.float.expanded span{max-width:190px;opacity:1;margin-left:11px}
.float:focus-visible{outline:3px solid var(--navy);outline-offset:2px}
@media(prefers-reduced-motion:reduce){.float span{transition:none}}
/* mobile pass */
@media(max-width:520px){
.wrap{padding:0 16px}
.hbar{gap:8px;padding-top:10px;padding-bottom:10px}
.logo img{height:29px}
.wa-top{padding:11px 13px;min-height:52px}
.lang button{padding:11px 11px;font-size:13px;min-height:50px}
.hero .wrap{padding-top:24px;padding-bottom:28px}
.badge{font-size:11.5px;letter-spacing:.08em;padding:5px 11px}
.sub{font-size:16.5px}
.pricecard{padding:14px 16px;gap:12px;margin-top:18px}
.price{font-size:33px}
.save{font-size:13px;padding:9px 11px}
.save svg{flex:none}
.ticks{font-size:15px;margin:16px 0 20px}
.cta{width:100%;font-size:18px;padding:19px 18px;min-height:64px}
.trust{margin-top:24px}
.trust figcaption{left:10px;bottom:10px;padding:9px 12px}
.trust figcaption b{font-size:14.5px}
.strip div{font-size:12.5px;padding:12px 4px}
section{padding:36px 0 6px}
.pains{gap:10px;margin-top:20px}
.pain{padding:18px 10px;font-size:15.5px}
.pain p{font-size:13px}
.docsec{margin-top:36px;padding-bottom:30px}
.doccard .ph{height:380px}
.docinfo{padding:20px 18px}
.docinfo h3{font-size:27px}
.vidbox{max-width:340px}
.case{padding:15px}
.why{margin-top:36px;padding-bottom:30px}
.prow{padding:15px 14px;font-size:15px;gap:10px}
.prow img{width:30px;height:21px}
.prow.cn{font-size:16.5px;flex-wrap:wrap;row-gap:4px}
.prow.cn .amt{font-size:25px}
.most{font-size:9.5px;margin-left:0;padding:3px 7px}
.warranty{padding:19px 17px;gap:13px}
.warranty svg{width:44px;height:44px}
.step{padding:15px}
.final{margin-top:38px;padding:40px 0 44px}
.phone{font-size:16px;padding:14px 20px;max-width:100%;text-align:center}
.implant-contact{padding:26px 0 30px}
.float{padding:13px 11px 13px 14px;min-height:58px;border-radius:16px 0 0 16px;font-size:16px}
.float svg{width:30px;height:30px}
}
.implant-muse { font-size:16px; text-align:left; }
h1, h2, .save span { white-space:pre-line; }
h3 { font-weight:700 }
.lang button { font-family:Arial,sans-serif; line-height:normal }
.lang button:focus-visible { outline:2px solid var(--navy);outline-offset:-3px }
.ask { color:white;text-decoration:underline;cursor:pointer }
.logo { min-width:0; flex-shrink:1 }
.logo img { max-width:100%;object-fit:contain }
.price { white-space:nowrap }
.ticks svg { flex:none }
@media(max-width:370px) {
  .hbar { gap:5px }
  .lang button { padding-inline:8px }
  .price { font-size:28px }
  .pricecard { gap:7px;padding-inline:10px }
  .save { padding:8px;gap:5px;font-size:12px }
  .prow { font-size:13px; padding-inline:10px;gap:6px }
}
.hbar > .lang { align-self: stretch; }
.hbar > .wa-top { align-self: stretch; align-items: center; }
select.lang {display:block; padding:0 10px; height:44px;align-self:center;flex:none;background:white;color:var(--teal-d);font-weight:700}
.prow>span{min-width:0;overflow-wrap:normal}
@media(max-width:500px){.prow.cn{flex-wrap:wrap}.prow.cn .most{order:3}.implant-muse .price{flex-wrap:wrap}}
</style>
