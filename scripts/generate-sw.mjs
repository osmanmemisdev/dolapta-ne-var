import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = fileURLToPath(new URL('..', import.meta.url))
const distDirectory = join(projectRoot, 'dist')
const html = await readFile(join(distDirectory, 'index.html'), 'utf8')
const entryAssets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"#]+)"/g)].map((match) => match[1])
const publicAssets = []

for (const folder of ['assets', 'images', 'fonts']) {
  const entries = await readdir(join(distDirectory, folder), { withFileTypes: true })
  for (const entry of entries) {
    if (!entry.isFile()) continue
    if (folder === 'assets' && !/\.(?:js|css|woff2|png|svg|jpg|webp)$/i.test(entry.name)) continue
    if (folder === 'fonts' && !entry.name.endsWith('.woff2')) continue
    if (folder === 'images' && !/\.(?:avif|jpe?g|png|svg|webp)$/i.test(entry.name)) continue
    publicAssets.push(posix.join('/', folder, entry.name))
  }
}

const precacheAssets = [...new Set([
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons.svg',
  ...entryAssets,
  ...publicAssets,
])].sort()

if (entryAssets.length < 2) {
  throw new Error('Vite output did not contain the expected JavaScript and CSS entry assets.')
}

const serviceWorkerPath = join(distDirectory, 'sw.js')
const serviceWorker = await readFile(serviceWorkerPath, 'utf8')
const marker = 'const PRECACHE_ASSETS = []'
if (!serviceWorker.includes(marker)) {
  throw new Error('The service worker precache marker was not found.')
}

await writeFile(
  serviceWorkerPath,
  serviceWorker.replace(marker, `const PRECACHE_ASSETS = ${JSON.stringify(precacheAssets, null, 2)}`),
)

console.log(`Prepared service worker precache with ${precacheAssets.length} same-origin assets.`)
