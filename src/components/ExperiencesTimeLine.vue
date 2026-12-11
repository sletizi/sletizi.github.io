<template>
  <v-container class="py-8">
    <section-title :title="t('experience.title')" />

    <v-row align="center" justify="center" class="mb-2">
      <v-col cols="12" md="7">
        <p
          class="text-body-1 text-grey-darken-2 text-center text-md-left mb-5"
          v-html="sanitizeHtml(t('experience.intro'))"
        />

        <div
          class="d-flex flex-wrap justify-center justify-md-start"
          role="group"
          :aria-label="t('experience.filterLabel')"
        >
          <v-chip
            class="ma-1"
            :color="allSelected ? 'grey-darken-2' : undefined"
            :variant="allSelected ? 'flat' : 'tonal'"
            :prepend-icon="mdiInfinity"
            :aria-pressed="allSelected ? 'true' : 'false'"
            @click="selectAll"
          >
            {{ t('experience.all') }}
          </v-chip>
          <v-chip
            v-for="track in trackList"
            :key="track.key"
            class="ma-1"
            :color="isActive(track.key) ? track.color : undefined"
            :style="isActive(track.key) ? { color: '#fff' } : undefined"
            :variant="isActive(track.key) ? 'flat' : 'tonal'"
            :prepend-icon="isActive(track.key) ? mdiCheck : track.icon"
            :aria-pressed="isActive(track.key) ? 'true' : 'false'"
            @click="toggle(track.key)"
          >
            {{ track.label }}
            <span class="ml-2 font-weight-bold">{{ countOf(track.key) }}</span>
          </v-chip>
        </div>

        <div class="text-caption text-grey mt-3 text-center text-md-left" aria-live="polite">
          {{ t('experience.count', { shown: filteredItems.length, total: items.length }) }}
        </div>
      </v-col>

      <v-col cols="12" md="5" class="text-center">
        <img
          src="../assets/me_action_figure.webp"
          :alt="t('experience.actionFigureAlt')"
          class="action-figure"
          loading="lazy"
        >
      </v-col>
    </v-row>

    <v-row v-if="!isDense" no-gutters class="mt-6">
      <v-col cols="6" class="text-center">
        <span class="text-overline lane-label" :style="{ color: leftLaneColor }">{{ leftLaneLabel }}</span>
      </v-col>
      <v-col cols="6" class="text-center">
        <span class="text-overline lane-label" :style="{ color: tracks.teaching.color }">{{ tracks.teaching.label }}</span>
      </v-col>
    </v-row>

    <v-timeline
      v-if="timelineNodes.length"
      align="start"
      :density="isDense ? 'compact' : 'default'"
      :side="isDense ? 'end' : undefined"
      tag="ol"
      class="experience-timeline"
      :class="{ 'experience-timeline--lanes': !isDense }"
    >
      <v-timeline-item
        v-for="stage in timelineNodes"
        :key="stage.id"
        :dot-color="tracks[stage.track].color"
        :icon="tracks[stage.track].icon"
        icon-color="white"
        :size="stage.current ? 'large' : 'default'"
        :side="isDense ? undefined : tracks[stage.track].side"
        fill-dot
        tag="li"
      >
        <template v-if="!isDense" #opposite>
          <span
            class="period font-weight-bold"
            :style="{ color: tracks[stage.track].color }"
          >{{ periodOf(stage) }}</span>
        </template>

        <v-card class="exp-card text-left" elevation="3">
          <div class="exp-card__accent" :style="{ backgroundColor: tracks[stage.track].color }" />

          <!-- Piu' ruoli nella stessa azienda: l'azienda fa da titolo e i
               ruoli si leggono come una scala, dal piu' recente. -->
          <template v-if="stage.roles.length > 1">
            <v-card-subtitle class="pt-3 pb-1 d-flex align-center flex-wrap card-subtitle">
              <v-icon :icon="tracks[stage.track].icon" size="x-small" class="mr-1" :color="tracks[stage.track].color" />
              <org-link :name="stage.org" :url="stage.url" />
              <span class="ml-1">&middot; {{ t('experience.roles', { count: stage.roles.length }) }}</span>
            </v-card-subtitle>
            <v-card-text class="pb-4">
              <div
                v-if="isDense"
                class="text-caption font-weight-bold mb-3 period-inline"
                :style="{ color: tracks[stage.track].color }"
              >
                {{ periodOf(stage) }}
              </div>

              <ul class="role-ladder" :style="{ color: tracks[stage.track].color }">
                <li
                  v-for="(role, index) in stage.roles"
                  :key="role.id"
                  class="role-item"
                  :class="{ 'role-item--latest': index === 0 }"
                >
                  <div class="text-body-2 font-weight-bold text-grey-darken-4">
                    {{ role.role }}
                  </div>
                  <div class="text-caption font-weight-bold period-inline mt-1" :style="{ color: tracks[stage.track].color }">
                    {{ periodOf(role) }}
                    <span v-if="role.promotion" class="promo-badge ml-1">
                      <v-icon :icon="mdiArrowUpBold" size="x-small" />{{ t('experience.promotion') }}
                    </span>
                  </div>
                  <v-chip
                    v-if="role.current"
                    size="x-small"
                    class="mt-2"
                    color="green-darken-3"
                    variant="tonal"
                  >
                    {{ t('experience.current') }}
                  </v-chip>
                  <div v-if="role.description" class="text-body-2 text-grey-darken-2 mt-1">
                    {{ role.description }}
                  </div>
                </li>
              </ul>
            </v-card-text>
          </template>

          <!-- Ruolo singolo: la card classica, titolo sul ruolo -->
          <template v-else>
            <v-card-title class="text-body-1 font-weight-bold exp-card__title">
              {{ stage.roles[0].role }}
            </v-card-title>
            <v-card-subtitle class="pb-1 d-flex align-center flex-wrap card-subtitle">
              <v-icon :icon="tracks[stage.track].icon" size="x-small" class="mr-1" :color="tracks[stage.track].color" />
              <org-link :name="stage.org" :url="stage.url" />
            </v-card-subtitle>
            <v-card-text class="pb-4">
              <div
                v-if="isDense"
                class="text-caption font-weight-bold mb-2 period-inline"
                :style="{ color: tracks[stage.track].color }"
              >
                {{ periodOf(stage) }}
              </div>
              <v-chip
                v-if="stage.current"
                size="x-small"
                class="mb-2"
                color="green-darken-3"
                variant="tonal"
              >
                {{ t('experience.current') }}
              </v-chip>
              <div v-if="stage.roles[0].description" class="text-body-2 text-grey-darken-2">
                {{ stage.roles[0].description }}
              </div>
            </v-card-text>
          </template>
        </v-card>
      </v-timeline-item>
    </v-timeline>

    <v-card v-else flat class="pa-8 text-center text-grey-darken-1 mt-6">
      <v-icon :icon="mdiFilterRemoveOutline" size="48" color="grey-lighten-1" />
      <div class="text-body-1 mt-3">
        {{ t('experience.empty') }}
      </div>
      <v-btn variant="text" color="primary" class="mt-2" @click="selectAll">
        {{ t('experience.showAll') }}
      </v-btn>
    </v-card>
  </v-container>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDisplay } from 'vuetify'
