// The production build prepends version and assets. Never store personal URLs or API responses.
const prefix = 'wrapped-offline-'
const currentPrefix = prefix + 'v2-'
const cacheName = currentPrefix + version
const files = new Set(assets)

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    try {
      await cache.addAll(assets.map(path => new Request(path, { cache: 'reload' })))
    } catch (error) {
      await caches.delete(cacheName)
      throw error
    }
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    const obsolete = names.filter(name => name.startsWith(prefix) && name !== cacheName)
    await self.clients.claim()
    // Pre-v2 pages don't listen for controllerchange. Migrate those tabs once.
    if (obsolete.some(name => !name.startsWith(currentPrefix))) {
      const windows = await self.clients.matchAll({ type: 'window' })
      for (const client of windows) {
        const { pathname } = new URL(client.url)
        if (client.navigate && (pathname === '/' || pathname === '/index.html')) {
          // Navigation can only finish once this activation has completed.
          client.navigate(client.url).catch(() => {})
        }
      }
    }
    await Promise.all(obsolete.map(name => caches.delete(name)))
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  const path = url.pathname === '/' ? '/index.html' : url.pathname
  if (!files.has(path)) return
  event.respondWith(caches.open(cacheName).then(cache => cache.match(path))
    .then(hit => hit || fetch(request)))
})
