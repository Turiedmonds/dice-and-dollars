const prefix = "dice-dollars-" + self.registration.scope + "-";
const cacheName = prefix + "066fc-r2";
const shell = ["./property-scenes-north.webp?v=68","./property-scenes-central.webp?v=68","./property-scenes-south.webp?v=68","./board-economy.webp?v=51", "./cpu-player.mjs?v=2", "./", "./index.html", "./manifest.webmanifest", "./icon.svg?v=4", "./apple-touch-icon.png?v=4", "./icon-192.png?v=4", "./icon-512.png?v=4"];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) =>
        c.addAll(shell.map((path) => new Request(path, { cache: "reload" }))),
      ),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(prefix) && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("message", (e) => { if (e.data === "SKIP_WAITING") e.waitUntil(self.skipWaiting()); });
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    !url.href.startsWith(self.registration.scope)
  )
    return;
  const path =
    "./" + url.pathname.slice(new URL(self.registration.scope).pathname.length);
  const key = shell.includes(path) ? path : path + url.search;
  if (e.request.mode === "navigate" || path === "./index.html" || path === "./") {
    e.respondWith((async () => {
      const c = await caches.open(cacheName);
      try { const response = await fetch(e.request, {cache:"no-store"}); if(response.ok) { await c.put("./index.html", response.clone()); return response; } return response; }
      catch { return (await c.match("./index.html")) || (await c.match("./")) || Response.error(); }
    })()); return;
  }
  if (!shell.includes(key)) return;
  e.respondWith(
    caches
      .open(cacheName)
      .then(async (c) => (await c.match(key)) || fetch(e.request)),
  );
});