import {
  mdiArrowUpBold,
  mdiCheck,
  mdiDatabase,
  mdiFilterRemoveOutline,
  mdiHumanMaleBoard,
  mdiInfinity,
  mdiSchool,
} from '@mdi/js'
import OrgLink from '@/components/OrgLink.vue'
import SectionTitle from '@/components/SectionTitle.vue'
import { COLORS } from '@/plugins/vuetify'
import { DEFAULT_LOCALE, bcp47 } from '@/i18n'
import { sanitizeHtml } from '@/utils/sanitizeHtml'

// Solo la struttura del percorso: ruolo, ente e descrizione stanno nelle
// traduzioni, sotto experience.items.<id>.
// group: ruoli consecutivi nella stessa azienda, uniti in un'unica tappa.
// Lo stage in Data Reply non ce l'ha: e' una permanenza separata, con
// Iconsulting in mezzo.
const EXPERIENCES = [
  {
    id: 'tuidi',
    track: 'data',
    url: 'https://www.tuidi.ai/',
    from: new Date(2025, 9),
    to: new Date(2026, 9),
  },
  {
    id: 'nolfi-apolloni',
    track: 'teaching',
    url: 'https://www.liceonolfi-apolloni.edu.it/',
    from: new Date(2024, 10),
    to: new Date(2025, 3),
  },
  {
    id: 'reply-senior',
    track: 'data',
    url: 'https://www.reply.com/data-reply/it/',
    group: 'data-reply',
    promotion: true,
    from: new Date(2024, 2),
    // fra Data Reply e Tuidi c'e' un mese di stacco: senza il to
    // esplicito il concatenamento tirerebbe la fine a ottobre
    to: new Date(2025, 8),
  },
  {
    id: 'reply-consultant',
    track: 'data',
    url: 'https://www.reply.com/data-reply/it/',
    group: 'data-reply',
    from: new Date(2023, 4),
  },
  {
    id: 'iconsulting',
    track: 'data',
    url: 'https://www.iconsulting.com/',
    from: new Date(2021, 10),
  },
  {
    id: 'fulcieri',
    track: 'teaching',
    url: 'https://www.liceocalboli.edu.it/',
    from: new Date(2021, 8),
  },
  {
    id: 'ragazze-digitali',
    track: 'teaching',
    url: 'https://www.ingmo.unimore.it/it/DE%26I%20-%20Ragazze%20Digitali',
    from: new Date(2021, 6),
  },
  {
    id: 'pon-coding-lab',
    track: 'teaching',
    url: 'https://www.itbramantegenga.edu.it/',
    from: new Date(2021, 3),
  },
  {
    id: 'laurea-magistrale',
    track: 'education',
    url: 'https://www.unibo.it/it/campus-cesena',
    from: new Date(2021, 2),
  },
  {
    id: 'stage-reply',
    track: 'data',
    url: 'https://www.reply.com/data-reply/it/',
    from: new Date(2020, 9),
    // data reale: fra la fine dello stage e Iconsulting c'e' un buco,
    // quindi il concatenamento automatico qui non vale
    to: new Date(2021, 2),
  },
  {
    id: 'tutor-unibo',
    track: 'teaching',
    url: 'https://www.unibo.it/it/campus-cesena',
    from: new Date(2019, 1),
  },
  {
    id: 'laurea-triennale',
    track: 'education',
    url: 'https://www.unibo.it/it/campus-cesena',
    from: new Date(2018, 6),
  },
]

