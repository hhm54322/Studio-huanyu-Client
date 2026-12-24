<script setup lang="ts">
import { computed } from 'vue'
import { Paperclip } from 'lucide-vue-next'
import { useSiteCopy } from '@/i18n/siteCopy'
import { portalFile, type ServiceDocument } from '@/services/reportSubmissions'
const props = defineProps<{ parent: string; documents?: ServiceDocument[] }>()
const emit = defineEmits<{ add: [] }>()
const { tx } = useSiteCopy()
const attachments = computed(() => props.documents?.filter(file => file.parent === props.parent))
</script>
<template>
  <div class="attachments">
    <div v-for="file in attachments" :key="file.id" class="row">
      <a :href="portalFile(file.file)" download>{{ file.name }}</a>
      <span>{{ tx(file.status) }} {{ file.note }}</span>
    </div>
    <button class="quiet" @click="emit('add')"><Paperclip :size="15" />{{ tx('补充资料') }}</button>
  </div>
</template>
