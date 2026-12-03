// Service worker de Sillage : l'application reste utilisable hors connexion ou en réseau dégradé.
// Pages : réseau d'abord (3 s max), sinon copie en cache. Fichiers statiques : cache d'abord.
// /api/* n'est jamais mis en cache ici : l'appli a son propre repli (données figées).
const CACHE = 'sillage-v1'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(noms.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (e) => {
  if (e.data?.type !== 'precache') return
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(e.data.urls.filter((u) => !new URL(u).pathname.startsWith('/api/')).map((u) => c.add(u).catch(() => {})))))
})

const delai = (ms) => new Promise((_, rejet) => setTimeout(() => rejet(new Error('lent')), ms))

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return

  if (e.request.mode === 'navigate') {
    e.respondWith(
      Promise.race([fetch(e.request), delai(3000)])
        .then((r) => {
          const copie = r.clone()
          caches.open(CACHE).then((c) => c.put('/index.html', copie))
          return r
        })
        .catch(async () => (await caches.match('/index.html')) ?? Response.error()),
    )
    return
  }

  e.respondWith(
    // ignoreVary : les scripts « crossorigin » envoient un en-tête Origin que la copie précachée n'avait pas.
    caches.match(e.request, { ignoreVary: true }).then(
      (hit) =>
        hit ??
        fetch(e.request).then((r) => {
          if (r.ok) {
            const copie = r.clone()
            caches.open(CACHE).then((c) => c.put(e.request, copie))
          }
          return r
        }),
    ),
  )
})
