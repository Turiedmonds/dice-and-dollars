const prefix = "dice-dollars-" + self.registration.scope + "-";
const cacheName = prefix + "066e1-r4";
const shell = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg?v=4", "./apple-touch-icon.png?v=4", "./icon-192.png?v=4", "./icon-512.png?v=4"];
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
  if (!shell.includes(key)) return;
  e.respondWith(
    caches
      .open(cacheName)
      .then(async (c) => (await c.match(key)) || fetch(e.request)),
  );
});
