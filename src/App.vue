<template>
  <v-app>
    <a class="skip-link" href="#main-content">{{ t('a11y.skipToContent') }}</a>
    <app-bar />
    <v-main id="main-content" tabindex="-1">
      <router-view />
    </v-main>
    <app-footer />
  </v-app>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useHead } from '@unhead/vue'
import { useI18n } from 'vue-i18n'
import AppBar from '@/components/AppBar.vue'
import AppFooter from '@/components/Footer.vue'
import { bcp47, storedLocale } from '@/i18n'
import { fullTitle } from '@/composables/usePageHead'

const { t, locale } = useI18n()

// Ogni view dichiara il proprio titolo (usePageHead); la home non ne
// dichiara nessuno e ricade sul solo nome.
useHead(computed(() => ({
  titleTemplate: (chunk) => fullTitle(chunk),
  htmlAttrs: {
    lang: bcp47(locale.value),
  },
  meta: [
    { property: 'og:locale', content: bcp47(locale.value).replace('-', '_') },
  ],
})))

// Le pagine statiche escono sempre in italiano: la lingua scelta in una
// visita precedente si applica qui, appena l'app parte nel browser.
onMounted(() => {
  const saved = storedLocale()
  if (saved && saved !== locale.value) {
    locale.value = saved
  }
})
</script>
