<template>
  <div
    ref="rootEl"
    class="pdf-viewer"
    :class="{ 'pdf-viewer--fullscreen': isFullscreen }"
  >
    <!-- BARRA DEGLI STRUMENTI -------------------------------------------- -->
    <div class="pdf-viewer__toolbar" role="toolbar" :aria-label="t('pdf.toolbar', { title })">
      <div class="pdf-viewer__group">
        <v-btn
          :icon="mdiChevronLeft"
          variant="text"
          size="small"
          :disabled="!ready || page <= 1"
          :aria-label="t('pdf.previousPage')"
          @click="goToPage(page - 1)"
        />
        <label class="pdf-viewer__page">
          <span class="d-sr-only">{{ t('pdf.page') }}</span>
          <input
            :value="page"
            type="number"
            inputmode="numeric"
            min="1"
            :max="numPages"
            :disabled="!ready"
            class="pdf-viewer__page-input"
            @change="onPageInput"
            @keydown.enter="onPageInput"
          >
          <span aria-hidden="true">/ {{ numPages || '–' }}</span>
        </label>
        <v-btn
          :icon="mdiChevronRight"
          variant="text"
          size="small"
          :disabled="!ready || page >= numPages"
          :aria-label="t('pdf.nextPage')"
          @click="goToPage(page + 1)"
        />
      </div>

      <div class="pdf-viewer__group">
        <v-btn
          :icon="mdiMinus"
          variant="text"
          size="small"
          :disabled="!ready"
          :aria-label="t('pdf.zoomOut')"
          @click="zoom(-1)"
        />
        <span class="pdf-viewer__scale" aria-live="polite">{{ Math.round(scale * 100) }}%</span>
        <v-btn
          :icon="mdiPlus"
          variant="text"
          size="small"
          :disabled="!ready"
          :aria-label="t('pdf.zoomIn')"
          @click="zoom(1)"
        />
        <v-btn
          :icon="mdiFitToPageOutline"
          variant="text"
          size="small"
          :disabled="!ready"
          :aria-label="t('pdf.fitPage')"
          :title="t('pdf.fitPage')"
          @click="fitPage"
        />
      </div>

      <form class="pdf-viewer__group pdf-viewer__search" role="search" @submit.prevent="find(false)">
        <label class="d-sr-only" :for="searchId">{{ t('pdf.search') }}</label>
        <input
          :id="searchId"
          v-model="query"
          type="search"
          class="pdf-viewer__search-input"
          :placeholder="t('pdf.search')"
          :disabled="!ready"
          @input="find(false, true)"
          @keydown.enter.shift.prevent="find(true)"
        >
        <span v-if="query" class="pdf-viewer__matches" aria-live="polite">
          {{ matches.total ? t('pdf.matches', matches) : t('pdf.noMatches') }}
        </span>
        <v-btn
          :icon="mdiChevronUp"
          variant="text"
          size="small"
          :disabled="!matches.total"
          :aria-label="t('pdf.previousMatch')"
          @click="find(true)"
        />
        <v-btn
          :icon="mdiChevronDown"
          variant="text"
          size="small"
          :disabled="!matches.total"
          :aria-label="t('pdf.nextMatch')"
          @click="find(false)"
        />
      </form>

      <div class="pdf-viewer__group ml-auto">
        <v-btn
          :href="src"
          target="_blank"
          rel="noopener"
          :icon="mdiOpenInNew"
          variant="text"
          size="small"
          :aria-label="t('pdf.openNewTab')"
          :title="t('pdf.openNewTab')"
        />
        <v-btn
          :href="src"
          :download="fileName"
          :icon="mdiDownload"
          variant="text"
          size="small"
          :aria-label="t('pdf.download')"
          :title="t('pdf.download')"
        />
        <v-btn
          v-if="fullscreenSupported"
          :icon="isFullscreen ? mdiFullscreenExit : mdiFullscreen"
          variant="text"
          size="small"
          :aria-label="isFullscreen ? t('pdf.exitFullscreen') : t('pdf.fullscreen')"
          :title="isFullscreen ? t('pdf.exitFullscreen') : t('pdf.fullscreen')"
          @click="toggleFullscreen"
        />
      </div>
    </div>

    <v-progress-linear
      v-if="loading"
      :model-value="progress"
      :indeterminate="!progress"
      color="accent"
      height="3"
      :aria-label="t('pdf.loading')"
    />

    <!-- DOCUMENTO -------------------------------------------------------- -->
    <!-- Il riquadro prende le proporzioni della prima pagina: con la pagina
         adattata per intero non resta spazio vuoto e non c'e' nulla da
         scorrere. Si sfoglia una pagina alla volta. -->
    <div class="pdf-viewer__frame" :style="frameStyle">
      <!-- pdf.js vuole un contenitore posizionato in modo assoluto -->
      <div
        ref="containerEl"
        class="pdf-viewer__container"
        tabindex="0"
        :aria-label="t('pdf.document', { title })"
        @keydown="onKeydown"
        @touchstart.passive="onTouchStart"
        @touchend="onTouchEnd"
      >
        <div ref="viewerEl" class="pdfViewer" />
      </div>

      <v-btn
        v-if="ready && page > 1"
        :icon="mdiChevronLeft"
        class="pdf-viewer__turn pdf-viewer__turn--prev"
        variant="flat"
        :aria-label="t('pdf.previousPage')"
        @click="goToPage(page - 1)"
      />
      <v-btn
        v-if="ready && page < numPages"
        :icon="mdiChevronRight"
        class="pdf-viewer__turn pdf-viewer__turn--next"
        variant="flat"
        :aria-label="t('pdf.nextPage')"
        @click="goToPage(page + 1)"
      />

      <div v-if="error" class="pdf-viewer__error">
        <p class="mb-4">
          {{ t('pdf.error') }}
        </p>
        <v-btn :href="src" target="_blank" rel="noopener" color="white" variant="outlined">
          {{ t('pdf.openNewTab') }}
        </v-btn>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  mdiChevronDown,
  mdiChevronLeft,
  mdiChevronRight,
  mdiChevronUp,
  mdiDownload,
  mdiFitToPageOutline,
  mdiFullscreen,
  mdiFullscreenExit,
  mdiMinus,
  mdiOpenInNew,
  mdiPlus,
} from '@mdi/js'
import 'pdfjs-dist/web/pdf_viewer.css'

