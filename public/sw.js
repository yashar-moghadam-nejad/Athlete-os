const CACHE = "athlete-os-offline-v1";
const OFFLINE = "/pwa/offline-v1.html";

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const request = new Request(OFFLINE, { credentials: "omit", cache: "reload", redirect: "error" });
    const response = await fetch(request);
    if (!response.ok || new URL(response.url).pathname !== OFFLINE ||
        !response.headers.get("content-type")?.startsWith("text/html")) {
      throw new Error("Offline shell unavailable");
    }
    const cache = await caches.open(CACHE);
    await cache.put(OFFLINE, response);
  })());
});

self.addEventListener("message", event => {
  if (event.data === "activate-update") event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(key =>
      key.startsWith("athlete-os-offline-") && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/") || url.pathname.includes("/fit/")) return;
  // Account pages always come from the network. The only persisted response is the public offline shell.
  event.respondWith(fetch(request, { cache: "no-store" }).catch(async () =>
    (await (await caches.open(CACHE)).match(OFFLINE)) ?? Response.error()));
});
