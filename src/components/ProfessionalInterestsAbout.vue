<template>
  <v-container class="py-8">
    <section-title :title="t('interests.title')" />

    <v-carousel
      cycle
      interval="20000"
      height="auto"
      hide-delimiter-background
      show-arrows="hover"
      :delimiter-icon="mdiCircle"
      class="quotes"
    >
      <v-carousel-item
        v-for="(quote, i) in quotes"
        :key="i"
      >
        <v-sheet
          :color="quote.color"
          :theme="quote.dark ? 'dark' : 'light'"
          class="quotes__slide d-flex flex-column align-center justify-center text-center px-6 pt-8 pb-16"
        >
          <p class="quotes__name font-weight-light mb-6">
            {{ t('interests.quotes.' + quote.nameKey) }}
          </p>
          <blockquote
            class="quotes__text font-weight-light"
            v-html="sanitizeHtml(t('interests.quotes.' + quote.textKey))"
          />
        </v-sheet>
      </v-carousel-item>
    </v-carousel>
  </v-container>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { mdiCircle } from '@mdi/js'
import SectionTitle from '@/components/SectionTitle.vue'
import { sanitizeHtml } from '@/utils/sanitizeHtml'

const { t } = useI18n()

const quotes = [
  { nameKey: 'biName', textKey: 'biQuote', color: '#4A4F4C', dark: true },
  { nameKey: 'teachingName', textKey: 'rodariQuote', color: '#D4D9D2', dark: false },
  { nameKey: 'teachingName', textKey: 'franceQuote', color: '#D4D9D2', dark: false },
]
</script>

<style scoped>
.quotes__slide {
  min-height: 420px;
  height: 100%;
}

.quotes__name {
  font-size: clamp(2rem, 4vw, 3.5rem);
  line-height: 1.2;
}

.quotes__text {
  max-width: 1000px;
  font-size: clamp(1.1rem, 2vw, 1.5rem);
  line-height: 1.6;
}
</style>
