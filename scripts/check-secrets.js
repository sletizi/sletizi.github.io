import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

// Cerca segreti nei file che finiscono nel repository: quelli tracciati da
// git piu' quelli nuovi non ancora aggiunti, esclusi gli ignorati
// (.gitignore). Cosi' node_modules, dist e la configurazione locale non
// vengono letti.

const repoRoot = process.cwd()

const binaryExtensions = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.svg',
  '.ico',
  '.pdf',
  '.webp',
  '.mp4',
  '.mov',
  '.zip',
  '.woff',
  '.woff2',
])

const detectors = [
  {
    name: 'Private key material',
    regex: /-----BEGIN (?:RSA |DSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/,
  },
  {
    name: 'GitHub token',
    regex: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/,
  },
  {
    name: 'Slack token',
    regex: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/,
  },
  {
    name: 'AWS access key',
    regex: /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  },
  {
    name: 'Generic secret assignment',
    regex: /\b(?:api[_-]?key|secret|token|password|client[_-]?secret)\b\s*[:=]\s*['"][^'"\r\n]{8,}['"]/i,
  },
]

function repositoryFiles() {
  const output = execFileSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
    { cwd: repoRoot, encoding: 'utf8' },
  )

  return output
    .split('\0')
    .filter(Boolean)
    .filter((file) => !binaryExtensions.has(path.extname(file).toLowerCase()))
}

function scanFile(filePath) {
  const absolutePath = path.join(repoRoot, filePath)

  // un file cancellato ma non ancora committato resta nell'indice di git
  if (!existsSync(absolutePath)) {
    return []
  }

  const content = readFileSync(absolutePath, 'utf8')
  const matches = []

  content.split(/\r?\n/).forEach((line, index) => {
    detectors.forEach(({ name, regex }) => {
      if (regex.test(line)) {
        matches.push({ detector: name, filePath, line: index + 1 })
      }
    })
  })

  return matches
}

const files = repositoryFiles()
const findings = files.flatMap(scanFile)

if (findings.length > 0) {
  console.error('Potential secrets detected:')
  findings.forEach(({ detector, filePath, line }) => {
    console.error(`- ${filePath}:${line} (${detector})`)
  })
  process.exit(1)
}

console.log(`No secrets detected in ${files.length} repository text files.`)
