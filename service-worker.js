// Minimal service worker: just enough to satisfy Android's "installable PWA"
// requirement (Chrome requires a registered service worker with a fetch
// handler before it will show the install prompt / add-to-home-screen banner).
// It caches the app shell so the page still loads if the connection drops
// briefly, but it does NOT try to work fully offline, since check-in needs
// live camera, GPS, and a network call to Google Sheets anyway.

const CACHE_NAME = "attendance-app-v1";
const APP_SHELL = [
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // Network-first for everything (this app needs live data), falling back
  // to cache only if the network request fails.
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