const { t, te, locale } = useI18n()
const { smAndDown } = useDisplay()

const selected = ref(['data', 'teaching', 'education'])

const tracks = computed(() => ({
  data: {
    key: 'data',
    label: t('experience.tracks.data'),
    icon: mdiDatabase,
    color: COLORS.data,
    side: 'start',
    // ruoli continuativi: la fine di uno coincide con l'inizio del successivo
    chained: true,
  },
  education: {
    key: 'education',
    label: t('experience.tracks.education'),
    icon: mdiSchool,
    color: COLORS.education,
    side: 'start',
    // lauree e diplomi sono date singole, non periodi
    chained: false,
  },
  teaching: {
    key: 'teaching',
    label: t('experience.tracks.teaching'),
    icon: mdiHumanMaleBoard,
    color: COLORS.teaching,
    side: 'end',
    // progetti singoli, con buchi in mezzo: niente concatenamento
    chained: false,
  },
}))

// non tutte le tappe hanno una descrizione: senza questo controllo t()
// restituirebbe la chiave e la card mostrerebbe il path
function optionalTranslation(key) {
  return te(key) || te(key, DEFAULT_LOCALE) ? t(key) : ''
}

// la struttura arriva da EXPERIENCES, i testi dalle traduzioni: al cambio
// di lingua la timeline si riscrive da sola
const items = computed(() => EXPERIENCES.map((item) => ({
  ...item,
  role: t(`experience.items.${item.id}.role`),
  org: t(`experience.items.${item.id}.org`),
  description: optionalTranslation(`experience.items.${item.id}.description`),
})))

const trackList = computed(() => [tracks.value.data, tracks.value.teaching, tracks.value.education])

const allSelected = computed(() => selected.value.length === trackList.value.length)

const sortedItems = computed(() => items.value.slice().sort((a, b) => b.from - a.from))

// Date di fine: quella esplicita se c'e', altrimenti - sulle tracce
// continuative - l'inizio dell'esperienza successiva. Si calcola su TUTTI
// gli item, non su quelli filtrati, se no i periodi cambierebbero a seconda
// dei filtri attivi.
const endDates = computed(() => {
  const byTrack = {}
  const ends = {}

  sortedItems.value.forEach((item) => {
    const chained = item.chained !== undefined ? item.chained : tracks.value[item.track].chained
    ends[item.id] = item.to || (chained ? byTrack[item.track] : null) || null
    byTrack[item.track] = item.from
  })

  return ends
})

const filteredItems = computed(() => sortedItems.value.filter((item) => selected.value.includes(item.track)))

