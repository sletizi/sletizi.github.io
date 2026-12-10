import Home from './views/Home.vue'

// Le pagine secondarie si caricano on demand: tengono fuori dal bundle
// iniziale il codice della timeline, della sfera dei tag e dei progetti.
const About = () => import('./views/About.vue')
const Projects = () => import('./views/Projects.vue')
const NotFound = () => import('./views/NotFound.vue')

export const routes = [
  {
    path: '/',
    name: 'home',
    component: Home,
  },
  {
    path: '/about',
    name: 'about',
    component: About,
  },
  {
    // /projects mostra il primo progetto, /projects/<id> quello indicato
    path: '/projects/:id?',
    name: 'projects',
    component: Projects,
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFound,
  },
]

export function scrollBehavior(to, from, savedPosition) {
  if (savedPosition) {
    return savedPosition
  }

  if (to.hash) {
    return { el: to.hash, behavior: 'smooth' }
  }

  // Cambiare progetto dalle tab non deve far saltare la pagina in cima
  if (to.name === 'projects' && from.name === 'projects') {
    return false
  }

  return { top: 0 }
}
