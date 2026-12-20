var V = "persin-v1", BASE = ["./", "index.html", "app.css", "app.js", "pwa.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png",
  "img/logo-branco.png", "img/logo-preto.png", "fonts/manrope-regular.ttf", "fonts/manrope-medium.ttf", "fonts/manrope-semibold.ttf", "fonts/manrope-bold.ttf", "fonts/manrope-extrabold.ttf", "fonts/relationship.ttf"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(BASE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function foto(id) {
  return new Promise(function (ok) {
    var r = indexedDB.open("persin-studio", 1);
    r.onupgradeneeded = function () { r.result.createObjectStore("fotos"); };
    r.onerror = function () { ok(new Response("", { status: 500 })); };
    r.onsuccess = function () {
      var g = r.result.transaction("fotos").objectStore("fotos").get(id);
      g.onsuccess = function () { ok(g.result ? new Response(g.result, { headers: { "Content-Type": g.result.type || "image/jpeg" } }) : new Response("", { status: 404 })); };
      g.onerror = function () { ok(new Response("", { status: 500 })); };
    };
  });
}
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  var m = u.pathname.match(/\/_foto\/([^/]+)$/);
  if (m) { e.respondWith(foto(decodeURIComponent(m[1]))); return; }
  // rede primeiro (pega atualizações); sem rede, usa o que está guardado
  e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(V).then(function (ch) { ch.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
