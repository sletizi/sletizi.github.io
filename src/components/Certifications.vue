<template>
  <v-container fluid class="py-8">
    <section-title :title="t('certifications.title')" />

    <v-row justify="center" align="center">
      <v-col
        v-for="badgeId in BADGES"
        :key="badgeId"
        cols="12"
        sm="6"
        md="4"
        class="d-flex justify-center"
      >
        <!-- lo script di Credly sostituisce questi div con l'iframe del badge -->
        <div
          data-iframe-width="250"
          data-iframe-height="270"
          :data-share-badge-id="badgeId"
          data-share-badge-host="https://www.credly.com"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import SectionTitle from '@/components/SectionTitle.vue'

const { t } = useI18n()

const BADGES = [
  'e847d59c-73bf-4746-9834-fbdc4ef0ce1b',
  '73f74c74-d139-4639-952d-69894bd4c1f4',
  '75f323b6-e405-4169-95cb-2b650d130415',
]

const CREDLY_SCRIPT = 'https://cdn.credly.com/assets/utilities/embed.js'

onMounted(() => {
  // Lo script trasforma i div solo quando viene eseguito: se la pagina
  // viene riaperta senza ricaricare il sito, va rieseguito.
  document.querySelector(`script[src="${CREDLY_SCRIPT}"]`)?.remove()

  const script = document.createElement('script')
  script.src = CREDLY_SCRIPT
  script.async = true
  document.body.appendChild(script)
})
</script>
