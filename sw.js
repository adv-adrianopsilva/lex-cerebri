// Service worker do Lex Aferição — cache-first p/ funcionar OFFLINE após o 1º acesso.
// Trocar CACHE (versão) a cada deploy para forçar atualização.
const CACHE = "lex-afericao-v202607151828";
const ASSETS = ["./", "./index.html", "./manifest.json",
                "./icons/icon-180.png", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;                 // não intercepta beacons/POST
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request)
      .then(resp => {
        if (resp.ok && new URL(e.request.url).origin === self.location.origin) {
          const cp = resp.clone(); caches.open(CACHE).then(c => c.put(e.request, cp));
        }
        return resp;
      })
      .catch(() => caches.match("./index.html")))         // offline: cai no app-shell
  );
});
