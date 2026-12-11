<template>
  <v-container class="py-8">
    <section-title :title="t('certifications.title')" />

    <v-row justify="center">
      <v-col
        v-for="badge in BADGES"
        :key="badge.id"
        cols="12"
        sm="6"
        md="4"
        class="d-flex justify-center"
      >
        <!-- immagini servite dal sito: Credly viene contattato solo al clic -->
        <v-card
          :href="`https://www.credly.com/badges/${badge.id}`"
          target="_blank"
          rel="noopener noreferrer"
          class="badge-card d-flex flex-column align-center text-center pa-4"
        >
          <img :src="badge.image" alt="" width="160" height="160" loading="lazy">

          <h3 class="text-subtitle-1 font-weight-bold mt-3">
            {{ badge.name }}
          </h3>
          <p class="text-body-2 text-medium-emphasis">
            {{ badge.issuer }}
          </p>
          <p class="text-body-2 text-medium-emphasis">
            {{ t('certifications.issued', { date: formatDate(badge.issued) }) }}
          </p>

          <span class="d-flex align-center text-body-2 text-primary mt-auto pt-3">
            {{ t('certifications.verify') }}
            <v-icon :icon="mdiOpenInNew" size="x-small" class="ml-1" />
          </span>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { mdiOpenInNew } from '@mdi/js'
import SectionTitle from '@/components/SectionTitle.vue'
import awsImage from '@/assets/certifications/aws_practitioner.webp'
import powerBiImage from '@/assets/certifications/power_bi_data_analyst.webp'
import tableauImage from '@/assets/certifications/tableau_desktop.webp'

const { t, locale } = useI18n()

// `id` e' quello del badge su Credly, `issued` la data di conseguimento
const BADGES = [
  {
    id: 'e847d59c-73bf-4746-9834-fbdc4ef0ce1b',
    name: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    issued: '2021-10-26',
    image: awsImage,
  },
  {
    id: '73f74c74-d139-4639-952d-69894bd4c1f4',
    name: 'Microsoft Certified: Power BI Data Analyst Associate',
    issuer: 'Microsoft',
    issued: '2022-12-06',
    image: powerBiImage,
  },
  {
    id: '75f323b6-e405-4169-95cb-2b650d130415',
    name: 'Tableau Desktop Specialist',
    issuer: 'Tableau',
    issued: '2023-12-21',
    image: tableauImage,
  },
]

// UTC: la data e' un giorno di calendario, non deve cambiare col fuso orario
function formatDate(date) {
  return new Intl.DateTimeFormat(locale.value, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))
}
</script>

<style scoped>
.badge-card {
  width: 100%;
  max-width: 280px;
  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.22) !important;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}

.badge-card:hover {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3) !important;
  transform: translateY(-3px);
}
</style>