// Visualizzatore PDF costruito sui componenti ufficiali di pdf.js (lo stesso
// motore di Firefox): scorrimento continuo con le pagine renderizzate solo
// quando entrano in vista, testo selezionabile, link cliccabili, ricerca,
// zoom anche con il pinch su mobile.
const props = defineProps({
  src: { type: String, required: true },
  title: { type: String, default: '' },
})

const { t } = useI18n()
const searchId = useId()

const PDFJS_ASSETS = `${import.meta.env.BASE_URL}pdfjs/`

const rootEl = ref(null)
const containerEl = ref(null)
const viewerEl = ref(null)

const ready = ref(false)
const loading = ref(false)
const progress = ref(0)
const error = ref(false)
const page = ref(1)
const numPages = ref(0)
const scale = ref(1)
const query = ref('')
const matches = reactive({ current: 0, total: 0 })
const isFullscreen = ref(false)
const fullscreenSupported = ref(false)
// larghezza / altezza della prima pagina (A4 verticale finche' non si sa)
const pageRatio = ref(1 / Math.SQRT2)

// spazio attorno alla pagina dentro il riquadro, in px
const FRAME_PADDING = 24

const frameStyle = computed(() => (isFullscreen.value
  ? {}
  : { aspectRatio: `${pageRatio.value}`, '--frame-padding': `${FRAME_PADDING}px` }))

const fileName = computed(() => props.src.split('/').pop())

let pdfjsLib = null
let eventBus = null
let linkService = null
let findController = null
let viewer = null
let loadingTask = null
let pdfDocument = null

async function setup() {
  // pdf.js pesa: si scarica solo quando la pagina mostra davvero un PDF.
  // Il viewer legge la libreria da globalThis.pdfjsLib, quindi va caricato
  // dopo averla esposta.
  pdfjsLib = await import('pdfjs-dist')
  const { default: workerUrl } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl
  globalThis.pdfjsLib = pdfjsLib

  const { EventBus, LinkTarget, PDFFindController, PDFLinkService, PDFViewer, ScrollMode, SpreadMode } = await import('pdfjs-dist/web/pdf_viewer.mjs')

  eventBus = new EventBus()
  linkService = new PDFLinkService({
    eventBus,
    externalLinkTarget: LinkTarget.BLANK,
    externalLinkRel: 'noopener noreferrer nofollow',
  })
  findController = new PDFFindController({ eventBus, linkService })
  viewer = new PDFViewer({
    container: containerEl.value,
    viewer: viewerEl.value,
    eventBus,
    linkService,
    findController,
    // senza i bordi, pdf.js non riserva 40px di margine laterale quando
    // adatta la pagina: su mobile fa la differenza
    removePageBorders: true,
  })
  linkService.setViewer(viewer)

  eventBus.on('pagesinit', () => {
    numPages.value = viewer.pagesCount
    // una pagina alla volta, adattata per intero: niente scorrimento
    viewer.scrollMode = ScrollMode.PAGE
    viewer.spreadMode = SpreadMode.NONE
    fitPage()
  })
  eventBus.on('pagechanging', ({ pageNumber }) => {
    page.value = pageNumber
  })
  eventBus.on('scalechanging', ({ scale: value }) => {
    scale.value = value
  })
  eventBus.on('updatefindmatchescount', ({ matchesCount }) => updateMatches(matchesCount))
  eventBus.on('updatefindcontrolstate', ({ matchesCount }) => updateMatches(matchesCount))
}

