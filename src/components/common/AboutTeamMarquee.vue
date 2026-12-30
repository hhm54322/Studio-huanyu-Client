<script setup lang="ts">
import { useSiteCopy } from '@/i18n/siteCopy'
import sourceTeam from '@/data/about-source/hero-team.json'
import { infoText } from '@/i18n/patientInfo'
const { tx, locale } = useSiteCopy()
const team = sourceTeam.map((card) => {
  const copy = card.children[1]!
  return {
    id: card.id,
    imageId: card.children[0]!.id,
    imageStyle: card.children[0]!.css.split(';')
      .filter((rule) => /^\s*background/.test(rule))
      .join(';'),
    badge: copy.children[0]!.children[0]!.text,
    name: copy.children[1]!.text,
    statement: copy.children[2]!.children[1]!.children[0]!.text,
  }
})
const columns = [team.slice(0, 2), team.slice(2)]
</script>

<template>
  <div class="about-team" :aria-label="tx('医学协调员')">
    <div v-for="(column, index) in columns" :key="index" class="about-team__lane">
      <div class="about-team__track" :class="{ 'about-team__track--reverse': index === 1 }">
        <div
          v-for="copy in 2"
          :key="copy"
          class="about-team__group"
          :aria-hidden="copy === 2 || undefined"
          :inert="copy === 2"
        >
          <article
            v-for="person in column"
            :key="person.id"
            class="about-team__card"
            :data-figma-node="copy === 1 ? person.id : undefined"
          >
            <div
              class="about-team__photo"
              :style="person.imageStyle"
              :data-figma-node="copy === 1 ? person.imageId : undefined"
            />
            <div class="about-team__copy">
              <span class="about-team__badge">{{ tx(person.badge) }}</span>
              <h3>{{ person.name === '真实姓名' ? infoText(locale,'coordinator') : tx(person.name) }}</h3>
              <p>{{ infoText(locale,'languageSupport') }}</p>
              <p>{{ tx(person.statement) }}</p>
            </div>
          </article>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.about-team {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  width: 540px;
  height: 600px;
  overflow: hidden;
  mask-image: linear-gradient(transparent, #000 20%, #000 80%, transparent);
}
.about-team__lane {
  min-width: 0;
  overflow: hidden;
}
.about-team__track {
  width: 100%;
  animation: about-team-up 38s linear infinite;
  will-change: transform;
}
.about-team__track--reverse {
  animation: about-team-down 44s linear infinite;
}
.about-team__group {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-bottom: 20px;
}
.about-team__card {
  flex: none;
  width: 100%;
  min-height: 409px;
  border-radius: 20px;
  background: #fff;
  overflow: hidden;
  box-shadow: 0 4px 8px -2px #1018281a;
  color: #13202a;
}
.about-team__photo {
  width: 100%;
  height: 210px;
}
.about-team__copy {
  padding: 24px;
}
.about-team__badge {
  display: table;
  max-width: 100%;
  padding: 4px 8px;
  background: #eff2ff;
  border-radius: 999px;
  color: #2563eb;
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
}
.about-team h3 {
  margin: 16px 0;
  font-size: 20px;
  line-height: 20px;
  font-weight: 600;
}
.about-team p {
  margin: 0 0 11px;
  color: #6b7280;
  font-size: 14px;
  line-height: 24px;
}
.about-team p:last-child {
  margin: 0;
}
.about-team__track:is(:hover, :focus-within) {
  animation-play-state: paused;
}
@keyframes about-team-up {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-50%);
  }
}
@keyframes about-team-down {
  from {
    transform: translateY(-50%);
  }
  to {
    transform: translateY(0);
  }
}
@media (max-width: 900px) {
  .about-team {
    width: 100%;
    height: 480px;
    gap: 12px;
  }
  .about-team__copy {
    padding: 14px;
  }
  .about-team__photo {
    height: auto;
    aspect-ratio: 262/210;
  }
  .about-team__card {
    min-height: 0;
    border-radius: 20px;
  }
  .about-team h3 {
    font-size: 18px;
    line-height: 1.2;
    margin: 14px 0;
  }
  .about-team p {
    font-size: 13px;
    line-height: 1.5;
  }
  .about-team__badge {
    font-size: 10px;
    line-height: 1.4;
  }
}
@media (prefers-reduced-motion: reduce), (max-width: 900px) {
  .about-team {
    height: auto;
    overflow: visible;
    mask-image: none;
  }
  .about-team__lane {
    overflow: visible;
  }
  .about-team__track {
    animation: none;
    will-change: auto;
  }
  .about-team__group[aria-hidden='true'] {
    display: none;
  }
}
</style>
