// Network first, so updates arrive at once; the cache is only for offline play.
// The build fills in the cache name and the list of files (see vite.config.ts).
const CACHE = "__CACHE__";
const ASSETS = self.__ASSETS__;
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(Promise.all([
  self.clients.claim(),
  caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith("oww-") && key !== CACHE)
    .map(key => caches.delete(key))))
])));
self.addEventListener("fetch", e => {
  const { request } = e;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(request, { cache: "no-cache" }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(request, copy)); }
    return res;
  }).catch(() => caches.match(request, { ignoreSearch: true, ignoreVary: true })));
});
