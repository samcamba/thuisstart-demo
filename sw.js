// Thuisstart service worker: lets the app open fast and show the last screen on a bad connection.
// Data is not cached here (it lives in the app's own storage). Bump VERSION after each release.
const VERSION = 'thuisstart-v1'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(['./', './index.html', './favicon.svg', './manifest.webmanifest'])))
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))))
  self.clients.claim()
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
  if (req.mode === 'navigate') {
    // Page: try the network first (newest version), fall back to the saved copy.
    e.respondWith(fetch(req).catch(() => caches.match('./index.html')))
    return
  }
  // Scripts, styles, fonts, icons: saved copy first, then network (and save it).
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)) }
      return res
    })),
  )
})
