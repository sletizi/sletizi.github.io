// prima di tutto: le animazioni restano sempre attive (vedi il file)
import './utils/alwaysAnimate'
import { ViteSSG } from 'vite-ssg'

// Font serviti dal sito stesso (niente Google Fonts): solo il sottoinsieme
// latino e solo i pesi usati davvero.
import '@fontsource/roboto/latin-300.css'
import '@fontsource/roboto/latin-400.css'
import '@fontsource/roboto/latin-500.css'
import '@fontsource/roboto/latin-700.css'
import '@fontsource/merriweather/latin-400.css'
import '@fontsource/indie-flower/latin-400.css'

import App from './App.vue'
import { routes, scrollBehavior } from './router'
import { createAppI18n } from './i18n'
import { createAppVuetify } from './plugins/vuetify'
import './styles/global.css'

// vite-ssg crea l'app sia in build (una volta per pagina, per generare
// l'HTML statico) sia nel browser: per questo i18n e Vuetify si creano qui
// dentro e non come singleton a livello di modulo.
export const createApp = ViteSSG(
  App,
  {
    routes,
    base: import.meta.env.BASE_URL,
    scrollBehavior,
  },
  async ({ app }) => {
    // sanitizeHtml usa DOMParser, che in Node non c'e': durante la
    // generazione delle pagine statiche lo fornisce jsdom. Nel bundle del
    // browser questo blocco non finisce.
    if (import.meta.env.SSR && typeof globalThis.DOMParser === 'undefined') {
      const { JSDOM } = await import('jsdom')
      globalThis.DOMParser = new JSDOM('').window.DOMParser
    }

    const i18n = createAppI18n()
    app.use(i18n)
    app.use(createAppVuetify(i18n))
  },
)
