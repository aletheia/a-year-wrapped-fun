// The production build prepends version and assets. Never store personal URLs or API responses.
const prefix = 'wrapped-offline-'
const cacheName = prefix + version
const files = new Set(assets)

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(assets.map(path => new Request(path, { cache: 'reload' })))
  ))
})

// Wait for old tabs to close before retiring their hashed assets.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)))
    await self.clients.claim()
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