// Una tappa della timeline: un singolo item, oppure piu' ruoli consecutivi
// nella stessa azienda fusi in un'unica card.
const timelineNodes = computed(() => {
  const nodes = []

  filteredItems.value.forEach((item) => {
    const last = nodes[nodes.length - 1]

    if (item.group && last && last.group === item.group) {
      last.roles.push(item)
      // gli item arrivano dal piu' recente: l'ultimo aggiunto e' sempre
      // quello che fa da inizio della permanenza
      last.from = item.from
      return
    }

    nodes.push({
      id: item.id,
      group: item.group || null,
      track: item.track,
      org: item.org,
      url: item.url,
      from: item.from,
      to: endDates.value[item.id],
      current: !!item.current,
      roles: [item],
    })
  })

  return nodes
})

const activeSides = computed(() => selected.value.map((key) => tracks.value[key].side))

// Su schermi piccoli, o quando resta attiva una sola corsia, la timeline
// diventa a colonna singola
const isDense = computed(() => smAndDown.value
  || !activeSides.value.includes('start')
  || !activeSides.value.includes('end'))

const leftLaneLabel = computed(() => trackList.value
  .filter((track) => track.side === 'start' && isActive(track.key))
  .map((track) => track.label)
  .join(' · '))

const leftLaneColor = computed(() => tracks.value[isActive('data') ? 'data' : 'education'].color)

function isActive(key) {
  return selected.value.includes(key)
}

function toggle(key) {
  selected.value = isActive(key)
    ? selected.value.filter((item) => item !== key)
    : selected.value.concat(key)
}

function selectAll() {
  selected.value = trackList.value.map((track) => track.key)
}

function countOf(key) {
  return items.value.filter((item) => item.track === key).length
}

function formatDate(date) {
  return date.toLocaleDateString(bcp47(locale.value), { month: 'short', year: 'numeric' })
}

// vale sia per una tappa che per un singolo ruolo dentro una tappa: il
// nodo porta gia' con se' la sua fine, l'item la prende da endDates
function periodOf(entry) {
  const start = formatDate(entry.from)
  if (entry.current) {
    return `${start} — ${t('experience.today')}`
  }

  const end = entry.to !== undefined ? entry.to : endDates.value[entry.id]
  return end ? `${start} — ${formatDate(end)}` : start
}
</script>

<style scoped>
.action-figure {
  display: block;
  width: 300px;
  max-width: 100%;
  height: auto;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .action-figure {
    width: 180px;
  }
}

@media (max-width: 480px) {
  .action-figure {
    width: 120px;
  }
}

.experience-timeline {
  padding-left: 0;
}

/* di default Vuetify 3 stringe ogni card attorno al suo testo: devono
   essere tutte larghe quanto la colonna */
.experience-timeline :deep(.v-timeline-item__body) {
  justify-self: stretch;
  width: 100%;
}

/* a due corsie, le colonne ai lati della linea sono uguali */
.experience-timeline.experience-timeline--lanes {
  grid-template-columns: minmax(0, 1fr) min-content minmax(0, 1fr);
}

.lane-label {
  letter-spacing: 2px !important;
  font-size: 0.85rem !important;
}

.period {
  font-size: 0.95rem;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.period-inline {
  letter-spacing: 1px !important;
  text-transform: uppercase !important;
}

.exp-card {
  overflow: hidden;
  width: 100%;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.exp-card:hover {
  transform: translateY(-3px);
}

.exp-card__accent {
  height: 4px;
  width: 100%;
}

.exp-card__title {
  line-height: 1.35;
  white-space: normal;
  word-break: normal;
}

/* v-card-subtitle di Vuetify 3 tronca su una riga: qui i nomi degli enti
   sono lunghi e devono andare a capo */
.card-subtitle {
  white-space: normal;
  opacity: 1;
  color: rgba(0, 0, 0, 0.7);
}

/* Scala dei ruoli: mini timeline dentro la card. Il colore arriva dalla
   traccia, via inline style sull'ul, e i pallini lo ereditano. */
.role-ladder {
  list-style: none;
  padding-left: 0;
  margin: 0;
}

.role-item {
  position: relative;
  padding-left: 22px;
  padding-bottom: 18px;
}

.role-item:last-child {
  padding-bottom: 0;
}

.role-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 4px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 2px solid currentColor;
  background-color: #fff;
  box-sizing: border-box;
}

.role-item--latest::before {
  background-color: currentColor;
}

/* filo che collega un ruolo a quello precedente */
.role-item::after {
  content: '';
  position: absolute;
  left: 5px;
  top: 18px;
  bottom: 0;
  width: 1px;
  background-color: currentColor;
  opacity: 0.35;
}

.role-item:last-child::after {
  display: none;
}

.promo-badge {
  white-space: nowrap;
  opacity: 0.9;
}
</style>
