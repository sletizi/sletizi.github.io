<template>
  <div class="about-background">
    <div class="overlay">
      <v-container class="text-center">
        <section-title :title="t('about.title')" />

        <p
          v-for="item in items"
          :key="item.key"
          class="about-line text-h6 font-weight-light mx-6 mb-8"
        >
          <v-icon :icon="item.icon" class="mr-2" />
          {{ t('about.' + item.key) }}
        </p>

        <v-avatar class="elevation-12 mb-12" size="150">
          <v-img src="../assets/ME_2024.webp" :alt="t('about.photoAlt')" cover />
        </v-avatar>

        <div>
          <v-btn
            color="grey-darken-2"
            to="/about/"
            variant="outlined"
            size="large"
            class="pulse font-weight-bold"
          >
            {{ t('about.cta') }}
          </v-btn>
        </div>
      </v-container>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { mdiChartLine, mdiHiking, mdiLightbulbOnOutline, mdiSchool } from '@mdi/js'
import SectionTitle from '@/components/SectionTitle.vue'

const { t } = useI18n()

const items = [
  { key: 'nature', icon: mdiHiking },
  { key: 'creativity', icon: mdiLightbulbOnOutline },
  { key: 'data', icon: mdiChartLine },
  { key: 'teaching', icon: mdiSchool },
]
</script>

<style scoped>
.about-line {
  line-height: 1.6 !important;
}

.pulse {
  animation: pulse 2s infinite;
}

.pulse:hover {
  animation: none;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(192, 192, 192, 0.4);
  }

  70% {
    box-shadow: 0 0 0 10px rgba(192, 192, 192, 0.4);
  }

  100% {
    box-shadow: 0 0 0 0 rgba(192, 192, 192, 0.4);
  }
}

.about-background {
  background-image: url('@/assets/landscape.webp');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
}

.overlay {
  background-color: rgba(255, 255, 255, 0.65);
  padding-top: 64px;
  padding-bottom: 64px;
  width: 100%;
}
</style>
