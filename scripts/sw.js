// Let existing tabs finish on their own version before retiring its cache.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          paths.map((path) => new Request(path, { cache: "reload" })),
        ),
      ),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("soan-p3-") && key !== version)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  const path = url.pathname === "/index.html" ? "/" : url.pathname;
  if (!paths.includes(path) || url.search) return;
  event.respondWith(
    caches
      .open(version)
      .then(async (cache) => (await cache.match(path)) || fetch(req)),
  );
});

// Inspect the controlling build, not a new worker still waiting to activate.
self.addEventListener("message", event => {
  if (event.data !== "check-offline" || !event.ports[0]) return;
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    const present = new Set((await cache.keys()).map(r => new URL(r.url).pathname));
    event.ports[0].postMessage({
      build: version.slice(-10),
      complete: paths.every(path => present.has(path)),
      scripts: paths.filter(path => path.endsWith(".js")),
    });
  })());
});
