// Offline support for Tsjel.
// Strategy: pages are network-first (so updates arrive), everything else cache-first.
const CACHE = "tsjel-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "./index.html", "./manifest.webmanifest", "./icon-192.png"])));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            const html = res.clone();
            event.waitUntil(caches.open(CACHE).then((c) => c.put("./index.html", copy)).then(() => html.text()).then(pruneOldAssets).catch(() => {}));
          }
          return res;
        })
        .catch(() => caches.match("./index.html")),
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});

/**
 * Every update gets new file names in assets/, and the old ones would stay on the phone forever.
 * Keep only the files the new page uses (its JS/CSS, and the fonts its CSS points to).
 * If anything is unclear (a CSS file not cached yet), delete nothing.
 */
async function pruneOldAssets(html) {
  const names = (text) => new Set((text.match(/assets\/[^"')\s?#]+/g) || []).map((p) => p.slice("assets/".length)));
  const keep = names(html);
  if (keep.size === 0) return;
  const cache = await caches.open(CACHE);
  const keys = await cache.keys();
  const byName = new Map(keys.filter((k) => new URL(k.url).pathname.includes("/assets/")).map((k) => [new URL(k.url).pathname.split("/assets/").pop(), k]));
  for (const css of [...keep].filter((n) => n.endsWith(".css"))) {
    const hit = byName.get(css) && (await cache.match(byName.get(css)));
    if (!hit) return; // new CSS not cached yet: can't tell which fonts it needs
    for (const n of names((await hit.text()).replace(/url\(\.?\/?/g, "url(assets/"))) keep.add(n);
  }
  await Promise.all([...byName].filter(([n]) => !keep.has(n)).map(([, k]) => cache.delete(k)));
}
