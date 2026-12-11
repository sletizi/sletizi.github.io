import { createI18n } from 'vue-i18n'
import { it as vuetifyIt, en as vuetifyEn } from 'vuetify/locale'

import it from './locales/it'
import en from './locales/en'

// L'italiano e' la lingua del sito: l'inglese si ottiene solo scegliendolo
// dal toggle in alto, mai in automatico dal browser. Le pagine statiche
// generate in build sono quindi sempre in italiano, e la lingua salvata
// viene applicata nel browser appena l'app parte (vedi App.vue).
export const DEFAULT_LOCALE = 'it'
export const SUPPORTED_LOCALES = ['it', 'en']

const STORAGE_KEY = 'locale'

// Codici BCP 47 completi: servono a <html lang>, og:locale e toLocaleDateString.
const BCP47 = {
  it: 'it-IT',
  en: 'en-GB',
}

export function bcp47(locale) {
  return BCP47[locale] || BCP47[DEFAULT_LOCALE]
}

export function createAppI18n() {
  return createI18n({
    legacy: false,
    locale: DEFAULT_LOCALE,
    fallbackLocale: DEFAULT_LOCALE,
    // Le stringhe interne di Vuetify (frecce dei caroselli, etichette...)
    // stanno sotto $vuetify: l'adapter in plugins/vuetify.js le legge da qui,
    // cosi' cambiano lingua insieme al resto del sito.
    messages: {
      it: { ...it, $vuetify: vuetifyIt },
      en: { ...en, $vuetify: vuetifyEn },
    },
    // alcuni testi contengono HTML voluto, che passa da sanitizeHtml
    warnHtmlMessage: false,
    fallbackWarn: false,
    missingWarn: false,
  })
}

export function storedLocale() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return SUPPORTED_LOCALES.includes(saved) ? saved : null
  } catch (_error) {
    // Safari in navigazione privata puo' far esplodere localStorage
    return null
  }
}

export function saveLocale(locale) {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale)
  } catch (_error) {
    // scelta non persistita: la lingua vale comunque per questa sessione
  }
}
