<script setup lang="ts">
import { infoText } from "@/i18n/patientInfo"
import { useRoute } from 'vue-router'
import { useSiteCopy } from '@/i18n/siteCopy'
const { tx, localized, locale } = useSiteCopy()

import { publicContacts, siteCopyright } from '@/data/publicContacts'
import { useWhatsAppContact } from '@/composables/useWhatsAppContact'
const route = useRoute()
const { whatsappHref } = useWhatsAppContact('footer-shared')
withDefaults(defineProps<{ contactIcons?: string[]; embedded?: boolean }>(), {
  contactIcons: () => ['email', 'phone', 'whatsapp'].map(name => `/images/figma/footer-2026-11-30/${name}.svg`),
  embedded: false,
})
const linkColumns = [
  { id:5252, title:'服务', first:5256, links:[
    { label:'疾病中心', path:'/diseases-technologies' },
    { label:'费用对比', path:'/cost' },
    { label:'报告体验', path:'/report' },
    { label:'签证办理', path:'/guides/visa' },
    { label:'就医步骤', path:'/steps' },
  ] },
  { id:5266, title:'资源', first:5270, links:[
    { label:'患者案例', path:'/cases' },
    { label:'保险指南', path:'/insurance' },
    { label:'就医步骤', path:'/steps' },
    { label:'关于我们', path:'/about' },
  ] },
]
const socialIcons = [
  { name:'Instagram', slug:'instagram', id:'4930:5319', href:publicContacts.instagramHref },
  { name:'Facebook', slug:'facebook', id:'4930:5320', href:publicContacts.facebookHref },
  ...(publicContacts.youtubeHref ? [{ name:'YouTube', slug:'youtube', id:'4930:5321', href:publicContacts.youtubeHref }] : []),
]
const implantLabels = { zh:'种植牙', en:'Dental Implants', id:'Implan Gigi', ms:'Implan Gigi', pt:'Implantes Dentários' }
</script>
<template>
  <footer :id="embedded ? undefined : 'site-footer'" class="patient-footer" :class="{'is-localized':localized, 'is-embedded':embedded, 'home-footer':!embedded && !localized && route.name === 'patient-home'}" data-figma-node="4930:5242">
    <div class="footer-top hy-container" data-figma-node="4930:5244">
      <div class="footer-intro" data-figma-node="4930:5245"><RouterLink to="/" class="footer-logo" aria-label="Univadoc" data-figma-node="4930:5247" /><p data-figma-node="4930:5249">{{ tx("全球患者来华就医首选平台") }}</p><small data-figma-node="4930:5251">{{ tx("连接中国医疗资源，协助海外患者安排来华就医") }}</small></div>
      <div v-for="column in linkColumns" :key="column.id" class="footer-column" :data-figma-node="`4930:${column.id}`">
        <h3 :data-figma-node="`4930:${column.id + 2}`">{{ tx(column.title) }}</h3>
        <RouterLink v-for="(item,index) in column.links" :key="item.label" :to="item.path" :data-figma-node="`4930:${column.first + 2 * index}`">{{ tx(item.label) }}</RouterLink>
        <RouterLink v-if="column.id === 5266" to="/dental-implant" data-figma-node="5394:1604">{{ implantLabels[locale as keyof typeof implantLabels] || implantLabels.zh }}</RouterLink>
      </div>
      <div class="footer-column footer-contact" data-figma-node="4930:5278">
        <h3 data-figma-node="4930:5280"><RouterLink to="/contact">{{ infoText(locale,"contact") }}</RouterLink></h3>
        <div class="footer-contact-links" data-figma-node="4930:5281">
          <a :href="publicContacts.emailHref" data-figma-node="4930:5282"><img :src="contactIcons[0]" alt="" data-figma-node="4930:5283" />{{ publicContacts.email }}</a>
          <a :href="publicContacts.phoneHref" data-figma-node="4930:5288"><img :src="contactIcons[1]" alt="" data-figma-node="4930:5289" />{{ publicContacts.phoneDisplay }}</a>
          <a :href="whatsappHref" data-figma-node="4930:5300" data-contact-entry="footer-shared" target="_blank" rel="noopener noreferrer"><img :src="contactIcons[2]" alt="" data-figma-node="4930:5301" />WhatsApp</a>
        </div>
        <div class="footer-social" data-figma-node="4930:5318">
          <component v-for="item in socialIcons" :is="item.href ? 'a' : 'span'" :key="item.name"
            :href="item.href || undefined" :target="item.href ? '_blank' : undefined" :rel="item.href ? 'noopener noreferrer' : undefined"
            :aria-label="item.name" :title="item.name" :data-figma-node="item.id">
            <img :src="`/images/figma/footer-2026-11-30/${item.slug}.png`" alt="" width="32" height="32" />
          </component>
        </div>
      </div>
    </div>
    <div class="footer-bottom hy-container" data-figma-node="4930:5322"><div class="footer-bottom-row" data-figma-node="4930:5323"><span data-figma-node="4930:5325">{{ siteCopyright }}</span><div data-figma-node="4930:5326"><RouterLink to="/privacy" data-figma-node="4930:5327">{{ infoText(locale,"privacy") }}</RouterLink><span class="footer-separator" data-figma-node="4930:5330">|</span><RouterLink to="/terms" data-figma-node="4930:5331">{{ infoText(locale,"terms") }}</RouterLink></div></div></div>
  </footer>
