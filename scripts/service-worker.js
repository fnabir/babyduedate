/* Generated as public/sw.js after the production build. */
const CACHE_NAME = __CACHE_NAME__;
const PRECACHE_URLS = __PRECACHE_URLS__;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: "reload" }))),
    ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith("baby-due-date-") && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate" && url.pathname === "/") {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch {
        return (await caches.open(CACHE_NAME)).match("/");
      }
    })());
    return;
  }

  // Next's image optimizer may request a size that was never used online.
  // The original local baby-size image is included in the precache.
  if (url.pathname === "/_next/image") {
    const original = url.searchParams.get("url");
    if (original && original.startsWith("/icons/") && PRECACHE_URLS.includes(original)) {
      event.respondWith((async () =>
        (await (await caches.open(CACHE_NAME)).match(original)) || fetch(request)
      )());
    }
    return;
  }

  if (PRECACHE_URLS.includes(url.pathname) && !url.search && url.pathname !== "/") {
    event.respondWith((async () =>
      (await (await caches.open(CACHE_NAME)).match(url.pathname)) || fetch(request)
    )());
  }
});
