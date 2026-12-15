<template>
  <v-container class="text-center py-12">
    <section-title :title="t('projectsSection.title')" />

    <v-row justify="center">
      <v-col
        v-for="project in showcase"
        :key="project.id"
        cols="12"
        md="6"
      >
        <v-card
          class="d-flex flex-column mx-auto text-center project-card"
          height="100%"
          max-width="520"
          color="grey-lighten-5"
          elevation="12"
        >
          <div class="pt-10 pb-4">
            <v-avatar class="elevation-12" size="160" color="white">
              <v-img :src="project.logoUrl" :alt="t('projectsSection.logoAlt', { name: project.name })" />
            </v-avatar>
          </div>

          <v-card-title class="font-weight-black text-uppercase">
            <h3 class="text-h6 font-weight-black">
              {{ project.name }}
            </h3>
          </v-card-title>

          <v-card-subtitle class="card-subtitle">
            {{ t('projectsSection.techLabel', { tech: t('projects.' + project.id + '.techDescription') }) }}
          </v-card-subtitle>

          <v-card-text class="text-subtitle-1 flex-grow-1 text-left">
            <div v-html="sanitizeHtml(t('projects.' + project.id + '.shortDescription'))" />
          </v-card-text>

          <div
            v-if="project.collaborators.length"
            class="text-caption text-grey-darken-2 px-4 pb-3"
          >
            <v-icon :icon="mdiAccountGroup" size="x-small" class="mr-1" />
            {{ t('projectsSection.collaborators', { names: project.collaborators.join(', ') }) }}
          </div>

          <v-card-actions class="justify-center flex-wrap pb-8">
            <v-btn
              :to="`/projects/${project.id}/`"
              variant="flat"
              color="primary"
              :append-icon="mdiArrowRight"
            >
              {{ t('projectsSection.details') }}
            </v-btn>
            <v-btn
              v-if="project.github"
              :href="project.github"
              target="_blank"
              rel="noopener noreferrer"
              variant="outlined"
              color="grey-darken-2"
              :prepend-icon="isGitlab(project.github) ? mdiGitlab : mdiGithub"
            >
              {{ isGitlab(project.github) ? t('projectsSection.viewOnGitLab') : t('projectsSection.viewOnGitHub') }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-btn
      color="grey-darken-2"
      to="/projects/"
      variant="outlined"
      size="large"
      class="mt-8 font-weight-bold"
    >
      {{ t('projectsSection.cta') }}
    </v-btn>
  </v-container>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { mdiAccountGroup, mdiArrowRight, mdiGithub, mdiGitlab } from '@mdi/js'
import SectionTitle from '@/components/SectionTitle.vue'
import { findProject, isGitlab } from '@/data/projects'
import { sanitizeHtml } from '@/utils/sanitizeHtml'

const { t } = useI18n()

// I progetti in vetrina sulla home: struttura da projects.json, testi
// dalle traduzioni, cosi' restano allineati alla pagina Progetti.
const SHOWCASE = ['spotistats', 'sales-report', 'scanbage']

const showcase = SHOWCASE.map(findProject).filter(Boolean)
</script>

<style scoped>
.project-card {
  border-radius: 24px 0 !important;
}

/* v-card-subtitle di Vuetify 3 tronca su una riga */
.card-subtitle {
  white-space: normal;
}
</style>
