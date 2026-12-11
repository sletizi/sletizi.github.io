<template>
  <a
    v-if="url"
    :href="url"
    target="_blank"
    rel="noopener noreferrer"
    class="org-link"
  >{{ name }}<v-icon :icon="mdiOpenInNew" size="x-small" class="org-link__icon" /></a>
  <span v-else>{{ name }}</span>
</template>

<script setup>
import { mdiOpenInNew } from '@mdi/js'

// Nome dell'ente nella timeline, con il link al sito se c'e'
defineProps({
  name: { type: String, required: true },
  url: { type: String, default: '' },
})
</script>

<style scoped>
.org-link {
  color: inherit;
  text-decoration: none;
  border-bottom: 1px dashed rgba(0, 0, 0, 0.35);
  transition: border-color 0.2s ease;
}

.org-link:hover,
.org-link:focus-visible {
  border-bottom-color: currentColor;
}

.org-link:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
  border-radius: 2px;
}

.org-link__icon {
  margin-left: 4px;
  opacity: 0.6;
  vertical-align: baseline;
}
</style>