function updateMatches(count) {
  matches.current = count?.current || 0
  matches.total = count?.total || 0
}

async function load(src) {
  await closeDocument()
  ready.value = false
  loading.value = true
  progress.value = 0
  error.value = false
  page.value = 1
  numPages.value = 0
  query.value = ''
  updateMatches(null)

  loadingTask = pdfjsLib.getDocument({
    url: src,
    cMapUrl: `${PDFJS_ASSETS}cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${PDFJS_ASSETS}standard_fonts/`,
    wasmUrl: `${PDFJS_ASSETS}wasm/`,
    iccUrl: `${PDFJS_ASSETS}iccs/`,
    // niente eval(): la CSP del sito non lo permette comunque
    isEvalSupported: false,
    enableXfa: false,
  })
  loadingTask.onProgress = ({ loaded, total }) => {
    progress.value = total ? Math.min(100, (loaded / total) * 100) : 0
  }

  try {
    pdfDocument = await loadingTask.promise
    const firstPage = await pdfDocument.getPage(1)
    const { width, height } = firstPage.getViewport({ scale: 1 })
    pageRatio.value = width / height
    viewer.setDocument(pdfDocument)
    linkService.setDocument(pdfDocument, null)
    ready.value = true
  } catch (loadError) {
    // un cambio di progetto durante il caricamento annulla il task: non e' un errore
    if (loadError?.name !== 'AbortException') {
      error.value = true
      console.error(loadError)
    }
  } finally {
    loading.value = false
  }
}

async function closeDocument() {
  if (loadingTask) {
    const task = loadingTask
    loadingTask = null
    await task.destroy()
  }
  if (pdfDocument) {
    viewer?.setDocument(null)
    linkService?.setDocument(null)
    pdfDocument = null
  }
}

function goToPage(value) {
  const target = Math.min(Math.max(1, Number(value) || 1), numPages.value || 1)
  viewer.currentPageNumber = target
  page.value = target
}

function onPageInput(event) {
  goToPage(event.target.value)
  event.target.value = page.value
}

function zoom(direction) {
  if (direction > 0) {
    viewer.increaseScale()
  } else {
    viewer.decreaseScale()
  }
}

function fitPage() {
  viewer.currentScaleValue = 'page-fit'
}

// Frecce e Pagina su/giu' sfogliano il documento quando ha il focus
function onKeydown(event) {
  if (!ready.value) {
    return
  }
  if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(event.key)) {
    event.preventDefault()
    goToPage(page.value + 1)
  } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) {
    event.preventDefault()
    goToPage(page.value - 1)
  } else if (event.key === 'Home') {
    event.preventDefault()
    goToPage(1)
  } else if (event.key === 'End') {
    event.preventDefault()
    goToPage(numPages.value)
  }
}

// Su touch screen si sfoglia con uno swipe orizzontale
let touchStart = null

function onTouchStart(event) {
  touchStart = event.touches.length === 1
    ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
    : null
}

function onTouchEnd(event) {
  if (!touchStart || !ready.value) {
    return
  }
  const dx = event.changedTouches[0].clientX - touchStart.x
  const dy = event.changedTouches[0].clientY - touchStart.y
  touchStart = null
  // solo gesti chiaramente orizzontali, e non mentre la pagina e' ingrandita
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && viewer.currentScaleValue === 'page-fit') {
    goToPage(page.value + (dx < 0 ? 1 : -1))
  }
}

