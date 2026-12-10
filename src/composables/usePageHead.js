import { computed } from 'vue'
import { useHead } from '@unhead/vue'

export const SITE_NAME = 'Simone Letizi'
export const SITE_URL = 'https://sletizi.github.io'

// Le pagine statiche sono generate come cartelle (about/index.html), quindi
// l'URL canonico ha sempre lo slash finale.
export function canonicalUrl(path) {
  const clean = path.replace(/\/+$/, '')
  return `${SITE_URL}${clean}/`
}

export function fullTitle(title) {
  return title ? `${title} · ${SITE_NAME}` : SITE_NAME
}

// Titolo, description, canonical e meta social di una pagina. `source` e'
// una funzione: viene rivalutata quando cambia la lingua o la route.
export function usePageHead(source) {
  const head = computed(() => {
    const { title, description, path, noindex } = source()
    const url = canonicalUrl(path)
    const shareTitle = fullTitle(title)

    return {
      title: title || null,
      meta: [
        { name: 'description', content: description },
        { property: 'og:title', content: shareTitle },
        { property: 'og:description', content: description },
        { property: 'og:url', content: url },
        { name: 'twitter:title', content: shareTitle },
        { name: 'twitter:description', content: description },
        ...(noindex ? [{ name: 'robots', content: 'noindex' }] : []),
      ],
      link: noindex ? [] : [{ rel: 'canonical', href: url }],
    }
  })

  useHead(head)
}
