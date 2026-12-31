<script setup lang="ts">
import {computed} from 'vue'
import {useRoute} from 'vue-router'
import {useSiteCopy} from '@/i18n/siteCopy'
import {infoText} from '@/i18n/patientInfo'
import {publicContacts} from '@/data/publicContacts'
import {useWhatsAppContact} from '@/composables/useWhatsAppContact'

const { locale } = useSiteCopy()
const { whatsappHref } = useWhatsAppContact('contact-page')
const route = useRoute()
const info = computed(() => {
  const text = (key: Parameters<typeof infoText>[1]) => infoText(locale.value,key)
  switch (route.path.replace(/\/$/,'')) {
    case '/contact': return [text('contact'), text('contactBody'), text('assistance'), text('support')]
    case '/privacy': return [text('reason'), text('data'), text('sharing'), text('caution')]
    case '/terms': return [text('role'), text('service'), text('cost'), text('fees')]
    default: return [text('notFound'), text('missing'), text('contact'), text('support')]
  }
})
</script>

<template>
  <article class="patient-info">
    <h1>{{ info[0] }}</h1>
    <p>{{ info[1] }}</p>
    <h2>{{ info[2] }}</h2>
    <p>{{ info[3] }}</p>
    <div>
      <a :href="publicContacts.phoneHref">{{ publicContacts.phoneDisplay }}</a>
      <a :href="publicContacts.emailHref">{{ publicContacts.email }}</a>
      <a :href="whatsappHref" data-contact-entry="contact-page" target="_blank" rel="noopener noreferrer">WhatsApp</a>
    </div>
    <RouterLink to="/">{{ infoText(locale,'home') }}</RouterLink>
  </article>
</template>

<style scoped>
.patient-info{max-width:760px;margin:clamp(48px,8vw,96px) auto;padding:0 24px;color:#1e3a5f}
.patient-info h1{font-size:clamp(28px,4vw,36px);font-weight:700}
.patient-info h2{font-size:22px;font-weight:600;margin-top:32px}
.patient-info p{margin:12px 0;color:#475569;line-height:1.75}
.patient-info div{display:flex;flex-wrap:wrap;gap:12px;margin:32px 0}
.patient-info a{color:#1854c4;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere}
.patient-info div a{display:inline-flex;align-items:center;justify-content:center;background:#edf3ff;border-radius:12px;padding:12px 16px;font-weight:600;text-decoration:none}
.patient-info div a:last-child{background:#138046;color:#fff}
</style>
