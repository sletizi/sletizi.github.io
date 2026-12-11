<template>
  <v-container fluid class="px-6 py-8">
    <section-title :title="t('myLife.title')" :subtitle="t('myLife.subtitle')" />

    <v-row>
      <v-col
        v-for="(picture, index) in pictures"
        :key="picture.id"
        cols="12"
        sm="6"
        md="3"
        class="d-flex justify-center"
      >
        <!-- Polaroid: cornice bianca piu' alta in basso, ombra morbida e una
             leggera rotazione alternata, tutto in CSS -->
        <figure class="polaroid" :class="`polaroid--tilt-${index % 4}`">
          <img
            :src="picture.url"
            :alt="t('myLife.alt', { caption: plainCaption(picture), place: picture.place })"
            class="polaroid__photo"
            width="600"
            height="600"
            loading="lazy"
          >
          <figcaption class="polaroid__caption">
            <span v-html="sanitizeHtml(t('myLife.pictures.' + picture.id))" />
            <span class="polaroid__place">{{ picture.place }} - {{ picture.date }}</span>
          </figcaption>
        </figure>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import SectionTitle from '@/components/SectionTitle.vue'
import picturesData from '@/data/picture.json'
import { sanitizeHtml } from '@/utils/sanitizeHtml'

const { t } = useI18n()

const files = import.meta.glob('../assets/postcard/*.webp', { eager: true, import: 'default' })

const pictures = picturesData.map((picture) => ({
  ...picture,
  url: files[`../assets/postcard/${picture.name}`],
}))

// Le didascalie sono quasi solo emoji: per l'alt tolgo le entita' HTML e
// tengo il testo, poi il luogo completa la descrizione.
function plainCaption(picture) {
  return t('myLife.pictures.' + picture.id).replace(/&#x?[0-9a-f]+;?/gi, '').trim()
}
</script>

<style scoped>
.polaroid {
  width: 100%;
  max-width: 320px;
  margin: 0;
  padding: 14px 14px 0;
  /* carta da polaroid un po' ingiallita: crema caldo, appena piu' scuro
     verso i bordi */
  background-color: #fbf5e1;
  background-image: radial-gradient(ellipse at center, rgba(255, 252, 240, 0.9) 0%, rgba(243, 232, 200, 0.55) 100%);
  border: 1px solid #e8dcb8;
  border-radius: 2px;
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.12),
    0 10px 24px rgba(0, 0, 0, 0.18);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.polaroid--tilt-0 {
  transform: rotate(-1.5deg);
}

.polaroid--tilt-1 {
  transform: rotate(1deg);
}

.polaroid--tilt-2 {
  transform: rotate(-0.5deg);
}

.polaroid--tilt-3 {
  transform: rotate(1.5deg);
}

.polaroid:hover {
  transform: rotate(0) translateY(-4px);
  box-shadow:
    0 2px 4px rgba(0, 0, 0, 0.12),
    0 16px 32px rgba(0, 0, 0, 0.22);
}

.polaroid__photo {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  background: #ebe3cc;
}

.polaroid__caption {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 14px 4px 18px;
  font-family: 'Indie Flower', cursive;
  font-size: 1.35rem;
  line-height: 1.3;
  text-align: center;
  color: #333;
}

.polaroid__place {
  font-size: 1.1rem;
  color: #555;
}
</style>
