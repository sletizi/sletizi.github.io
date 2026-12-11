import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import { createVueI18nAdapter } from 'vuetify/locale/adapters/vue-i18n'
import { useI18n } from 'vue-i18n'

// Palette del sito. primary e secondary sono le versioni scure dei grigi
// verdi originali (#a1a499 e #a8a599): con il testo bianco sopra arrivano
// a un contrasto di 5:1 e oltre, sopra il minimo WCAG AA di 4,5:1.
export const COLORS = {
  primary: '#6B6E63',
  secondary: '#5F5C52',
  accent: '#466A7A',
  error: '#B71C1C',
  // colori delle tre strade della timeline
  data: '#5B879B',
  education: '#4A4F4C',
  teaching: '#BFA89E',
}

export function createAppVuetify(i18n) {
  return createVuetify({
    // In build non c'e' una finestra da misurare: le pagine statiche si
    // generano con il layout da desktop. Nel browser Vuetify misura lo
    // schermo vero.
    ssr: import.meta.env.SSR ? { clientWidth: 1280, clientHeight: 800 } : false,
    // Icone SVG da @mdi/js: nel bundle finiscono solo quelle importate,
    // non l'intero font da centinaia di KB.
    icons: {
      defaultSet: 'mdi',
      aliases,
      sets: { mdi },
    },
    locale: {
      adapter: createVueI18nAdapter({ i18n, useI18n }),
    },
    theme: {
      defaultTheme: 'light',
      themes: {
        light: {
          dark: false,
          colors: {
            primary: COLORS.primary,
            secondary: COLORS.secondary,
            accent: COLORS.accent,
            error: COLORS.error,
          },
        },
      },
    },
  })
}
