// Auditoría de campo · APSAVET — guarda la app en el celular para que abra sin señal.
// Abre al instante desde la copia guardada y, si hay señal, baja la versión nueva en segundo plano
// (se ve la próxima vez que se abre). Los datos van al servidor de Google siempre por la red.
const CACHE = "auditoria-v1";
const ARCHIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  const esPagina = req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("/index.html");
  const clave = esPagina ? "./index.html" : req;
  const deRed = fetch(req, { cache: "no-store" }).then(r => {
    if (r && r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(clave, copia)); }
    return r;
  });
  e.respondWith(caches.match(clave, { ignoreSearch: true }).then(guardada => {
    if (guardada) { deRed.catch(() => {}); return guardada; }
    return deRed.catch(() => caches.match("./index.html"));
  }));
});
