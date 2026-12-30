<script setup lang="ts">
import { useSiteCopy } from '@/i18n/siteCopy'
import { infoText } from '@/i18n/patientInfo'
const agreed = defineModel<boolean>({required:true})
const {locale}=useSiteCopy()
</script>

<template>
  <div class="patient-consent">
    <label><input v-model="agreed" type="checkbox" required />{{ infoText(locale,'consent') }}</label>
    <RouterLink :to="{path:'/privacy',query:{lang:locale}}" target="_blank" rel="noopener">{{ infoText(locale,'privacy') }}</RouterLink>
    · <RouterLink :to="{path:'/terms',query:{lang:locale}}" target="_blank" rel="noopener">{{ infoText(locale,'terms') }}</RouterLink>
  </div>
</template>

<style scoped>
.patient-consent{color:#344962;background:white;border-radius:12px;line-height:1.5;font-size:14px;margin:14px 0;padding:10px;text-align:start;overflow-wrap:anywhere}
.patient-consent label{display:flex;align-items:flex-start;gap:9px;font-weight:400;margin:0 0 5px;cursor:pointer}
.patient-consent label input[type=checkbox]{flex:none;appearance:auto;width:18px;height:18px;margin:1px 0 0;padding:0;accent-color:#2463eb}
.patient-consent a{color:#1650ab;text-decoration:underline;text-underline-offset:2px}
</style>
