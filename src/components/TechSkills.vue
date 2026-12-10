<template>
  <v-container fluid class="py-8">
    <section-title :title="t('techSkills.title')" />

    <v-row align="center" justify="center">
      <!-- SINISTRA: loghi delle tecnologie, e sotto la sfera dei tag -->
      <v-col cols="12" md="6">
        <v-row justify="center">
          <v-col
            v-for="skill in TECH_SKILLS"
            :key="skill.name"
            cols="4"
            class="d-flex justify-center"
          >
            <a
              :href="skill.site"
              :title="skill.name"
              target="_blank"
              rel="noopener noreferrer"
              class="tech-logo"
            >
              <img
                :src="skill.logo"
                :alt="skill.name"
                width="100"
                height="50"
                loading="lazy"
              >
            </a>
          </v-col>
        </v-row>

        <div class="tagcloud-wrapper">
          <span ref="cloudEl" class="tagcloud" />
        </div>
        <!-- un contenuto che si muove da solo deve potersi fermare (WCAG 2.2.2) -->
        <div class="d-flex justify-center">
          <v-btn
            v-if="cloudReady"
            :icon="cloudPaused ? mdiPlay : mdiPause"
            variant="text"
            size="small"
            color="grey-darken-2"
            :aria-label="cloudPaused ? t('techSkills.resumeCloud') : t('techSkills.pauseCloud')"
            :title="cloudPaused ? t('techSkills.resumeCloud') : t('techSkills.pauseCloud')"
            @click="toggleCloud"
          />
        </div>
      </v-col>

      <!-- DESTRA: la citazione -->
      <v-col cols="12" md="6">
        <img
          src="@/assets/google_cite.webp"
          :alt="t('techSkills.quoteAlt')"
          class="quote-image"
          loading="lazy"
        >
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDisplay } from 'vuetify'
import { mdiPause, mdiPlay } from '@mdi/js'
import SectionTitle from '@/components/SectionTitle.vue'
import powerbi from '@/assets/techs/powerbi.png'
import git from '@/assets/techs/git.png'
import sql from '@/assets/techs/sql.png'
import gcp from '@/assets/techs/GCP.png'
import dbt from '@/assets/techs/dbt.png'
import databricks from '@/assets/techs/databricks.svg'
import aws from '@/assets/techs/AWS.png'
import tableau from '@/assets/techs/tableau.svg'
import python from '@/assets/techs/python.webp'

const { t } = useI18n()
const { smAndDown } = useDisplay()

const TECH_SKILLS = [
  { name: 'PowerBI', site: 'https://powerbi.microsoft.com/', logo: powerbi },
  { name: 'Git', site: 'https://git-scm.com/', logo: git },
  { name: 'SQL', site: 'https://it.wikipedia.org/wiki/SQL', logo: sql },
  { name: 'GCP', site: 'https://cloud.google.com/', logo: gcp },
  { name: 'dbt', site: 'https://www.getdbt.com/', logo: dbt },
  { name: 'Databricks', site: 'https://www.databricks.com/', logo: databricks },
  { name: 'AWS', site: 'https://aws.amazon.com/', logo: aws },
  { name: 'Tableau', site: 'https://www.tableau.com/', logo: tableau },
  { name: 'Python', site: 'https://www.python.org/', logo: python },
]

const cloudEl = ref(null)
const cloudReady = ref(false)
const cloudPaused = ref(false)
let cloud = null

function toggleCloud() {
  if (cloudPaused.value) {
    cloud.resume()
  } else {
    cloud.pause()
  }
  cloudPaused.value = !cloudPaused.value
}

onMounted(async () => {
  // https://github.com/cong-min/TagCloud - sfera 3D in CSS transform.
  // Caricata qui e non in cima al file: usa window, che durante la
  // generazione delle pagine statiche non esiste.
  const { default: TagCloud } = await import('TagCloud')
  if (!cloudEl.value) {
    return
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // i tag della sfera sono link veri: TagCloud li inserisce come HTML
  // (useHTML), e le stringhe sono tutte definite qui sopra
  const tags = TECH_SKILLS.map((skill) =>
    `<a href="${skill.site}" target="_blank" rel="noopener noreferrer">${skill.name}</a>`,
  )

  cloud = TagCloud(cloudEl.value, tags, {
    radius: smAndDown.value ? 110 : 150,
    maxSpeed: 'normal',
    initSpeed: reduceMotion ? 'slow' : 'normal',
    direction: 135,
    keep: true,
    useHTML: true,
  })

  // maxSpeed accetta solo 'slow' | 'normal' | 'fast' (0.5 | 1 | 2): 'fast'
  // era il doppio, qui la alzo solo del 40%. Con "riduci movimento" attivo
  // nel sistema la sfera gira piano invece di fermarsi; in ogni caso il
  // pulsante sotto la mette in pausa.
  cloud.maxSpeed = reduceMotion ? 0.5 : 1.4
  cloudReady.value = true
})

onBeforeUnmount(() => {
  cloud?.destroy()
})
</script>

<style scoped>
.tech-logo {
  display: inline-block;
  opacity: 0.85;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.tech-logo img {
  display: block;
  width: 100px;
  height: 50px;
  object-fit: contain;
}

.tech-logo:hover,
.tech-logo:focus-visible {
  opacity: 1;
  transform: translateY(-3px);
}

.tech-logo:focus-visible {
  outline: 2px solid #5b879b;
  outline-offset: 6px;
  border-radius: 4px;
}

.tagcloud-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 40px;
  /* riservo lo spazio della sfera: senza, il contenuto sotto sobbalza
     quando TagCloud finisce di montare */
  min-height: 320px;
}

.quote-image {
  display: block;
  width: 100%;
  height: auto;
  opacity: 0.8;
}

@media (max-width: 960px) {
  .tagcloud-wrapper {
    min-height: 240px;
    margin-top: 24px;
  }
}
</style>

<style>
/* non scoped: gli span li crea TagCloud a runtime, fuori dallo scope del componente */
.tagcloud {
  font-family: 'Roboto', sans-serif;
  font-size: 19px;
  font-weight: 500;
  letter-spacing: 0.5px;
  color: #4a4f4c;
}

@media (max-width: 960px) {
  .tagcloud {
    font-size: 15px;
  }
}

.tagcloud--item a {
  color: inherit;
  text-decoration: none;
  transition: color 0.2s ease;
}

.tagcloud--item a:hover,
.tagcloud--item a:focus-visible {
  color: #466a7a;
  text-decoration: underline;
}
</style>
