const CACHE_NAME = 'dolapta-ne-var-v5'
const PRECACHE_ASSETS = []
const CACHEABLE_ROOT_ASSETS = new Set(['/manifest.webmanifest', '/favicon.svg', '/icons.svg'])
const CACHEABLE_PREFIXES = ['/assets/', '/images/', '/fonts/']

function isCacheableAsset(pathname) {
  return CACHEABLE_ROOT_ASSETS.has(pathname) || CACHEABLE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

function mayStore(response) {
  if (!response.ok || response.type !== 'basic') return false
  const cacheControl = response.headers.get('cache-control')?.toLowerCase() ?? ''
  return !/\b(no-store|no-cache|private)\b/.test(cacheControl)
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith('dolapta-ne-var-') && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    if (url.pathname !== '/' && url.pathname !== '/index.html') return
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (mayStore(response)) {
            const copy = response.clone()
            void caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy))
          }
          return response
        })
        .catch(async () => (await caches.match('/index.html')) ?? (await caches.match('/'))),
    )
    return
  }

  if (!isCacheableAsset(url.pathname)) return

  event.respondWith(
    caches.match(request, { ignoreVary: true }).then(async (cached) => {
      if (url.pathname.startsWith('/assets/') && cached) return cached

      try {
        const response = await fetch(request)
        if (mayStore(response)) {
          const copy = response.clone()
          void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
        }
        if (!response.ok && cached) return cached
        return response
      } catch (error) {
        if (cached) return cached
        throw error
      }
    }),
  )
})
