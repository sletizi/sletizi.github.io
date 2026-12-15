<template>
  <div>
    <!-- TAB: ogni progetto ha la sua pagina, quindi sono link veri -->
    <v-tabs
      :model-value="project.id"
      bg-color="secondary"
      color="white"
      hide-slider
      class="project-tabs"
      grow
      show-arrows
      center-active
      :next-icon="mdiChevronRight"
      :prev-icon="mdiChevronLeft"
      :aria-label="t('projectsPage.tabsLabel')"
    >
      <v-tab
        v-for="item in projects"
        :key="item.id"
        :value="item.id"
        :to="`/projects/${item.id}/`"
        replace
      >
        <!-- decorativo: il nome del progetto e' gia' scritto accanto -->
        <img :src="item.logoUrl" alt="" class="project-tabs__logo" width="26" height="26">
        {{ item.name }}
      </v-tab>
    </v-tabs>

    <v-container class="py-8">
      <!-- INTESTAZIONE ---------------------------------------------------- -->
      <v-row align="center" justify="center">
        <v-col cols="12" md="6" class="text-center">
          <h1 class="text-h3 font-weight-bold mb-2">
            {{ project.name }}
          </h1>
          <!-- come nella versione originale: icona da 40px, grigia -->
          <v-btn
            v-if="project.github"
            :href="project.github"
            target="_blank"
            rel="noopener noreferrer"
            icon
            variant="text"
            size="56"
            class="repo-button ma-3"
            :aria-label="t('projectsPage.repository', { name: project.name })"
            :title="t('projectsPage.repository', { name: project.name })"
          >
            <v-icon :icon="isGitlab(project.github) ? mdiGitlab : mdiGithub" size="40" />
          </v-btn>
        </v-col>

        <v-col cols="12" md="6" class="d-flex justify-center">
          <img
            :src="project.logoUrl"
            :alt="t('projectsSection.logoAlt', { name: project.name })"
            class="project-logo"
            width="150"
            height="150"
          >
        </v-col>
      </v-row>

      <!-- DESCRIZIONE ------------------------------------------------------ -->
      <div
        v-if="description"
        class="project-description text-body-1 my-6"
        v-html="sanitizeHtml(description)"
      />

      <!-- COLLABORATORI ---------------------------------------------------- -->
      <p v-if="project.collaborators.length" class="text-grey-darken-2 mb-4">
        <v-icon :icon="mdiAccountGroup" size="small" class="mr-1" />
        {{ t('projectsPage.collaborators', { names: project.collaborators.join(', ') }) }}
      </p>

      <!-- TECNOLOGIE --------------------------------------------------------- -->
      <ul class="tech-list d-flex flex-wrap justify-center my-6" :aria-label="t('projectsPage.techs')">
        <li v-for="tech in project.techs" :key="tech">
          <v-chip color="primary" variant="flat" class="ma-1">
            {{ techLabel(tech) }}
          </v-chip>
        </li>
      </ul>

      <!-- VIDEO DI NAVIGAZIONE ------------------------------------------- -->
      <template v-if="project.videoUrl">
        <h2 class="text-h4 text-center my-6">
          {{ t('projectsPage.video') }}
        </h2>
        <video
          :src="project.videoUrl"
          class="project-video"
          controls
          playsinline
          preload="metadata"
          :aria-label="t('projectsPage.videoLabel', { name: project.name })"
        />
      </template>

      <!-- SCREENSHOT --------------------------------------------------------- -->
      <v-carousel
        v-if="project.screenshotUrls.length && !isPowerBIGuide"
        height="70vh"
        hide-delimiters
        cycle
        show-arrows="hover"
        class="my-6"
        :aria-label="t('projectsPage.screenshots', { name: project.name })"
      >
        <v-carousel-item
          v-for="(url, index) in project.screenshotUrls"
          :key="url"
          :src="url"
          :alt="t('projectsPage.screenshotAlt', { name: project.name, n: index + 1, total: project.screenshotUrls.length })"
        />
      </v-carousel>

      <!-- REPORT PDF ------------------------------------------------------- -->
      <template v-if="project.pdfUrl && !isPowerBIGuide">
        <h2 class="text-h4 text-center my-6">
          {{ t('projectsPage.report') }}
        </h2>
        <!-- solo nel browser: pdf.js non gira durante la generazione statica -->
        <pdf-viewer
          v-if="mounted"
          :src="project.pdfUrl"
          :title="project.name"
        />
        <p v-else class="text-center">
          <a :href="project.pdfUrl">{{ t('pdf.openNewTab') }}</a>
        </p>
      </template>

      <!-- GUIDA POWER BI (sito esterno) ---------------------------------- -->
      <iframe
        v-if="isPowerBIGuide"
        src="https://sletizi.github.io/PowerBiGuide/"
        class="guide-frame my-6"
        :title="t('projectsPage.guideTitle')"
        loading="lazy"
      />
    </v-container>
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  mdiAccountGroup,
  mdiChevronLeft,
  mdiChevronRight,
  mdiGithub,
  mdiGitlab,
} from '@mdi/js'
import { findProject, isGitlab, projects } from '@/data/projects'
import { usePageHead } from '@/composables/usePageHead'
import { sanitizeHtml } from '@/utils/sanitizeHtml'

