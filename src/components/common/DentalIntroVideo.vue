<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { Play } from 'lucide-vue-next'
import { useSiteCopy } from '@/i18n/siteCopy'

import { infoText } from '@/i18n/patientInfo'
const { tx, locale } = useSiteCopy()
const poster = '/images/implant-muse/clinic-treatment.jpg'
const failed = ref(false)
function unavailable() {
  controls.value = false
  failed.value = true
}
const player = ref<HTMLVideoElement>()
const controls = ref(false)

function play() {
  if (!player.value) return
  controls.value = true
  void player.value.play().catch(unavailable)
  void nextTick(() => player.value?.focus({ preventScroll: true }))
}
</script>

<template>
  <div class="dental-intro-video">
    <RouterLink v-if="failed" to="/dental/implants">
      <img :src="poster" alt="" width="1216" height="685" />
      <span>{{ tx('种植牙') }} · {{ tx('更多详情') }}</span>
    </RouterLink>
    <video v-else ref="player" @error="unavailable"  :controls="controls" :tabindex="controls ? 0 : -1" playsinline preload="none" :aria-label="infoText(locale, 'video')"
      width="1216" height="685" :poster="poster">
      <source @error="unavailable" src="/videos/univadoc-in-60-seconds.mp4" type="video/mp4" />
    </video>
    <button v-if="!failed && !controls" type="button" :aria-label="`${tx('播放')} · ${infoText(locale,'video')}`" @click="play">
      <Play fill="currentColor" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.dental-intro-video {
  position: relative;
  width: 100%;
  aspect-ratio: 1216 / 685;
  overflow: hidden;
  border-radius: 24px;
  background: #111c25;
}

a span { position:absolute; bottom:24px; left:24px; padding:12px; border-radius:8px; background:#13202a; color:white; }
a, img, video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

button {
  position: absolute;
  bottom: clamp(12px, 3vw, 24px);
  left: clamp(12px, 3vw, 24px);
  display: grid;
  width: 48px;
  height: 48px;
  place-items: center;
  border-radius: 50%;
  border: 1px solid #ffffffa0;
  background: #13202ac9;
  color: #fff;
  cursor: pointer;
}

button:hover { background: #13202a; }
button:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
</style>
