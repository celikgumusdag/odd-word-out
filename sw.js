// Network first, so updates arrive at once; the cache is only for offline play
const CACHE = "oww-v4";
const ASSETS = [
  "./",
  "./index.html",
  "./app.js",
  "./manifest.webmanifest",
  "./logo.png",
  "./favicon.ico",
  "./icons/favicon-32.png",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./icons/og-image.png",
  "./styles/base.css",
  "./styles/screens/welcome.css",
  "./styles/screens/player-selector.css",
  "./styles/screens/manage-word-bank.css",
  "./styles/screens/word-selector.css",
  "./styles/screens/word-reveal.css",
  "./styles/screens/discuss-vote.css",
  "./styles/screens/result.css",
  "./js/GameApp.js",
  "./js/GameState.js",
  "./js/Screen.js",
  "./js/AudioManager.js",
  "./js/screens/WelcomeScreen.js",
  "./js/screens/PlayerSelectorScreen.js",
  "./js/screens/ManageWordBankScreen.js",
  "./js/screens/WordSelectorScreen.js",
  "./js/screens/WordRevealScreen.js",
  "./js/screens/DiscussVoteScreen.js",
  "./js/screens/ResultScreen.js",
  "./pages/welcome.html",
  "./pages/player-selector.html",
  "./pages/manage-word-bank.html",
  "./pages/word-selector.html",
  "./pages/word-reveal.html",
  "./pages/discuss-vote.html",
  "./pages/result.html"
];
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
  }).catch(() => caches.match(request, { ignoreSearch: true })));
});