// pdf.js pesa piu' di 1 MB: viene scaricato solo quando si apre un
// progetto che ha davvero un report da mostrare.
const PdfViewer = defineAsyncComponent(() => import('@/components/PdfViewer.vue'))

const { t, te } = useI18n()
const route = useRoute()

const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})

// /projects o un id sconosciuto: si mostra il primo progetto
const project = computed(() => findProject(route.params.id) || projects[0])

const isPowerBIGuide = computed(() => project.value.id === 'powerbi-guide')

const description = computed(() => {
  const key = `projects.${project.value.id}.description`
  return te(key) ? t(key) : ''
})

// le tecnologie sono nomi propri (PowerBI, Scala...), ma alcune sono
// competenze da tradurre: in quel caso il testo sta in projects.<id>.techLabels
function techLabel(tech) {
  const key = `projects.${project.value.id}.techLabels.${tech}`
  return te(key) ? t(key) : tech
}

usePageHead(() => {
  const short = t(`projects.${project.value.id}.shortDescription`)
  return {
    title: `${project.value.name} · ${t('meta.projects.title')}`,
    description: short || t('meta.projects.description'),
    // /projects e /projects/<primo> mostrano la stessa cosa: la pagina
    // canonica e' sempre quella del progetto
    path: `/projects/${project.value.id}`,
  }
})
</script>

<style scoped>
/* il grigio delle icone di Vuetify 2: nero al 54% */
.repo-button {
  color: rgba(0, 0, 0, 0.54);
}

/* ogni progetto si distingue per logo e divisori; quello aperto e' una
   linguetta piu' scura della barra (stessa tonalita' di secondary) */
.project-tabs {
  padding-top: 6px;
  height: auto;
}

.project-tabs :deep(.v-tab) {
  border-radius: 8px 8px 0 0;
  height: 52px;
}

.project-tabs :deep(.v-tab + .v-tab) {
  box-shadow: -1px 0 0 rgba(255, 255, 255, 0.25);
}

.project-tabs :deep(.v-tab--selected) {
  background-color: #3b3932;
  color: #fff !important;
  box-shadow: none !important;
}

.project-tabs__logo {
  width: 26px;
  height: 26px;
  margin-right: 10px;
  padding: 2px;
  border-radius: 6px;
  background: #fff;
  object-fit: contain;
}

.project-logo {
  display: block;
  width: 150px;
  height: 150px;
  padding: 10px;
  border-radius: 16px;
  background: #fff;
  object-fit: contain;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.project-description {
  max-width: 900px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.7;
}

.project-description :deep(ul) {
  padding-left: 24px;
  margin: 8px 0 12px;
}

.project-description :deep(p) {
  margin-bottom: 12px;
}

.tech-list {
  list-style: none;
  padding: 0;
}

.project-video {
  display: block;
  width: 100%;
  max-width: 1100px;
  margin: 0 auto 24px;
  border-radius: 8px;
  background: #000;
}

.guide-frame {
  display: block;
  width: 100%;
  height: 80vh;
  border: 0;
}
</style>
