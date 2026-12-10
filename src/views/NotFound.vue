<template>
  <v-container class="not-found d-flex flex-column align-center justify-center text-center py-16">
    <p class="text-h1 font-weight-bold text-grey-lighten-1 mb-4" aria-hidden="true">
      404
    </p>
    <h1 class="text-h4 mb-4">
      {{ t('notFound.title') }}
    </h1>
    <p class="text-body-1 text-grey-darken-2 mb-8">
      {{ t('notFound.text') }}
    </p>
    <v-btn to="/" color="primary" variant="flat" size="large">
      {{ t('notFound.cta') }}
    </v-btn>
  </v-container>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { usePageHead } from '@/composables/usePageHead'

const { t } = useI18n()

usePageHead(() => ({
  title: t('notFound.title'),
  description: t('notFound.text'),
  path: '/404',
  noindex: true,
}))
</script>

<style scoped>
.not-found {
  min-height: 60vh;
}
</style>
