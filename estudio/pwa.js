// Modo app (iPhone/iPad/navegador): fornece o que o ambiente do Claude oferece no artefato.
// Se o estúdio estiver rodando dentro do Claude, este arquivo não faz nada.
(function () {
  if (window.claude) return;
  var BD = "persin-studio", ST = "fotos";
  function abre() {
    return new Promise(function (ok, no) {
      var r = indexedDB.open(BD, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(ST); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); };
    });
  }
  function tx(modo, fn) {
    return abre().then(function (db) {
      return new Promise(function (ok, no) {
        var t = db.transaction(ST, modo), req = fn(t.objectStore(ST));
        t.oncomplete = function () { ok(req && req.result); }; t.onerror = function () { no(t.error); };
      });
    });
  }
  var assets = {
    upload: function (arq) {
      var id = "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      return tx("readwrite", function (s) { return s.put(arq, id); }).then(function () { return { id: id, url: "_foto/" + id }; });
    },
    delete: function (id) { return tx("readwrite", function (s) { return s.delete(id); }); }
  };
  function nomeTipo(n) { return /\.zip$/i.test(n) ? "application/zip" : /\.jpe?g$/i.test(n) ? "image/jpeg" : "image/png"; }
  function baixaLink(arq) {
    var u = URL.createObjectURL(arq), a = document.createElement("a");
    a.href = u; a.download = arq.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }
  async function entrega(arqs) {
    if (navigator.canShare && navigator.canShare({ files: arqs })) {
      try { await navigator.share({ files: arqs }); return; }
      catch (e) { if (e && e.name === "AbortError") { var d = new Error("declined"); d.code = "declined"; throw d; } }
    }
    arqs.forEach(baixaLink);
  }
  var downloads = {
    save: function (o) { return entrega([new File([o.data], o.filename, { type: o.data.type || nomeTipo(o.filename) })]); },
    saveMany: function (lista) { return entrega(lista.map(function (o) { return new File([o.data], o.filename, { type: o.data.type || nomeTipo(o.filename) }); })); }
  };
  window.claude = {
    use: function (nome) {
      if (nome === "assets") return Promise.resolve(assets);
      if (nome === "downloads") return Promise.resolve(downloads);
      return Promise.reject(new Error("indisponível"));
    }
  };
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js"); });
})();
