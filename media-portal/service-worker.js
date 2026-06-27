const CACHE_NAME = "mediaportal-shell-v26";
const SHELL_ASSETS = [
  "/",
  "/index.html",
  "/style.css?v=20260626-6",
  "/app.js?v=20260625-14",
  "/music.js?v=20260610-10",
  "/movie.js?v=20260625-9",
  "/radio.js?v=20260608-19",
  "/youtube.js?v=20260623-1",
  "/webtoon.js?v=20260625-14",
  "/tv-navigation.js",
  "/manifest.json?v=20260623-icon1",
  "/assets/mediaportal-icon-192.png?v=20260623-icon1",
  "/assets/mediaportal-icon-512.png?v=20260623-icon1"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (!response || response.status !== 200) return response;
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      });
    })
  );
});
