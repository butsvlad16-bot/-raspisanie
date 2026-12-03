const scope = self.registration.scope;
const prefix = "study-timetable:" + scope + ":";
const cacheName = prefix + "0.2.0";
const assetNames = ["index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
const assets = assetNames.map(name => new URL(name, scope).href);
const indexUrl = assets[0];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map(url => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const canonical = url.origin + url.pathname;
  const navigation = request.mode === "navigate" && (canonical === scope || canonical === indexUrl);
  if (!navigation && !assets.includes(canonical)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const response = await cache.match(navigation ? indexUrl : canonical);
    return response ?? fetch(request);
  })());
});
