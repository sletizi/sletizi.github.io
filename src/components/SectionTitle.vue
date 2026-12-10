<template>
  <div :class="['section-title', { 'text-center': centered }]">
    <component :is="tag" class="section-title__text text-h3 font-weight-bold mb-3 text-uppercase">
      <slot>{{ title }}</slot>
    </component>
    <p v-if="subtitle" class="text-h6 mb-3">
      {{ subtitle }}
    </p>
    <div :class="['section-title__divider', { 'mx-auto': centered }]" aria-hidden="true">
      <v-divider class="mb-1" />
      <v-divider />
    </div>
  </div>
</template>

<script setup>
// Il titolo di sezione con il doppio trattino sotto, uguale in tutto il sito.
defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  tag: { type: String, default: 'h2' },
  centered: { type: Boolean, default: true },
})
</script>

<style scoped>
.section-title__divider {
  width: 56px;
  margin-bottom: 48px;
}

/* su schermi piccoli il titolo da desktop (text-h3) va a capo male */
@media (max-width: 600px) {
  .section-title__text {
    font-size: 2rem !important;
    line-height: 2.5rem !important;
  }
}
</style>