</template>
<style scoped>
.patient-footer { -webkit-font-smoothing: antialiased; }
.patient-footer { box-sizing:border-box; min-height:385px; padding:64px 0; background:#021d2e; color:#9ca3af; font-family:'SF Pro',-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif; }
.patient-footer :deep(.hy-container) { width:min(1216px,calc(100% - 48px)); }
.footer-top { display:grid; min-height:176px; grid-template-columns:repeat(4,minmax(0,1fr)); gap:48px; }
.footer-logo { display:block; width:129px; height:48px; background:url('/images/brand/univadoc-2026-11-30-light.png') left center / contain no-repeat; }
.footer-intro p { margin:16px 0 12px; color:#d1d5db; font-size:14px; line-height:22.75px; letter-spacing:-.15px; }
.footer-intro small { display:block; font-size:12px; line-height:19.5px; }
.footer-column { display:flex; flex-direction:column; align-items:flex-start; gap:10px; }
.footer-column h3 { margin:0 0 6px; color:#d1d5db; font-size:14px; font-weight:600; line-height:20px; letter-spacing:.55px; text-transform:uppercase; }
.footer-column a,.footer-column>span { color:#9ca3af; font-size:14px; line-height:20px; letter-spacing:-.15px; transition:color .2s ease; }
.footer-column a:hover { color:#fff; }
.footer-contact { gap:0; }
.footer-contact h3 { margin-bottom:16px; }
.footer-contact-links { display:grid; gap:12px; }
.footer-contact-links a { display:flex; align-items:center; gap:8px; }
.footer-contact-links img { width:16px; height:16px; flex:none; }
.footer-social { display:flex; gap:12px; padding-top:12px; }
.footer-social img { display:block; width:32px; height:32px; }
.footer-social a:focus-visible { outline:2px solid #fff; outline-offset:3px; border-radius:5px; }
.footer-bottom { padding-top:40px; color:#6b7280; font-size:12px; line-height:16px; }
.footer-bottom-row { display:flex; align-items:center; justify-content:space-between; border-top:1px solid rgba(255,255,255,.1); padding-top:24px; }
.footer-bottom-row>div { display:flex; align-items:center; gap:16px; }
.footer-separator { color:#4b5563; }
.footer-bottom button { border:0; padding:0; background:transparent; color:inherit; font-size:inherit; cursor:pointer; }
.is-localized .footer-column { min-width:0; }
.is-localized .footer-column a,.is-localized .footer-intro { max-width:100%; overflow-wrap:anywhere; }
.is-localized .footer-bottom-row { flex-wrap:wrap; row-gap:16px; }
.is-localized .footer-bottom-row>div { flex-wrap:wrap; }
@media (max-width:860px) { .patient-footer:not(.is-embedded) .footer-top { grid-template-columns:1.2fr 1fr 1fr; gap:42px; }.patient-footer:not(.is-embedded) .footer-intro { grid-column:1/-1; } }
@media (max-width:560px) { .patient-footer:not(.is-embedded) { padding:52px 0 28px; }.patient-footer:not(.is-embedded) :deep(.hy-container) { width:calc(100% - 32px); }.patient-footer:not(.is-embedded) .footer-top { grid-template-columns:1fr 1fr; gap:36px 24px; }.patient-footer:not(.is-embedded) .footer-contact { grid-column:1/-1; }.patient-footer:not(.is-embedded) .footer-bottom { margin-top:36px; padding-top:0; }.patient-footer:not(.is-embedded) .footer-bottom-row { align-items:flex-start; flex-direction:column; gap:12px; padding-top:20px; } }
@media (max-width:700px) {
  .patient-footer.home-footer:not(.is-embedded) { padding:40px 0; font-family:'PingFang SC',sans-serif; }
  .home-footer.patient-footer:not(.is-embedded) .hy-container { width:min(343px,calc(100% - 32px)); }
  .patient-footer.home-footer:not(.is-embedded) .footer-top { display:grid; grid-template-columns:1fr; gap:20px; }
  .home-footer .footer-logo { width:93px; height:36px; }
  .home-footer .footer-intro p { font-size:13px; line-height:13px; margin:8px 0; color:white; }
  .home-footer .footer-intro small { line-height:12px; }
  .home-footer .footer-column { display:grid; grid-template-columns:repeat(5,auto); justify-content:space-between; gap:12px 0; }
  .home-footer .footer-column h3 { grid-column:1/-1; margin:0; font:500 13px/13px 'PingFang SC',sans-serif; }
  .home-footer .footer-column a { font-size:12px; line-height:12px; }
  .home-footer .footer-contact { grid-template-columns:auto auto; row-gap:16px; }
  .home-footer .footer-contact-links { gap:18px; }
  .home-footer .footer-contact-links img { width:14px; height:14px; }
  .home-footer .footer-social { border-left:1px solid #ffffff1a; padding:20px 0 20px clamp(8px,5vw,24px); align-self:center; }
  .patient-footer.home-footer:not(.is-embedded) .footer-bottom { margin-top:20px; padding:0; font-size:11px; line-height:11px; }
  .patient-footer.home-footer:not(.is-embedded) .footer-bottom-row { align-items:center; flex-direction:column; gap:12px; padding-top:24px; }
  .home-footer .footer-bottom-row>div { font-size:10px; line-height:10px; }
}
</style>
