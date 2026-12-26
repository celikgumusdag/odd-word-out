// Network first, so updates arrive at once; the cache is only for offline play.
// The build compiles this file to sw.js and fills in the two constants below.
declare const __CACHE__: string;
declare const __ASSETS__: string[];

const worker = self as unknown as ServiceWorkerGlobalScope;

worker.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(__CACHE__)
      .then((cache) => cache.addAll(__ASSETS__))
      .then(() => worker.skipWaiting()),
  );
});

worker.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([worker.clients.claim(), removeOldCaches()]));
});

worker.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(worker.registration.scope)) return;
  event.respondWith(networkFirst(request));
});

async function removeOldCaches(): Promise<void> {
  const keys = await caches.keys();
  const old = keys.filter((key) => key.startsWith('oww-') && key !== __CACHE__);
  await Promise.all(old.map((key) => caches.delete(key)));
}

async function networkFirst(request: Request): Promise<Response> {
  try {
    const response = await fetch(request, { cache: 'no-cache' });
    if (response.ok) {
      const copy = response.clone();
      void caches.open(__CACHE__).then((cache) => cache.put(request, copy));
    }
    return response;
  } catch {
    const cached = await caches.match(request, { ignoreSearch: true, ignoreVary: true });
    return cached ?? Response.error();
  }
}
