import projectsData from './projects.json'

// Loghi e screenshot sono nomi di file in projects.json: qui diventano URL
// gestiti da Vite (con hash, ottimizzati in build).
const logos = import.meta.glob('../assets/projects_logos/*', { eager: true, import: 'default' })
const screenshots = import.meta.glob('../assets/projects_screen/*', { eager: true, import: 'default' })

function assetUrl(files, folder, name) {
  return files[`../assets/${folder}/${name}`]
}

export const projects = projectsData.map((project) => ({
  ...project,
  logoUrl: assetUrl(logos, 'projects_logos', project.logo_file),
  screenshotUrls: project.screenshots.map((name) => assetUrl(screenshots, 'projects_screen', name)),
  // i PDF stanno in public/projects_pdf: vengono pubblicati cosi' come sono
  // il video sta in public/projects_video: stesso criterio dei PDF
  videoUrl: project.video ? `${import.meta.env.BASE_URL}projects_video/${project.video}` : null,
  pdfUrl: project.pdf ? `${import.meta.env.BASE_URL}projects_pdf/${project.pdf}` : null,
}))

export function findProject(id) {
  return projects.find((project) => project.id === id)
}

export function isGitlab(url) {
  return url.includes('gitlab.com')
}
