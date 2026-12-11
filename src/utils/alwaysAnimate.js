// Il sito mostra sempre le sue animazioni, anche quando il sistema operativo
// chiede di ridurle (su Windows: Accessibilita' > Effetti visivi > Effetti di
// animazione disattivato). E' una scelta voluta.
//
// Vuetify controlla la preferenza con matchMedia('(prefers-reduced-motion:
// reduce)') e, se la trova attiva, spegne lo scorrimento animato, l'effetto
// parallasse e le transizioni. Qui la domanda riceve sempre la risposta
// "nessuna preferenza". Le altre query di matchMedia non vengono toccate.
//
// Va importato prima di Vuetify (vedi main.js).

const REDUCED_MOTION = /prefers-reduced-motion\s*:\s*reduce/i

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  const originalMatchMedia = window.matchMedia.bind(window)

  window.matchMedia = (query) => {
    const result = originalMatchMedia(query)

    if (!REDUCED_MOTION.test(query)) {
      return result
    }

    // stesso oggetto MediaQueryList, ma con matches sempre falso
    return new Proxy(result, {
      get(target, property) {
        if (property === 'matches') {
          return false
        }
        const value = Reflect.get(target, property, target)
        return typeof value === 'function' ? value.bind(target) : value
      },
    })
  }
}
