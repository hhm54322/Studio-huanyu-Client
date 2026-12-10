<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { Play } from 'lucide-vue-next'
import { useSiteCopy } from '@/i18n/siteCopy'

const { tx } = useSiteCopy()
const player = ref<HTMLVideoElement>()
const controls = ref(false)

function play() {
  if (!player.value) return
  controls.value = true
  void player.value.play().catch(() => {})
  void nextTick(() => player.value?.focus({ preventScroll: true }))
}
</script>

<template>
  <div class="dental-intro-video">
    <video ref="player" :controls="controls" :tabindex="controls ? 0 : -1" playsinline preload="none" aria-label="Univadoc in 60 Seconds"
      width="1216" height="685" poster="/images/figma/dental-project-2026-12-01/video-poster.webp">
      <source src="/videos/univadoc-in-60-seconds.mp4" type="video/mp4" />
    </video>
    <button v-if="!controls" type="button" :aria-label="`${tx('播放')} · Univadoc in 60 Seconds`" @click="play">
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

video {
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
