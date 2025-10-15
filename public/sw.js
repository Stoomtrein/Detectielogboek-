// Minimal SW (no caching by default). Customize if you want caching.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.pathname === '/login') return; // never cache login
  // Add caching logic here if desired.
});
