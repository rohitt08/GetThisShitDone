const CACHE_NAME = "unikit-local-v3";
const PRECACHE_URLS = [
  "/",
  "/images/",
  "/pdf/",
  "/data/",
  "/developer/",
  "/text/",
  "/design/",
  "/files/",
  "/utilities/",
  "/business/",
  "/social/",
  "/security/",
  "/media/",
  "/career/",
  "/settings/",
  "/favorites/",
  "/recent/",
  "/privacy/",
  "/contact/",
  "/offline/",
  "/pdf.worker.min.mjs",
  "/manifest.webmanifest",
  "/manifest.json",
  "/favicon.svg",
  "/favicon.ico",
  "/icon.svg",
  "/logo.svg",
  "/apple-touch-icon.png",
  "/icon-192.png",
  "/icon-512.png",
];

const STATIC_ASSET_PATHS = new Set([
  "/pdf.worker.min.mjs",
  "/manifest.webmanifest",
  "/manifest.json",
  "/favicon.svg",
  "/favicon.ico",
  "/icon.svg",
  "/logo.svg",
  "/apple-touch-icon.png",
  "/icon-192.png",
  "/icon-512.png",
  "/og.png",
]);

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled(
        PRECACHE_URLS.map((url) =>
          cache.add(url).catch(() => undefined)
        )
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  // Strictly pass through external origins (e.g. user-initiated http-client requests).
  if (url.origin !== self.location.origin) return;

  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    STATIC_ASSET_PATHS.has(url.pathname);

  if (isStaticAsset) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      })()
    );
    return;
  }

  if (url.pathname.endsWith(".txt") || url.searchParams.has("_rsc")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const networkResponse = await fetch(request);
          if (networkResponse.ok) {
            await cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const cached = await cache.match(request);
          return cached ?? Response.error();
        }
      })()
    );
    return;
  }

  if (request.mode === "navigate" || request.headers.get("accept")?.includes("text/html")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request, { ignoreSearch: true });
        try {
          const networkResponse = await fetch(request);
          if (networkResponse.ok) {
            await cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          if (cached) return cached;
          const offlinePage = await cache.match("/offline/");
          if (offlinePage) return offlinePage;
          return new Response("Offline", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }
      })()
    );
  }
});
