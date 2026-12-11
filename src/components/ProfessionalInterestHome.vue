<template>
  <v-container class="py-12">
    <section-title :title="t('interests.title')" />

    <v-row>
      <v-col
        v-for="interest in interests"
        :key="interest.key"
        cols="12"
        md="4"
      >
        <img
          :src="interest.image"
          :alt="t('interests.alt.' + interest.key)"
          class="interest-image mb-4"
          width="400"
          height="275"
          loading="lazy"
        >

        <h3
          class="font-weight-black mb-4 text-uppercase text-center"
          v-html="sanitizeHtml(t('interests.' + interest.key))"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import SectionTitle from '@/components/SectionTitle.vue'
import { sanitizeHtml } from '@/utils/sanitizeHtml'
// Illustrazioni originali, disegnate a mano in SVG: stessa palette del sito
// e nessun testo, cosi' non c'e' nulla da tradurre al cambio di lingua.
import businessIntelligence from '@/assets/interests/business-intelligence.svg'
import dataEngineering from '@/assets/interests/data-engineering.svg'
import teaching from '@/assets/interests/teaching.svg'

const { t } = useI18n()

const interests = [
  { key: 'businessIntelligence', image: businessIntelligence },
  { key: 'dataEngineering', image: dataEngineering },
  { key: 'teaching', image: teaching },
]
</script>

<style scoped>
/* il contenuto dei disegni sta nella fascia centrale (x 230-980, y 140-460):
   object-fit: cover ritaglia i margini vuoti come faceva v-img */
.interest-image {
  display: block;
  width: 100%;
  height: 275px;
  object-fit: cover;
}
</style>