// type '' = nuova ricerca (mentre si scrive), 'again' = risultato successivo
function find(previous, typing = false) {
  if (!eventBus) {
    return
  }
  eventBus.dispatch('find', {
    source: null,
    type: typing ? '' : 'again',
    query: query.value,
    caseSensitive: false,
    entireWord: false,
    highlightAll: true,
    findPrevious: previous,
    matchDiacritics: false,
  })
}

function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen()
  } else {
    rootEl.value.requestFullscreen()
  }
}

function onFullscreenChange() {
  isFullscreen.value = document.fullscreenElement === rootEl.value
  // la larghezza cambia: la pagina si riadatta
  requestAnimationFrame(() => {
    if (viewer && ready.value) {
      fitPage()
    }
  })
}

onMounted(async () => {
  fullscreenSupported.value = Boolean(document.fullscreenEnabled)
  document.addEventListener('fullscreenchange', onFullscreenChange)

  try {
    await setup()
    await load(props.src)
  } catch (setupError) {
    error.value = true
    loading.value = false
    console.error(setupError)
  }
})

watch(() => props.src, (src) => {
  if (viewer) {
    load(src)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  closeDocument()
})
</script>

<style scoped>
.pdf-viewer {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
  background: #525659;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.pdf-viewer--fullscreen {
  border-radius: 0;
}

.pdf-viewer__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 16px;
  padding: 4px 8px;
  background: #323639;
  color: #fff;
}

.pdf-viewer__group {
  display: flex;
  align-items: center;
  gap: 2px;
}

.pdf-viewer__page {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.875rem;
}

.pdf-viewer__page-input,
.pdf-viewer__search-input {
  height: 30px;
  padding: 0 8px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.25);
  color: #fff;
  font: inherit;
  font-size: 0.875rem;
}

.pdf-viewer__page-input {
  width: 52px;
  text-align: center;
  -moz-appearance: textfield;
  appearance: textfield;
}

.pdf-viewer__page-input::-webkit-inner-spin-button,
.pdf-viewer__page-input::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.pdf-viewer__search-input {
  width: 160px;
}

.pdf-viewer__search-input::placeholder {
  color: rgba(255, 255, 255, 0.7);
}

.pdf-viewer__page-input:focus-visible,
.pdf-viewer__search-input:focus-visible {
  outline: 2px solid #8fb8ca;
  outline-offset: 1px;
}

.pdf-viewer__scale {
  min-width: 48px;
  font-size: 0.875rem;
  text-align: center;
}

.pdf-viewer__matches {
  margin-left: 6px;
  font-size: 0.8rem;
  white-space: nowrap;
}

.pdf-viewer__frame {
  position: relative;
  width: 100%;
  max-height: 80vh;
  min-height: 200px;
  margin: 0 auto;
}

.pdf-viewer--fullscreen .pdf-viewer__frame {
  flex: 1;
  height: auto;
  max-height: none;
}

/* Il margine grigio attorno alla pagina e' lo spazio fra riquadro e
   contenitore: pdf.js adatta la pagina al contenitore, quindi ci sta
   sempre per intero. */
.pdf-viewer__container {
  position: absolute;
  inset: calc(var(--frame-padding, 24px) / 2);
  /* scorre solo se la pagina viene ingrandita oltre il riquadro */
  overflow: auto;
}

.pdf-viewer--fullscreen .pdf-viewer__container {
  inset: 12px;
}

/* in modalita' pagina singola la pagina sta al centro del riquadro */
.pdf-viewer__container :deep(.pdfViewer) {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 100%;
}

.pdf-viewer__container :deep(.pdfViewer .page) {
  margin: 0 auto;
}

.pdf-viewer__turn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
  background: rgba(0, 0, 0, 0.45) !important;
  color: #fff !important;
  opacity: 0.75;
  transition: opacity 0.2s ease;
}

.pdf-viewer__turn:hover,
.pdf-viewer__turn:focus-visible {
  opacity: 1;
}

.pdf-viewer__turn--prev {
  left: 8px;
}

.pdf-viewer__turn--next {
  right: 8px;
}

.pdf-viewer__container:focus-visible {
  outline: 3px solid #8fb8ca;
  outline-offset: -3px;
}

.pdf-viewer__error {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  color: #fff;
  text-align: center;
  background: #525659;
}

@media (max-width: 600px) {
  .pdf-viewer__search {
    width: 100%;
  }

  .pdf-viewer__search-input {
    flex: 1;
  }

  .pdf-viewer__turn {
    width: 36px !important;
    height: 36px !important;
  }
}
</style>
