/* Service worker do catálogo Mel Gamelas — instalação como app (PWA).
   Cache versionado: troque CACHE_NAME ao mudar os arquivos. */
"use strict";

var CACHE_NAME = "mel-gamelas-v4";

var CORE_ASSETS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/img/banner-identidade.jpg",
  "assets/img/mel-artesanal.jpg",
  "assets/img/mel-cremoso.jpg",
  "assets/img/mel-nozes-castanhas.jpg",
  "assets/img/mel-castanhas-inteiras.jpg",
  "assets/img/cera-abelha.jpg",
  "assets/img/caixinha-saches.jpg",
  "assets/img/mel-propolis.jpg",
  "assets/img/polen-abelha.jpg",
  "assets/img/potes-presente.jpg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) { return cache.addAll(CORE_ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // só arquivos do próprio site
  event.respondWith(
    caches.match(req).then(function (hit) {
      var rede = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copia = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copia); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || rede;
    })
  );
});
