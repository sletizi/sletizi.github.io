<template>
  <v-row no-gutters class="personal-info">
    <v-col cols="12" md="6" class="personal-info__name d-flex align-center justify-center pa-8">
      <h1 class="personal-info__text">
        Simone<br>Letizi
      </h1>
    </v-col>
    <v-col cols="12" md="6">
      <img
        src="../assets/me_b&w.webp"
        :alt="t('personalInfo.photoAlt')"
        class="personal-info__photo"
      >
    </v-col>
  </v-row>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<style scoped>
.personal-info__name {
  background-color: #dad6cc;
}

.personal-info__text {
  font-family: 'Merriweather', serif;
  font-weight: 700;
  text-align: center;
  font-size: clamp(2.5rem, 4.5vw, 5rem);
  line-height: 1.25;
}

.personal-info__photo {
  display: block;
  width: 100%;
  height: auto;
}
</style>
