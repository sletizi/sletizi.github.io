import { fileURLToPath, URL } from 'node:url'
import { copyFileSync, createReadStream, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'
import projects from './src/data/projects.json' with { type: 'json' }

const SITE_URL = 'https://sletizi.github.io'
const OUT_DIR = 'dist'

// Le pagine da generare in HTML statico. Ogni progetto ha la sua pagina,
// cosi' si puo' linkare e i crawler la trovano.
const PAGES = [
  '/',
  '/about',
  '/projects',
  ...projects.map((project) => `/projects/${project.id}`),
]

// La sitemap elenca solo le pagine canoniche: /projects mostra il primo
// progetto e dichiara come canonical la sua pagina, quindi non ci va.
function writeSitemap() {
  const urls = PAGES
    .filter((path) => path !== '/projects')
    .map((path) => `  <url><loc>${SITE_URL}${path === '/' ? '/' : path + '/'}</loc></url>`)
    .join('\n')

  writeFileSync(
    resolve(OUT_DIR, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  )
}

// File di supporto di pdf.js, letti dal worker solo quando un PDF li chiede:
// font standard non incorporati, CMaps, decoder in WebAssembly (immagini
// JPEG 2000 / JBIG2, profili colore). Il motore JavaScript per gli script
// dentro i PDF (quickjs) non serve e resta fuori.
const PDFJS_DIR = fileURLToPath(new URL('./node_modules/pdfjs-dist/', import.meta.url))
const PDFJS_FOLDERS = ['cmaps', 'standard_fonts', 'wasm', 'iccs']
const PDFJS_SKIP = /^quickjs/

function pdfjsAssets() {
  let isSsrBuild = false

  return {
    name: 'pdfjs-assets',
    configResolved(config) {
      isSsrBuild = Boolean(config.build.ssr)
    },
    // in sviluppo: /pdfjs/<cartella>/<file> letto da node_modules
    configureServer(server) {
      server.middlewares.use('/pdfjs', (req, res, next) => {
        const relative = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '')
        const file = resolve(PDFJS_DIR, relative)
        const folder = relative.split('/')[0]

        if (!PDFJS_FOLDERS.includes(folder) || !file.startsWith(PDFJS_DIR.replace(/[\\/]$/, '') + sep)
          || !existsSync(file) || !statSync(file).isFile()) {
          next()
          return
        }

        res.setHeader('Content-Type', file.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream')
        createReadStream(file).pipe(res)
      })
    },
    // in build: copiati in dist/pdfjs/
    generateBundle() {
      if (isSsrBuild) {
        return
      }

      PDFJS_FOLDERS.forEach((folder) => {
        readdirSync(resolve(PDFJS_DIR, folder))
          .filter((name) => !PDFJS_SKIP.test(name))
          .forEach((name) => {
            this.emitFile({
              type: 'asset',
              fileName: `pdfjs/${folder}/${name}`,
              source: readFileSync(resolve(PDFJS_DIR, folder, name)),
            })
          })
      })
    },
  }
}

export default defineConfig({
  plugins: [
    pdfjsAssets(),
    // transformAssetUrls: senza, i path relativi in <v-img src="..."> non
    // passerebbero da Vite e in build punterebbero a file inesistenti
    vue({ template: { transformAssetUrls } }),
    // importa solo i componenti Vuetify usati davvero (tree-shaking)
    vuetify({ autoImport: true }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  define: {
    __VUE_I18N_FULL_INSTALL__: true,
    __VUE_I18N_LEGACY_API__: false,
    __INTLIFY_PROD_DEVTOOLS__: false,
  },
  ssr: {
    // Vuetify importa i suoi CSS: in fase di generazione statica deve
    // passare da Vite, non essere caricato da Node cosi' com'e'
    noExternal: ['vuetify'],
  },
  build: {
    outDir: OUT_DIR,
    // pdf.js e' un modulo a parte (caricato solo nella pagina progetti) e
    // pesa da solo piu' del limite di default
    chunkSizeWarningLimit: 1500,
  },
  ssgOptions: {
    entry: 'src/main.js',
    // /about -> about/index.html: GitHub Pages serve le cartelle con
    // index.html in modo affidabile, con un redirect a /about/
    dirStyle: 'nested',
    beastiesOptions: false,
    includedRoutes: () => [...PAGES, '/404'],
    onFinished() {
      // GitHub Pages usa /404.html per le pagine che non esistono
      copyFileSync(resolve(OUT_DIR, '404/index.html'), resolve(OUT_DIR, '404.html'))
      writeSitemap()
    },
  },
})
