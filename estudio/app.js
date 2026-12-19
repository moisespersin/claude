/* Estúdio de conteúdos — @moisespersin */
"use strict";

// ---------- constantes da identidade ----------
var COR = { g900: "#1F2228", g700: "#454953", g500: "#9198A0", g300: "#C7CDD3", g100: "#EDF0F0" };
var PALETA_TEXTO = [["#EDF0F0", "Branco gelo"], ["#C7CDD3", "Cinza azulado"], ["#9198A0", "Cinza médio"], ["#454953", "Grafite claro"], ["#1F2228", "Grafite"]];
var DIM = { feed: { w: 1080, h: 1350 }, story: { w: 1080, h: 1920 } };
var ESC = {
  feed: { titulo: 96, corpo: 34, rel: 290, tituloRel: 64, ass: 26, margem: 86, topo: 86, base: 86 },
  story: { titulo: 110, corpo: 38, rel: 330, tituloRel: 72, ass: 28, margem: 86, topo: 250, base: 340 }
};
var POS = ["topo", "centro", "baixo"];
var EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{2190}-\u{21FF}\u{2300}-\u{23FF}]/gu;

var REGRAS_IDENTIDADE = [
  "Voce escreve e monta pecas para o Dr. Moises Persin (@moisespersin), harmonizador facial em Mossoro, Natal e Assu.",
  "Tom: primeira pessoa, intimo, bem-humorado, direto. Tudo em minusculas, linhas curtas, uma ideia por linha. Nomeie o medo do paciente e depois acalme. Colchetes como assinatura de estilo ([review], [detalhes], re[conhecer]). Feche com um convite suave e conversado. Nunca urgencia, escassez nem promessa de perfeicao. Frase-mae: valorizo sua singularidade em obras de face [arte]. Se uma frase curta resolve, nao explique.",
  "Regras fixas de carrossel: NUNCA emoji (nem nos cards, nem na legenda). @moisespersin so na capa e no fechamento (campo assinatura). Sem rotulo ou nome acima do titulo principal. Titulo curto (ate ~6 palavras por linha, ate 4 linhas). Destaque de palavra com **negrito** (pesos Regular e Bold). Palavra em Relationship (campo rel) so em algumas pecas e vira o grande destaque.",
  "Estrutura: capa, depois 2 a 5 laminas de conteudo alternando fundo escuro e claro, depois fechamento com pergunta suave e logo. Fundos: escuro, claro ou foto. Posicao do bloco de texto varia entre laminas (pos: topo|centro|baixo, lado: esq|dir)."
].join("\n");

// ---------- estado ----------
var S = {
  secao: "carrosseis",
  projetos: [],
  atual: null, // id do projeto
  idx: 0, // lâmina selecionada
  textos: [],
  fotos: [],
  textoSel: null,
  filtroTexto: "todos",
  guias: false,
  campo: null,
  sel: "bloco",
  brief: { tipo: "feed", tema: "", base: "", n: "auto", estilo: "regular-bold", legenda: true, fotos: true, gerando: false, msg: "" },
  selFotos: {},
  chat: [],
  ocupado: false
};
var cap = { db: null, assets: null, sample: null, downloads: null };
var imgCache = {}; // url -> HTMLImageElement
var logos = {};
var estadoSalvo = "";
var timers = {};

function $(id) { return document.getElementById(id); }
function uid(p) { return p + Math.random().toString(36).slice(2, 9); }
function limpaEmoji(t) { return String(t == null ? "" : t).replace(EMOJI_RE, "").replace(/[ \t]+\n/g, "\n"); }
function toast(msg) {
  var t = $("toast"); t.textContent = msg; t.classList.add("ativo");
  clearTimeout(timers.toast); timers.toast = setTimeout(function () { t.classList.remove("ativo"); }, 3200);
}
function setStatus(t) { $("status").textContent = t; }

// ---------- modelo ----------
function novaLamina(o) {
  var l = {
    id: uid("l"), tipo: "conteudo", fundo: "escuro", titulo: "", subtitulo: "", rel: "",
    pos: "baixo", lado: "esq", esfModo: "auto", esf: 0.25, assinatura: false, logo: false,
    foto: null, align: "esq", valign: "topo", bw: null, bh: null, bx: null, by: null, bscale: 1, lx: null, ly: null, lscale: 1
  };
  if (o) Object.keys(o).forEach(function (k) { l[k] = o[k]; });
  return l;
}
function novoProjeto(formato, nome, lams) {
  return {
    id: uid("p"), nome: nome || "Novo projeto", formato: formato || "feed", estilo: "regular-bold",
    slides: lams || [novaLamina({ tipo: "capa", fundo: "escuro", titulo: "titulo da **capa**", assinatura: true, pos: "baixo", lado: "esq" })],
    criado: Date.now(), atualizado: Date.now()
  };
}
function projetoExemplo() {
  var p = novoProjeto("feed", "Exemplo: medo de bico de pato", [
    novaLamina({ tipo: "capa", fundo: "escuro", titulo: "medo de **bico de pato**?", subtitulo: "vamos conversar sobre isso.", assinatura: true, pos: "baixo", lado: "esq" }),
    novaLamina({ fundo: "claro", titulo: "o medo é\nde **ficar artificial**", subtitulo: "e eu entendo. ninguém quer sair do consultório sem se reconhecer.", pos: "centro", lado: "esq" }),
    novaLamina({ fundo: "escuro", titulo: "bico de pato\nnão é **dose**", subtitulo: "é falta de **critério**. o resultado vem do planejamento, não do volume.", pos: "topo", lado: "dir" }),
    novaLamina({ fundo: "claro", titulo: "re[conhecer]", subtitulo: "o objetivo é você continuar sendo você, só que mais descansada.", pos: "baixo", lado: "dir" }),
    novaLamina({ tipo: "fechamento", fundo: "escuro", titulo: "quer conversar sobre o\nseu **caso**?", subtitulo: "me chama no direct, sem pressa.", assinatura: true, logo: true, pos: "centro", lado: "esq" })
  ]);
  return p;
}
function atual() { return S.projetos.find(function (p) { return p.id === S.atual; }) || null; }
function lamina() { var p = atual(); return p ? p.slides[S.idx] : null; }
function toqueProjeto() { var p = atual(); if (p) p.atualizado = Date.now(); agendaSalvar("projeto", p); }

// ---------- persistência (db com reserva em localStorage) ----------
function lsKey(c) { return "estudio:" + c; }
function lsLer(c) { try { return JSON.parse(localStorage.getItem(lsKey(c)) || "[]"); } catch (e) { return []; } }
function lsGravar(c, arr) { try { localStorage.setItem(lsKey(c), JSON.stringify(arr)); } catch (e) { /* sem espaço */ } }

function agendaSalvar(tipo, obj) {
  if (!obj) return;
  setStatus("salvando");
  var chave = tipo + ":" + obj.id;
  clearTimeout(timers[chave]);
  timers[chave] = setTimeout(function () { salvarAgora(tipo, obj); }, 600);
}
function colecao(tipo) { return tipo === "projeto" ? "projetos" : tipo === "texto" ? "textos" : "fotos"; }
async function salvarAgora(tipo, obj) {
  var c = colecao(tipo);
  var lista = tipo === "projeto" ? S.projetos : tipo === "texto" ? S.textos : S.fotos;
  lsGravar(c, lista);
  if (cap.db) {
    try {
      var copia = JSON.parse(JSON.stringify(obj));
      await cap.db.doc("estudio/" + c + "/itens/" + obj.id).set(copia);
      setStatus("salvo");
      return;
    } catch (e) { setStatus("salvo neste navegador"); return; }
  }
  setStatus("salvo neste navegador");
}
async function apagarRegistro(tipo, id) {
  var c = colecao(tipo);
  var lista = tipo === "projeto" ? S.projetos : tipo === "texto" ? S.textos : S.fotos;
  lsGravar(c, lista);
  if (cap.db) { try { await cap.db.doc("estudio/" + c + "/itens/" + id).delete(); } catch (e) { /* ignora */ } }
}
async function carregarDb(c) {
  if (!cap.db) return null;
  try {
    var snap = await cap.db.collection("estudio/" + c + "/itens").get();
    if (snap.metadata && snap.metadata.fromCache && !snap.docs.length) return null;
    return snap.docs.map(function (d) { return d.data(); }).map(function (d) { return JSON.parse(JSON.stringify(d)); });
  } catch (e) { return null; }
}

// ---------- texto: runs com **negrito** ----------
function parseRuns(txt, estilo) {
  // devolve array de linhas; cada linha = array de {t, b}
  var linhas = String(txt || "").split("\n");
  return linhas.map(function (ln) {
    var partes = ln.split("**"), runs = [];
    partes.forEach(function (p, i) { if (p !== "") runs.push({ t: p, b: estilo === "bold" ? true : i % 2 === 1 }); });
    return runs;
  });
}
function fonte(b, size) { return (b ? 700 : 400) + " " + size + "px Manrope, sans-serif"; }
var TP_PAD = { titulo: { lh: 0.90, tr: -0.02 }, subtitulo: { lh: 1.32, tr: -0.02 } };
function tpDe(s, id) {
  var o = (s && s.tp && s.tp[id]) || {}, d = TP_PAD[id] || TP_PAD.titulo;
  return { lh: o.lh == null ? d.lh : o.lh, tr: o.tr == null ? d.tr : o.tr };
}
function setTrack(ctx, size, tr) { if ("letterSpacing" in ctx) ctx.letterSpacing = ((tr == null ? -0.02 : tr) * size) + "px"; }
function resetTrack(ctx) { if ("letterSpacing" in ctx) ctx.letterSpacing = "0px"; }

// quebra linhas respeitando largura máxima; devolve linhas de "palavras" {t,b,w}
function quebra(ctx, linhasRuns, size, maxW, tr) {
  var out = [], estouro = false;
  setTrack(ctx, size, tr);
  linhasRuns.forEach(function (runs) {
    var palavras = [];
    runs.forEach(function (r) {
      ctx.font = fonte(r.b, size);
      var partes = r.t.split(/(\s+)/);
      partes.forEach(function (p) {
        if (p === "") return;
        palavras.push({ t: p, b: r.b, w: ctx.measureText(p).width, esp: /^\s+$/.test(p) });
      });
    });
    var atualL = [], larg = 0;
    function fecha() {
      while (atualL.length && atualL[atualL.length - 1].esp) { larg -= atualL[atualL.length - 1].w; atualL.pop(); }
      out.push({ ws: atualL, w: larg }); atualL = []; larg = 0;
    }
    palavras.forEach(function (w) {
      if (w.esp) { if (atualL.length) { atualL.push(w); larg += w.w; } return; }
      if (w.w > maxW) estouro = true;
      if (larg + w.w > maxW && atualL.length) fecha();
      atualL.push(w); larg += w.w;
    });
    if (atualL.length || !runs.length) fecha();
  });
  resetTrack(ctx);
  return { linhas: out, estouro: estouro };
}

// ---------- layout: elementos separados (rel, titulo, subtitulo, assinatura) ----------
var ORDEM = ["rel", "titulo", "subtitulo", "assinatura"];
function clampK(v) { return Math.min(3, Math.max(0.3, v || 1)); }
function medeParte(ctx, id, s, p, W) {
  var E = ESC[p.formato], temRel = !!(s.rel && s.rel.trim()), tSize = temRel ? E.tituloRel : E.titulo, q, lh, w;
  if (id === "rel") {
    if (!temRel) return null;
    ctx.font = "400 " + E.rel + "px Relationship, cursive";
    var rw = ctx.measureText(s.rel.trim()).width;
    return { id: id, w: rw, h: E.rel * 0.78, texto: s.rel.trim(), size: E.rel, estouro: rw > W };
  }
  if (id === "titulo" || id === "subtitulo") {
    var txt = id === "titulo" ? s.titulo : s.subtitulo;
    if (!txt || !txt.trim()) return null;
    var size = id === "titulo" ? tSize : E.corpo;
    var tp = tpDe(s, id);
    q = quebra(ctx, parseRuns(limpaEmoji(txt), id === "titulo" ? p.estilo : "regular-bold"), size, W, tp.tr);
    lh = size * tp.lh; w = 0;
    q.linhas.forEach(function (l) { w = Math.max(w, l.w); });
    return { id: id, w: w, h: q.linhas.length * lh, linhas: q.linhas, size: size, lh: lh, tr: tp.tr, estouro: q.estouro };
  }
  if (id === "assinatura") {
    if (!s.assinatura) return null;
    ctx.font = fonte(true, E.ass);
    return { id: id, w: ctx.measureText("@moisespersin").width, h: E.ass * 1.2, size: E.ass };
  }
  return null;
}
function layout(ctx, s, p) {
  var E = ESC[p.formato], D = DIM[p.formato], els = s.el || {};
  var k = clampK(s.bscale);
  var maxW = s.bw != null ? Math.max(80, s.bw / k) : Math.round(D.w * 0.7);
  var estouro = false, itens = [], anex = [], h = 0, larg = 0, ant = null;
  ORDEM.forEach(function (id) {
    var e = els[id] || {}, solto = e.x != null && e.y != null;
    var kp = solto ? clampK(e.k) : k;
    var W = solto ? Math.max(60, (e.w != null ? e.w : D.w * 0.7) / kp) : maxW;
    var m = medeParte(ctx, id, s, p, W); if (!m) return;
    if (m.estouro) estouro = true;
    var it = { id: id, m: m, solto: solto, k: kp, alinha: e.al || s.align || "esq" };
    if (solto) {
      var bh = e.h != null ? Math.max(40 / kp, e.h / kp) : m.h, va = e.va || "topo";
      it.boxW = W; it.boxH = bh; it.x = e.x; it.y = e.y;
      it.oy = va === "meio" ? (bh - m.h) / 2 : va === "base" ? bh - m.h : 0;
      it.rect = { x: e.x, y: e.y, w: W * kp, h: bh * kp };
    } else {
      var gap = 0;
      if (h > 0) gap = id === "subtitulo" ? 26 : id === "assinatura" ? 40 : (id === "titulo" && ant === "rel") ? 8 : 0;
      it.yLocal = h + gap; h = it.yLocal + m.h; larg = Math.max(larg, Math.min(m.w, maxW));
      anex.push(it); ant = id;
    }
    itens.push(it);
  });
  var maxLarg = anex.length ? Math.min(Math.max(larg, 40), maxW) : 0;
  var boxW = s.bw != null ? maxW : maxLarg;
  var boxH = s.bh != null ? Math.max(40 / k, s.bh / k) : h;
  var va = s.valign || "topo", oy = va === "meio" ? (boxH - h) / 2 : va === "base" ? boxH - h : 0;
  var wk = anex.length ? boxW * k : 0, hk = anex.length ? boxH * k : 0;
  var gx = s.lado === "dir" ? D.w - E.margem - wk : E.margem;
  var top = E.topo, bottom = D.h - E.base, gy;
  if (s.pos === "topo") gy = top; else if (s.pos === "centro") gy = top + (bottom - top - hk) / 2; else gy = bottom - hk;
  if (s.bx != null && s.by != null) { gx = s.bx; gy = s.by; }
  anex.forEach(function (it) {
    it.boxW = boxW; it.boxH = it.m.h; it.x = gx; it.y = gy + (it.yLocal + oy) * k; it.oy = 0;
    it.rect = { x: gx + deslocaX(it, it.m.w) * k, y: it.y, w: it.m.w * k, h: it.m.h * k };
  });
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  itens.forEach(function (it) { x0 = Math.min(x0, it.rect.x); y0 = Math.min(y0, it.rect.y); x1 = Math.max(x1, it.rect.x + it.rect.w); y1 = Math.max(y1, it.rect.y + it.rect.h); });
  var uni = itens.length ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : { x: gx, y: gy, w: 0, h: 0 };
  return { k: k, x: gx, y: gy, w: wk, h: hk, boxW: boxW, boxH: boxH, conteudoH: h, tem: anex.length > 0, items: itens, uni: uni, estouro: estouro, E: E, D: D };
}
function itemDe(L, id) { for (var i = 0; i < L.items.length; i++) if (L.items[i].id === id) return L.items[i]; return null; }
function rectAlvo(L, sel) {
  if (!L) return null;
  if (sel === "logo") return L.logo || null;
  if (sel === "bloco") return L.tem ? { x: L.x, y: L.y, w: L.w, h: L.h } : null;
  if (sel === "foto") return null;
  var it = itemDe(L, sel); return it ? it.rect : null;
}

// ---------- desenho ----------
function corDe(s, id, padrao) { var v = s && s.cor && s.cor[id]; return v || padrao; }
function lumRel(hex) {
  var n = parseInt(hex.slice(1), 16), a = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}
function contraste(h1, h2) { var a = lumRel(h1), b = lumRel(h2); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }
function cores(fundo) {
  if (fundo === "claro") return { fundo: COR.g100, texto: COR.g900, apoio: COR.g700 };
  return { fundo: COR.g900, texto: COR.g100, apoio: COR.g300 };
}
function pegaImg(url) {
  if (!url) return null;
  var c = imgCache[url];
  if (c) return c.complete && c.naturalWidth ? c : null;
  var im = new Image(); im.crossOrigin = "anonymous";
  im.onload = function () { redesenha(); };
  im.onerror = function () { im.erro = true; };
  im.src = url; imgCache[url] = im;
  return null;
}
function fotoGeom(iw, ih, f, W, H) {
  var rot = (f.rot || 0) * Math.PI / 180, cs = Math.abs(Math.cos(rot)), sn = Math.abs(Math.sin(rot));
  var hx = (cs * W + sn * H) / 2, hy = (sn * W + cs * H) / 2;
  var base = Math.max(W / iw, H / ih);
  var zmin = f.livre ? 0.2 : Math.max(2 * hx / iw, 2 * hy / ih) / base;
  var z = Math.min(4, Math.max(zmin, (f.zoom || 100) / 100)), sc = base * z, dw = iw * sc, dh = ih * sc;
  var fx = f.x == null ? 0.5 : f.x, fy = f.y == null ? 0.5 : f.y;
  if (f.livre) { fx = Math.min(1.5, Math.max(-0.5, fx)); fy = Math.min(1.5, Math.max(-0.5, fy)); }
  else { fx = Math.min(1 - hx / dw, Math.max(hx / dw, fx)); fy = Math.min(1 - hy / dh, Math.max(hy / dh, fy)); if (hx / dw > 0.5) fx = 0.5; if (hy / dh > 0.5) fy = 0.5; }
  return { rot: rot, z: z, zmin: zmin, dw: dw, dh: dh, fx: fx, fy: fy };
}
// grava de volta os valores já ajustados (zoom mínimo, limites do arraste)
function normalizaFoto(f, im, W, H) {
  var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, G = fotoGeom(iw, ih, f, W, H);
  f.zoom = Math.round(G.z * 1000) / 10; f.x = G.fx; f.y = G.fy;
  if (f.rot != null) { f.rot = Math.round(((f.rot + 180) % 360 + 360) % 360 * 10) / 10 - 180; }
  return G;
}
function pequena(im) {
  if (im.__peq) return im.__peq;
  var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = 28 / Math.max(w, h);
  var cv = document.createElement("canvas"); cv.width = Math.max(2, Math.round(w * k)); cv.height = Math.max(2, Math.round(h * k));
  cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); im.__peq = cv; return cv;
}
function desenhaFoto(ctx, im, f, W, H) {
  var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, G = fotoGeom(iw, ih, f, W, H);
  function pos(i, j2) {
    ctx.translate(W / 2, H / 2); ctx.rotate(G.rot); ctx.translate(-G.fx * G.dw, -G.fy * G.dh);
    if (i || j2) {
      ctx.translate(i * G.dw + (i % 2 ? G.dw : 0), j2 * G.dh + (j2 % 2 ? G.dh : 0));
      ctx.scale(i % 2 ? -1 : 1, j2 % 2 ? -1 : 1);
    }
  }
  if (f.livre) {
    var modo = f.fill || "desfoque";
    if (modo === "escuro" || modo === "claro") { ctx.fillStyle = modo === "escuro" ? "#1F2228" : "#C7CDD3"; ctx.fillRect(0, 0, W, H); }
    else if (modo === "espelho") {
      for (var i = -1; i <= 1; i++) for (var k = -1; k <= 1; k++) { if (!i && !k) continue; ctx.save(); pos(i, k); ctx.drawImage(im, 0, 0, G.dw, G.dh); ctx.restore(); }
    } else {
      var t = pequena(im), c = Math.max(W / t.width, H / t.height);
      ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
      ctx.drawImage(t, (W - t.width * c) / 2, (H - t.height * c) / 2, t.width * c, t.height * c); ctx.restore();
    }
  }
  ctx.save(); pos(0, 0); ctx.drawImage(im, 0, 0, G.dw, G.dh); ctx.restore();
}
function p95Luma(ctx, r) {
  try {
    var m = ctx.getTransform(), sc = m.a || 1;
    var x = Math.max(0, Math.round(r.x * sc)), y = Math.max(0, Math.round(r.y * sc));
    var w = Math.max(1, Math.round(r.w * sc)), h = Math.max(1, Math.round(r.h * sc));
    var d = ctx.getImageData(x, y, Math.min(w, ctx.canvas.width - x), Math.min(h, ctx.canvas.height - y)).data;
    var vals = [];
    var passo = Math.max(4, Math.floor(d.length / 4 / 4000)) * 4;
    function lin(c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    for (var i = 0; i < d.length; i += passo) vals.push(0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]));
    vals.sort(function (a, b) { return a - b; });
    return vals[Math.floor(vals.length * 0.95)] || 0;
  } catch (e) { return null; }
}
function desenhaLamina(ctx, s, p, opts) {
  opts = opts || {};
  var D = DIM[p.formato], W = D.w, H = D.h;
  ctx.save();
  ctx.setTransform(opts.escala || 1, 0, 0, opts.escala || 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  var c = cores(s.fundo === "foto" ? "escuro" : s.fundo);
  ctx.fillStyle = c.fundo; ctx.fillRect(0, 0, W, H);
  var temFoto = false;
  if (s.fundo === "foto" && s.foto && s.foto.url) {
    var im = pegaImg(s.foto.url);
    if (im) { desenhaFoto(ctx, imgAjustada(im, s.foto), s.foto, W, H); temFoto = true; }
  }
  var L = layout(ctx, s, p);
  var esfAlpha = 0, U = L.uni;
  if (s.fundo === "foto" && temFoto && s.esfModo !== "off" && U.w > 0) {
    if (s.esfModo === "manual") esfAlpha = Math.min(0.4, Math.max(0, s.esf));
    else {
      var pad = 60;
      var p95 = p95Luma(ctx, { x: U.x - pad, y: U.y - pad, w: U.w + pad * 2, h: U.h + pad * 2 });
      if (p95 == null) esfAlpha = 0.3;
      else if (p95 > 0.154) esfAlpha = Math.min(0.4, (1 - 0.154 / p95) * 1.15);
    }
  }
  L.esfAlpha = esfAlpha;
  if (esfAlpha > 0.01) {
    var cx = U.x + U.w / 2, cy = U.y + U.h / 2, rx = U.w * 0.95 + 80, ry = U.h * 1.05 + 80;
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(rx, ry);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "rgba(0,0,0," + esfAlpha + ")");
    g.addColorStop(0.55, "rgba(0,0,0," + (esfAlpha * 0.6) + ")");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  if (s.logo) {
    var lg = (s.fundo === "claro") ? logos.preto : logos.branco;
    if (lg && lg.complete && lg.naturalWidth) {
      var lw = (p.formato === "story" ? 380 : 340) * clampK(s.lscale), lh = lw * lg.naturalHeight / lg.naturalWidth;
      var lx = s.lado === "dir" ? L.E.margem : W - L.E.margem - lw;
      var ly = s.pos === "baixo" ? L.E.topo : H - L.E.base - lh;
      if (s.lx != null && s.ly != null) { lx = s.lx; ly = s.ly; }
      ctx.drawImage(lg, lx, ly, lw, lh);
      L.logo = { x: lx, y: ly, w: lw, h: lh };
    }
  }
  ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.textBaseline = "alphabetic";
  L.items.forEach(function (it) {
    var m = it.m;
    ctx.save(); ctx.translate(it.x, it.y); ctx.scale(it.k, it.k);
    if (it.id === "rel") {
      ctx.fillStyle = corDe(s, "rel", c.texto); ctx.font = "400 " + m.size + "px Relationship, cursive";
      ctx.fillText(m.texto, deslocaX(it, m.w), it.oy + m.size * 0.62);
    } else if (it.id === "titulo") {
      desenhaLinhas(ctx, m.linhas, 0, it.oy, m.size, m.lh, corDe(s, "titulo", c.texto), true, it, m.tr);
    } else if (it.id === "subtitulo") {
      desenhaLinhas(ctx, m.linhas, 0, it.oy, m.size, m.lh, corDe(s, "subtitulo", c.apoio), false, it, m.tr);
    } else if (it.id === "assinatura") {
      var xx = deslocaX(it, m.w), base = it.oy + m.size;
      [["@", 700], ["moises", 400], ["persin", 700]].forEach(function (a) {
        ctx.font = a[1] + " " + m.size + "px Manrope, sans-serif"; ctx.fillStyle = corDe(s, "assinatura", c.texto);
        ctx.fillText(a[0], xx, base); xx += ctx.measureText(a[0]).width;
      });
    }
    ctx.restore();
  });
  if (opts.snap) {
    ctx.save(); ctx.strokeStyle = "rgba(237,240,240,.9)"; ctx.lineWidth = 2; ctx.setLineDash([]);
    if (opts.snap.x != null) { ctx.beginPath(); ctx.moveTo(opts.snap.x, 0); ctx.lineTo(opts.snap.x, H); ctx.stroke(); }
    if (opts.snap.y != null) { ctx.beginPath(); ctx.moveTo(0, opts.snap.y); ctx.lineTo(W, opts.snap.y); ctx.stroke(); }
    ctx.restore();
  }
  if (opts.guias) {
    ctx.save();
    ctx.strokeStyle = "rgba(145,152,160,.9)"; ctx.setLineDash([10, 10]); ctx.lineWidth = 2;
    ctx.strokeRect(L.E.margem, L.E.topo, W - L.E.margem * 2, H - L.E.topo - L.E.base);
    ctx.restore();
  }
  L.handle = L.hLarg = L.hAlt = null;
  if (opts.selecao) {
    var R = rectAlvo(L, opts.sel);
    if (R) {
      ctx.save();
      var bloco = opts.sel === "bloco";
      ctx.strokeStyle = "rgba(237,240,240,.95)"; ctx.lineWidth = 3; ctx.setLineDash(bloco ? [14, 9] : []);
      ctx.strokeRect(R.x - 14, R.y - 14, R.w + 28, R.h + 28);
      ctx.strokeStyle = "rgba(31,34,40,.9)"; ctx.lineWidth = 1.5; ctx.setLineDash([]);
      ctx.strokeRect(R.x - 17, R.y - 17, R.w + 34, R.h + 34);
      var hx = R.x + R.w + 14, hy = R.y + R.h + 14;
      ctx.fillStyle = "#EDF0F0"; ctx.strokeStyle = "#1F2228"; ctx.lineWidth = 3;
      var af = opts.alcaF || 1; ctx.beginPath(); ctx.arc(hx, hy, 17 * af, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      L.handle = { x: hx, y: hy };
      if (opts.sel !== "logo") {
        L.hLarg = { x: R.x + R.w + 14, y: R.y + R.h / 2 }; L.hAlt = { x: R.x + R.w / 2, y: R.y + R.h + 14 };
        [L.hLarg, L.hAlt].forEach(function (hh) {
          ctx.beginPath(); ctx.arc(hh.x, hh.y, 13 * af, 0, Math.PI * 2); ctx.fillStyle = "#C7CDD3"; ctx.fill(); ctx.stroke();
        });
      }
      ctx.restore();
    }
  }
  ctx.restore();
  return L;
}
function deslocaX(L, w) {
  if (L.alinha === "centro") return (L.boxW - w) / 2;
  if (L.alinha === "dir") return L.boxW - w;
  return 0;
}
function desenhaLinhas(ctx, linhas, x, y, size, lh, cor, titulo, L, tr) {
  setTrack(ctx, size, tr);
  ctx.fillStyle = cor;
  linhas.forEach(function (ln, i) {
    var xx = x + (L ? deslocaX(L, ln.w) : 0), base = y + i * lh + size * (titulo ? 0.8 : 0.95);
    ln.ws.forEach(function (w) {
      ctx.font = fonte(w.b, size);
      ctx.fillText(w.t, xx, base); xx += w.w;
    });
  });
  resetTrack(ctx);
}

// ---------- conferência de identidade ----------
function conferir(p, i) {
  var s = p.slides[i], av = [];
  var txt = [s.titulo, s.subtitulo, s.rel].join(" ");
  if (EMOJI_RE.test(txt)) av.push("Há emoji no texto. Carrossel nunca leva emoji."); EMOJI_RE.lastIndex = 0;
  if (s.cor && s.fundo !== "foto") {
    var cf = cores(s.fundo).fundo, ruim = Object.keys(s.cor).filter(function (k) { return s.cor[k] && contraste(s.cor[k], cf) < 3; });
    if (ruim.length) av.push("Cor do texto com pouco contraste com o fundo (" + ruim.join(", ") + ").");
  }
  if (/@moisespersin/i.test(txt)) av.push("Não escreva @moisespersin no texto; use a opção de assinatura.");
  var ultima = i === p.slides.length - 1;
  if (s.assinatura && i !== 0 && !ultima) av.push("Assinatura só na capa e no fechamento.");
  if (i === 0 && !s.assinatura) av.push("A capa deve levar a assinatura @moisespersin.");
  if (ultima && p.slides.length > 1 && !s.assinatura) av.push("O fechamento deve levar a assinatura @moisespersin.");
  if (s.titulo && s.titulo.split("\n").length > 4) av.push("Título com mais de 4 linhas. Encurte.");
  if (s.rel && s.rel.trim() && s.titulo.length > 40) av.push("Com Relationship, mantenha o título curto.");
  if (s.fundo === "foto" && !(s.foto && s.foto.url)) av.push("Fundo de foto sem foto escolhida.");
  if (ultima && p.slides.length > 1 && s.titulo.indexOf("?") < 0 && (s.subtitulo || "").indexOf("?") < 0) av.push("Fechamento costuma terminar em uma pergunta suave.");
  var tmp = document.createElement("canvas").getContext("2d");
  var L = layout(tmp, s, p), fora = false;
  L.items.forEach(function (it) { var r = it.rect; if (r.x < 0 || r.x + r.w > L.D.w + 1 || r.y < L.E.topo - 4 || r.y + r.h > L.D.h - L.E.base + 4) { if (!fora) av.push("Um texto passou da margem ou da zona segura."); fora = true; } });
  if (L.tem && L.conteudoH > L.boxH + 2) av.push("O texto é maior que a altura da caixa. Aumente a caixa ou reduza o texto.");
  if (L.estouro) av.push("Uma palavra é mais larga que o bloco. Quebre a linha ou encurte.");
  if (i === 0 && !s.titulo.trim()) av.push("A capa está sem título.");
  return av;
}

// ---------- canvas principal ----------
var tela, tctx, ultimoL = null, ultimaEscala = 1;
function empilhado() { return window.matchMedia("(max-width: 900px)").matches; }
function escalaTela() { var p = atual(); if (!p || !tela) return 1; var r = tela.getBoundingClientRect(); return r.width ? r.width / DIM[p.formato].w : 1; }
function alcaF() { return Math.max(1, 10 / (17 * escalaTela())); }
function dimensionaTela() {
  var p = atual(); if (!p) return;
  var area = $("area"), D = DIM[p.formato];
  var maxW = area.clientWidth - 36, maxH = area.clientHeight - 36;
  if (empilhado()) { maxW = area.clientWidth - 20; maxH = Math.min(window.innerHeight * 0.74, maxW * D.h / D.w); }
  var esc = Math.min(maxW / D.w, maxH / D.h);
  esc = Math.max(0.15, esc);
  var dpr = window.devicePixelRatio || 1;
  tela.width = Math.round(D.w * esc * dpr); tela.height = Math.round(D.h * esc * dpr);
  tela.style.width = Math.round(D.w * esc) + "px"; tela.style.height = Math.round(D.h * esc) + "px";
  ultimaEscala = esc * dpr;
}
function redesenha() {
  var p = atual(), s = lamina(); if (!p || !s || !tela) return;
  if (S.secao !== "carrosseis" && S.secao !== "stories") return;
  ultimoL = desenhaLamina(tctx, s, p, { escala: ultimaEscala, guias: S.guias, selecao: true, sel: S.sel, snap: drag && drag.snap, alcaF: alcaF() });
  pintaMinis(); pintaAlertas();
}
var redesenhaAgendado = false;
function pedeRedesenho() {
  if (redesenhaAgendado) return; redesenhaAgendado = true;
  requestAnimationFrame(function () { redesenhaAgendado = false; redesenha(); });
}

// interação: selecionar elemento, mover, redimensionar, enquadrar foto
var drag = null;
var pts = {};
var ALVOS_TEXTO = ["rel", "titulo", "subtitulo", "assinatura"];
var CAMPO_DE = { rel: "f-rel", titulo: "f-titulo", subtitulo: "f-sub", bloco: "f-titulo" };
function coordsTela(e) {
  var r = tela.getBoundingClientRect(), p = atual(), D = DIM[p.formato];
  return { x: (e.clientX - r.left) / r.width * D.w, y: (e.clientY - r.top) / r.height * D.h };
}
function dentro(R, c) { return !!R && c.x >= R.x - 20 && c.x <= R.x + R.w + 20 && c.y >= R.y - 20 && c.y <= R.y + R.h + 20; }
function rectSel() { return rectAlvo(ultimoL, S.sel); }
function holder(s, sel) {
  if (sel === "bloco") return { o: s, x: "bx", y: "by", k: "bscale", w: "bw", h: "bh" };
  if (sel === "logo") return { o: s, x: "lx", y: "ly", k: "lscale", w: null, h: null };
  s.el = s.el || {}; s.el[sel] = s.el[sel] || {};
  return { o: s.el[sel], x: "x", y: "y", k: "k", w: "w", h: "h" };
}
function solto(s, id) { var e = s.el && s.el[id]; return !!(e && e.x != null && e.y != null); }
function congela(s) {
  var L = ultimoL, sel = S.sel; if (!L) return;
  if (sel === "logo") { if (s.lx == null && L.logo) { s.lx = L.logo.x; s.ly = L.logo.y; } return; }
  if (sel === "bloco") { if (s.bx == null) { s.bx = L.x; s.by = L.y; } return; }
  if (sel === "foto") return;
  var it = itemDe(L, sel); if (!it) return;
  s.el = s.el || {}; var e = s.el[sel] = s.el[sel] || {};
  if (e.x == null || e.y == null) {
    e.x = it.x; e.y = it.y; e.k = it.k; e.w = it.boxW * it.k; e.h = null; e.va = e.va || "topo"; e.al = e.al || it.alinha;
    redesenha();
  }
}
function paraSlide(pt) { var r = tela.getBoundingClientRect(), D = DIM[atual().formato]; return { x: (pt.x - r.left) / r.width * D.w, y: (pt.y - r.top) / r.height * D.h }; }
function geoPinca() {
  var ids = Object.keys(pts), a = paraSlide(pts[ids[0]]), b = paraSlide(pts[ids[1]]);
  return { d: Math.hypot(b.x - a.x, b.y - a.y) || 1, ang: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
}
function iniciaDrag(e) {
  var s = lamina(), p = atual(), L = ultimoL; if (!s || !L) return;
  tela.focus({ preventScroll: true });
  pts[e.pointerId] = { x: e.clientX, y: e.clientY };
  if (Object.keys(pts).length === 2 && s.fundo === "foto" && s.foto && s.foto.url) {
    var im0 = pegaImg(s.foto.url);
    if (im0) {
      var D0 = DIM[p.formato], G0 = normalizaFoto(s.foto, im0, D0.w, D0.h), g = geoPinca();
      drag = { tipo: "pinca", d0: g.d, a0: g.ang, mx0: g.mx, my0: g.my, z0: G0.z, r0: s.foto.rot || 0, fx0: G0.fx, fy0: G0.fy };
      try { tela.setPointerCapture(e.pointerId); } catch (er) { /* ignora */ }
      return;
    }
  }
  if (Object.keys(pts).length > 1) return;
  var c = coordsTela(e), R = rectSel();
  function perto(h, r) { return h && Math.hypot(c.x - h.x, c.y - h.y) < r; }
  if (R && perto(L.handle, 34 * alcaF())) {
    congela(s); R = rectSel(); var hd = holder(s, S.sel);
    drag = { tipo: "resize", x0: R.x, w0: R.w, k0: hd.o[hd.k] || 1, wi: hd.w ? hd.o[hd.w] : null, hi: hd.h ? hd.o[hd.h] : null };
  } else if (R && perto(L.hLarg, 30 * alcaF())) { congela(s); drag = { tipo: "larg", x0: rectSel().x }; }
  else if (R && perto(L.hAlt, 30 * alcaF())) { congela(s); drag = { tipo: "alt", y0: rectSel().y }; }
  else if (dentro(R, c)) { drag = { tipo: "mover", moveu: false, x0: c.x, y0: c.y }; }
  else {
    var hit = null;
    ["assinatura", "subtitulo", "titulo", "rel"].forEach(function (id) { var r = rectAlvo(L, id); if (!hit && r && dentro(r, c)) hit = id; });
    if (!hit && L.logo && dentro(L.logo, c)) hit = "logo";
    if (!hit && L.tem && dentro(rectAlvo(L, "bloco"), c)) hit = "bloco";
    if (hit) { S.sel = hit; drag = { tipo: "mover", moveu: false, x0: c.x, y0: c.y }; atualizaPainel(); }
    else if (s.fundo === "foto" && s.foto && s.foto.url) { var imx = pegaImg(s.foto.url), Dx = DIM[p.formato]; var Gx = imx ? normalizaFoto(s.foto, imx, Dx.w, Dx.h) : { fx: 0.5, fy: 0.5 }; drag = { tipo: "foto", x0: c.x, y0: c.y, fx: Gx.fx, fy: Gx.fy }; }
    else drag = null;
  }
  if (drag) { try { tela.setPointerCapture(e.pointerId); } catch (er) { /* ignora */ } pedeRedesenho(); }
}
function moveDrag(e) {
  var s = lamina(), p = atual(); if (!s) return;
  if (pts[e.pointerId]) pts[e.pointerId] = { x: e.clientX, y: e.clientY };
  if (drag && drag.tipo === "pinca") {
    if (Object.keys(pts).length < 2 || !s.foto) return;
    var imp = pegaImg(s.foto.url); if (!imp) return;
    var Dp = DIM[p.formato], g = geoPinca(), f = s.foto;
    f.zoom = drag.z0 * g.d / drag.d0 * 100;
    var r = drag.r0 + (g.ang - drag.a0);
    var rr = ((r % 90) + 90) % 90; if (rr < 2.5 || rr > 87.5) r = Math.round(r / 90) * 90;
    f.rot = r;
    var cs = Math.cos(f.rot * Math.PI / 180), sn = Math.sin(f.rot * Math.PI / 180), dx = g.mx - drag.mx0, dy = g.my - drag.my0;
    var G1 = fotoGeom(imp.naturalWidth || imp.width, imp.naturalHeight || imp.height, f, Dp.w, Dp.h);
    f.x = drag.fx0 - (dx * cs + dy * sn) / G1.dw; f.y = drag.fy0 - (-dx * sn + dy * cs) / G1.dh;
    normalizaFoto(f, imp, Dp.w, Dp.h); sincFotoUI(s); pedeRedesenho();
    return;
  }
  var D = DIM[p.formato], c = coordsTela(e), E = ESC[p.formato];
  if (!drag) {
    var L = ultimoL; if (!L) return;
    var R = rectSel();
    function perto(h, r) { return h && Math.hypot(c.x - h.x, c.y - h.y) < r; }
    var hit = dentro(R, c) || ALVOS_TEXTO.some(function (id) { return dentro(rectAlvo(L, id), c); }) || (L.logo && dentro(L.logo, c));
    tela.style.cursor = perto(L.handle, 34 * alcaF()) ? "nwse-resize" : perto(L.hLarg, 30 * alcaF()) ? "ew-resize" : perto(L.hAlt, 30 * alcaF()) ? "ns-resize" : hit ? "move" : (s.fundo === "foto" ? "grab" : "default");
    return;
  }
  var hd = S.sel === "foto" ? null : holder(s, S.sel);
  if (drag.tipo === "mover") {
    if (!drag.moveu && Math.abs(c.x - drag.x0) + Math.abs(c.y - drag.y0) > 14) {
      drag.moveu = true; congela(s); hd = holder(s, S.sel);
      var R0 = rectSel(); if (!R0) { drag = null; return; }
      drag.ox = R0.x; drag.oy = R0.y; drag.w = R0.w; drag.h = R0.h;
    }
    if (drag.moveu) {
      var nx = drag.ox + (c.x - drag.x0), ny = drag.oy + (c.y - drag.y0), snap = {}, lim = 22;
      var xs = [E.margem, D.w - E.margem - drag.w, (D.w - drag.w) / 2], ys = [E.topo, D.h - E.base - drag.h, (D.h - drag.h) / 2];
      xs.forEach(function (v, i) { if (snap.x == null && Math.abs(nx - v) < lim) { nx = v; snap.x = i === 0 ? v : i === 1 ? v + drag.w : D.w / 2; } });
      ys.forEach(function (v, i) { if (snap.y == null && Math.abs(ny - v) < lim) { ny = v; snap.y = i === 0 ? v : i === 1 ? v + drag.h : D.h / 2; } });
      nx = Math.max(-drag.w * 0.2, Math.min(D.w - drag.w * 0.8, nx)); ny = Math.max(-drag.h * 0.2, Math.min(D.h - drag.h * 0.8, ny));
      if (S.sel === "bloco") {
        s.bx = nx; s.by = ny; s.lado = nx + drag.w / 2 < D.w / 2 ? "esq" : "dir";
        var cy = ny + drag.h / 2; s.pos = cy < D.h * 0.38 ? "topo" : cy < D.h * 0.62 ? "centro" : "baixo";
      } else if (S.sel === "logo") { s.lx = nx; s.ly = ny; }
      else {
        // elemento solto: x,y referem-se à caixa; o retângulo do conteúdo pode estar deslocado pelo alinhamento
        var itx = itemDe(ultimoL, S.sel), dxo = itx ? itx.rect.x - itx.x : 0;
        hd.o[hd.x] = nx - dxo; hd.o[hd.y] = ny;
      }
      drag.snap = snap; pedeRedesenho();
    }
  } else if (drag.tipo === "resize") {
    var fator = Math.max(0.05, (c.x - 14 - drag.x0) / drag.w0);
    var kn = clampK(drag.k0 * fator), rz = kn / drag.k0;
    hd.o[hd.k] = kn;
    if (hd.w && drag.wi != null) hd.o[hd.w] = drag.wi * rz;
    if (hd.h && drag.hi != null) hd.o[hd.h] = drag.hi * rz;
    atualizaPainel(); pedeRedesenho();
  } else if (drag.tipo === "larg") {
    hd.o[hd.w] = Math.max(120, Math.min(D.w, c.x - 14 - drag.x0)); atualizaPainel(); pedeRedesenho();
  } else if (drag.tipo === "alt") {
    hd.o[hd.h] = Math.max(80, Math.min(D.h, c.y - 14 - drag.y0)); atualizaPainel(); pedeRedesenho();
  } else if (drag.tipo === "foto") {
    var im = pegaImg(s.foto.url); if (!im) return;
    var f = s.foto, G = fotoGeom(im.naturalWidth || im.width, im.naturalHeight || im.height, f, D.w, D.h);
    var cs = Math.cos(G.rot), sn = Math.sin(G.rot), dx = c.x - drag.x0, dy = c.y - drag.y0;
    f.x = drag.fx - (dx * cs + dy * sn) / G.dw; f.y = drag.fy - (-dx * sn + dy * cs) / G.dh;
    normalizaFoto(f, im, D.w, D.h); pedeRedesenho();
  }
}
function fimPonto(e) { delete pts[e.pointerId]; }
function fimDrag(e) {
  if (e) fimPonto(e);
  if (!drag) return;
  if (drag.tipo === "pinca" && Object.keys(pts).length >= 1) { drag = null; atualizaPainel(); toqueProjeto(); return; }
  var d = drag; drag = null;
  atualizaPainel(); pedeRedesenho(); toqueProjeto();
}
function teclado(e) {
  var s = lamina(); if (!s || !ultimoL || S.sel === "foto") return;
  var passo = e.shiftKey ? 40 : 8, dx = 0, dy = 0;
  if (e.key === "ArrowLeft") dx = -passo; else if (e.key === "ArrowRight") dx = passo; else if (e.key === "ArrowUp") dy = -passo; else if (e.key === "ArrowDown") dy = passo;
  else if (e.key === "+" || e.key === "=") { escalaSel(1.08); e.preventDefault(); return; }
  else if (e.key === "-") { escalaSel(1 / 1.08); e.preventDefault(); return; }
  else return;
  e.preventDefault(); congela(s); var hd = holder(s, S.sel);
  hd.o[hd.x] += dx; hd.o[hd.y] += dy; pedeRedesenho(); toqueProjeto();
}
function aplicaK(s, kNovo) {
  congela(s); var hd = holder(s, S.sel), k0 = hd.o[hd.k] || 1; kNovo = clampK(kNovo); hd.o[hd.k] = kNovo;
  if (hd.w && hd.o[hd.w] != null) hd.o[hd.w] *= kNovo / k0;
  if (hd.h && hd.o[hd.h] != null) hd.o[hd.h] *= kNovo / k0;
}
function escalaSel(f) {
  var s = lamina(); if (!s || S.sel === "foto") return;
  congela(s); var hd = holder(s, S.sel); aplicaK(s, (hd.o[hd.k] || 1) * f);
  atualizaPainel(); pedeRedesenho(); toqueProjeto();
}
function roda(e) {
  var s = lamina();
  if (s && s.fundo === "foto" && s.foto && s.foto.url) {
    var im = pegaImg(s.foto.url); if (!im) return;
    e.preventDefault();
    var D = DIM[atual().formato], f = s.foto, dy = e.deltaY || e.deltaX;
    if (e.shiftKey || e.altKey) { f.rot = (f.rot || 0) - dy * 0.12; }
    else f.zoom = (f.zoom || 100) * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.002));
    normalizaFoto(f, im, D.w, D.h); sincFotoUI(s); pedeRedesenho(); toqueProjeto();
  }
}
// espelha zoom, giro e bordas nos controles
function sincFotoUI(s) {
  var f = s && s.foto; if (!f) return;
  var z = f.zoom || 100; ["q-zoom", "f-zoom"].forEach(function (id) { if (document.activeElement !== $(id)) $(id).value = z; });
  if (document.activeElement !== $("q-rot")) $("q-rot").value = Math.round(f.rot || 0);
  $("q-rot-val").textContent = Math.round(f.rot || 0) + "°";
  $("q-livre").setAttribute("aria-pressed", f.livre ? "true" : "false");
  $("seg-fill").style.display = f.livre ? "" : "none";
  $("seg-fill").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", (f.fill || "desfoque") === b.dataset.fill ? "true" : "false"); });
}
function mudaFoto(fn) {
  var s = lamina(); if (!s || !s.foto) return;
  fn(s.foto); var im = pegaImg(s.foto.url), D = DIM[atual().formato];
  if (im) normalizaFoto(s.foto, im, D.w, D.h);
  sincFotoUI(s); pedeRedesenho(); toqueProjeto();
}

// ---------- tira de lâminas ----------
function pintaMinis() {
  var p = atual(), tira = $("tira"); if (!p) return;
  var D = DIM[p.formato];
  var existentes = tira.querySelectorAll(".mini");
  if (existentes.length !== p.slides.length) { montaTira(); existentes = tira.querySelectorAll(".mini"); }
  p.slides.forEach(function (s, i) {
    var btn = existentes[i], cv = btn.querySelector("canvas");
    btn.setAttribute("aria-current", i === S.idx ? "true" : "false");
    var esc = 110 / D.w;
    if (cv.width !== Math.round(D.w * esc * 2)) { cv.width = Math.round(D.w * esc * 2); cv.height = Math.round(D.h * esc * 2); }
    if (i === S.idx || btn.dataset.sujo !== "0") {
      desenhaLamina(cv.getContext("2d"), s, p, { escala: esc * 2 });
    }
    var av = conferir(p, i).length;
    var m = btn.querySelector(".aviso");
    if (av && !m) { m = document.createElement("span"); m.className = "aviso"; btn.appendChild(m); }
    if (m) { if (av) m.textContent = String(av); else m.remove(); }
  });
}
function montaTira() {
  var p = atual(), tira = $("tira"); tira.textContent = "";
  p.slides.forEach(function (s, i) {
    var b = document.createElement("button"); b.className = "mini"; b.type = "button"; b.setAttribute("aria-label", "Lâmina " + (i + 1));
    var cv = document.createElement("canvas"); var n = document.createElement("span"); n.className = "n"; n.textContent = String(i + 1);
    b.appendChild(cv); b.appendChild(n);
    var cam = document.createElement("span"); cam.className = "cam"; cam.setAttribute("role", "button"); cam.title = "Foto deste card"; cam.tabIndex = 0;
    cam.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4.5 18l5-5 4 4 3-3 3.5 3.5"/></svg>';
    function abreFoto(ev) { ev.stopPropagation(); S.idx = i; S.sel = "foto"; atualizaPainel(); pedeRedesenho(); abreSeletorFoto(); }
    cam.addEventListener("click", abreFoto); cam.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") abreFoto(ev); });
    b.appendChild(cam);
    b.addEventListener("click", function () { S.idx = i; atualizaPainel(); pedeRedesenho(); });
    tira.appendChild(b);
  });
  var mais = document.createElement("button"); mais.className = "mais"; mais.type = "button"; mais.textContent = "+ lâmina";
  mais.addEventListener("click", function () { adicionaLamina(); });
  tira.appendChild(mais);
}
function adicionaLamina(dados, apos) {
  var p = atual(); if (!p) return null;
  var ref = p.slides[S.idx];
  var l = novaLamina(Object.assign({ fundo: ref && ref.fundo === "escuro" ? "claro" : "escuro", titulo: "novo título", pos: ref && ref.pos === "baixo" ? "centro" : "baixo", lado: ref && ref.lado === "esq" ? "dir" : "esq" }, dados || {}));
  var i = apos == null ? S.idx + 1 : apos;
  p.slides.splice(i, 0, l); S.idx = i;
  montaTira(); atualizaPainel(); pedeRedesenho(); toqueProjeto();
  return l;
}

// ---------- painel da lâmina ----------
function montaGradePos() {
  var g = $("grade-pos"); g.textContent = "";
  POS.forEach(function (pos) {
    ["esq", "dir"].forEach(function (lado) {
      var b = document.createElement("button"); b.type = "button"; b.dataset.pos = pos; b.dataset.lado = lado;
      b.setAttribute("aria-label", pos + " " + (lado === "esq" ? "esquerda" : "direita"));
      b.addEventListener("click", function () { var s = lamina(); s.pos = pos; s.lado = lado; s.bx = null; s.by = null; atualizaPainel(); pedeRedesenho(); toqueProjeto(); });
      g.appendChild(b);
    });
  });
}


// ---------- cor do texto (paleta) ----------
function alvosCor() { return S.sel === "bloco" ? ["rel", "titulo", "subtitulo", "assinatura"] : ALVOS_TEXTO.indexOf(S.sel) >= 0 ? [S.sel] : []; }
function pintaSwatches() {
  document.querySelectorAll(".swatches").forEach(function (box) {
    if (!box.children.length) {
      var au = document.createElement("button"); au.type = "button"; au.className = "sw sw-auto"; au.dataset.cor = ""; au.title = "Automática (muda com o fundo)"; au.setAttribute("aria-label", "Cor automática"); au.textContent = "A"; box.appendChild(au);
      PALETA_TEXTO.forEach(function (c) { var b = document.createElement("button"); b.type = "button"; b.className = "sw"; b.dataset.cor = c[0]; b.style.background = c[0]; b.title = c[1] + " " + c[0] + (c[0] === "#9198A0" ? " (discreta, evite em texto corrido)" : ""); b.setAttribute("aria-label", c[1]); box.appendChild(b); });
      box.addEventListener("click", function (e) {
        var b = e.target.closest(".sw"); if (!b) return;
        var s = lamina(), al = alvosCor(); if (!s || !al.length) return;
        s.cor = s.cor || {}; al.forEach(function (id) { if (b.dataset.cor) s.cor[id] = b.dataset.cor; else delete s.cor[id]; });
        if (!Object.keys(s.cor).length) delete s.cor;
        sincCor(); pedeRedesenho(); toqueProjeto(); atualizaPainel();
      });
    }
  });
}
function sincCor() {
  var s = lamina(), al = alvosCor(); if (!s) return;
  var atual = al.length ? ((s.cor && s.cor[al[0]]) || "") : "";
  document.querySelectorAll(".swatches .sw").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.cor === atual ? "true" : "false"); });
}
// ---------- espaçamento do texto (entre linhas e entre letras) ----------
function alvosTexto() { return S.sel === "titulo" ? ["titulo"] : S.sel === "subtitulo" ? ["subtitulo"] : S.sel === "bloco" ? ["titulo", "subtitulo"] : []; }
function aplicaEsp(campo, v) {
  var s = lamina(), al = alvosTexto(); if (!s || !al.length) return;
  s.tp = s.tp || {};
  al.forEach(function (id) { s.tp[id] = s.tp[id] || {}; s.tp[id][campo] = v; });
  sincEsp(); pedeRedesenho(); toqueProjeto();
}
function sincEsp() {
  var s = lamina(), al = alvosTexto(); if (!s) return;
  var t = tpDe(s, al[0] || "titulo");
  [["q-ent", "f-ent"], ["q-trk", "f-trk"]].forEach(function (par, i) {
    var v = i === 0 ? Math.round(t.lh * 100) : Math.round(t.tr * 100);
    par.forEach(function (id) { var el = $(id); if (el && document.activeElement !== el) el.value = v; });
  });
  ["q-ent-val", "f-ent-val"].forEach(function (id) { if ($(id)) $(id).textContent = Math.round(t.lh * 100) + "%"; });
  ["q-trk-val", "f-trk-val"].forEach(function (id) { if ($(id)) $(id).textContent = (t.tr > 0 ? "+" : "") + (t.tr * 100).toFixed(0); });
}
function ligaEsp() {
  ["q-ent", "f-ent"].forEach(function (id) { $(id).addEventListener("input", function () { aplicaEsp("lh", Number(this.value) / 100); }); $(id).addEventListener("dblclick", function () { aplicaEsp("lh", null); var s = lamina(); alvosTexto().forEach(function (a) { if (s.tp && s.tp[a]) delete s.tp[a].lh; }); sincEsp(); pedeRedesenho(); }); });
  ["q-trk", "f-trk"].forEach(function (id) { $(id).addEventListener("input", function () { aplicaEsp("tr", Number(this.value) / 100); }); $(id).addEventListener("dblclick", function () { var s = lamina(); alvosTexto().forEach(function (a) { if (s.tp && s.tp[a]) delete s.tp[a].tr; }); sincEsp(); pedeRedesenho(); toqueProjeto(); }); });
  ["b-esp-zera", "q-esp-zera"].forEach(function (id) { $(id).addEventListener("click", function () { var s = lamina(); alvosTexto().forEach(function (a) { if (s.tp) delete s.tp[a]; }); sincEsp(); pedeRedesenho(); toqueProjeto(); }); });
}
function atualizaPainel() {
  var s = lamina(), p = atual(); if (!s || !p) return;
  function set(id, v) { var el = $(id); if (document.activeElement !== el) el.value = v; }
  set("f-tipo", s.tipo); set("f-fundo", s.fundo); set("f-titulo", s.titulo); set("f-sub", s.subtitulo); set("f-rel", s.rel);
  set("f-esf-modo", s.esfModo); set("f-esf", Math.round(s.esf * 100));
  $("f-ass").checked = !!s.assinatura; $("f-logo").checked = !!s.logo;
  $("g-foto").style.display = s.fundo === "foto" ? "" : "none";
  $("f-zoom").value = s.foto && s.foto.zoom ? s.foto.zoom : 100;
  $("f-esf").disabled = s.esfModo !== "manual";
  set("f-align", s.align || "esq"); set("f-valign", s.valign || "topo");
  if (ultimoL && document.activeElement !== $("f-bw")) $("f-bw").value = Math.round(ultimoL.w / DIM[p.formato].w * 100);
  if (ultimoL && document.activeElement !== $("f-bh")) $("f-bh").value = Math.round(ultimoL.h / DIM[p.formato].h * 100);
  if (document.activeElement !== $("f-tam")) $("f-tam").value = Math.round((s.bscale || 1) * 100);
  if (document.activeElement !== $("f-ltam")) $("f-ltam").value = Math.round((s.lscale || 1) * 100);
  $("grade-pos").querySelectorAll("button").forEach(function (b) {
    b.setAttribute("aria-pressed", b.dataset.pos === s.pos && b.dataset.lado === s.lado ? "true" : "false");
  });
  $("sel-estilo").value = p.estilo;
  $("q-rel").setAttribute("aria-pressed", s.rel && s.rel.trim() ? "true" : "false");
  $("q-ass").setAttribute("aria-pressed", s.assinatura ? "true" : "false");
  $("q-logo").setAttribute("aria-pressed", s.logo ? "true" : "false");
  atualizaToolbar();
  $("nome-projeto").value = document.activeElement === $("nome-projeto") ? $("nome-projeto").value : p.nome;
}
function pintaAlertas() {
  var p = atual(); if (!p) return;
  var ul = $("alertas"); ul.textContent = "";
  var av = conferir(p, S.idx);
  if (!av.length) { var li = document.createElement("li"); li.className = "ok"; li.textContent = "Dentro da identidade."; ul.appendChild(li); }
  av.forEach(function (a) { var li = document.createElement("li"); li.textContent = a; ul.appendChild(li); });
}
function ligaCampos() {
  function ao(id, fn, ev) {
    $(id).addEventListener(ev || "input", function () { var s = lamina(); if (!s) return; fn(s, this); pedeRedesenho(); toqueProjeto(); });
  }
  ao("f-tipo", function (s, el) { s.tipo = el.value; if (el.value === "fechamento") { s.assinatura = true; s.logo = true; } atualizaPainel(); }, "change");
  ao("f-fundo", function (s, el) { s.fundo = el.value; atualizaPainel(); }, "change");
  ao("f-titulo", function (s, el) { s.titulo = el.value; });
  ao("f-sub", function (s, el) { s.subtitulo = el.value; });
  ao("f-rel", function (s, el) { s.rel = el.value; });
  ao("f-esf-modo", function (s, el) { s.esfModo = el.value; $("f-esf").disabled = el.value !== "manual"; }, "change");
  ao("f-esf", function (s, el) { s.esf = Number(el.value) / 100; });
  ao("f-ass", function (s, el) { s.assinatura = el.checked; }, "change");
  ao("f-logo", function (s, el) { s.logo = el.checked; }, "change");
  ao("f-ltam", function (s, el) { s.lscale = Number(el.value) / 100; });
  ao("f-zoom", function (s, el) { if (s.foto) { s.foto.zoom = Number(el.value); var im = pegaImg(s.foto.url), D = DIM[atual().formato]; if (im) normalizaFoto(s.foto, im, D.w, D.h); sincFotoUI(s); } });
  $("b-negrito").addEventListener("click", function () {
    var t = $("f-titulo"), a = t.selectionStart, b = t.selectionEnd;
    if (a === b) { toast("Selecione a palavra no título primeiro."); return; }
    t.value = t.value.slice(0, a) + "**" + t.value.slice(a, b) + "**" + t.value.slice(b);
    lamina().titulo = t.value; pedeRedesenho(); toqueProjeto();
  });
  $("b-limpar-neg").addEventListener("click", function () {
    var s = lamina(); s.titulo = s.titulo.replace(/\*\*/g, ""); s.subtitulo = s.subtitulo.replace(/\*\*/g, ""); atualizaPainel(); pedeRedesenho(); toqueProjeto();
  });
  $("b-esq").addEventListener("click", function () { moveLamina(-1); });
  $("b-dir").addEventListener("click", function () { moveLamina(1); });
  $("b-dup").addEventListener("click", function () {
    var p = atual(), c = JSON.parse(JSON.stringify(lamina())); c.id = uid("l");
    p.slides.splice(S.idx + 1, 0, c); S.idx++; montaTira(); atualizaPainel(); pedeRedesenho(); toqueProjeto();
  });
  $("b-del").addEventListener("click", function () {
    var p = atual(); if (p.slides.length < 2) { toast("O projeto precisa ter ao menos uma lâmina."); return; }
    p.slides.splice(S.idx, 1); S.idx = Math.max(0, S.idx - 1); montaTira(); atualizaPainel(); pedeRedesenho(); toqueProjeto();
  });
}
function moveLamina(d) {
  var p = atual(), j = S.idx + d; if (j < 0 || j >= p.slides.length) return;
  var t = p.slides[S.idx]; p.slides[S.idx] = p.slides[j]; p.slides[j] = t; S.idx = j;
  montaTira(); atualizaPainel(); pedeRedesenho(); toqueProjeto();
}

// ---------- projetos ----------
function projetosDaSecao() { return S.projetos.filter(function (p) { return S.secao === "stories" ? p.formato === "story" : p.formato === "feed"; }); }
function selecionaProjeto(id) {
  S.atual = id; S.idx = 0;
  var p = atual(); if (!p) return;
  S.secao = p.formato === "story" ? "stories" : "carrosseis";
  mostraSecao(S.secao, true);
}
function preencheSelectProjeto() {
  var sel = $("sel-projeto"); sel.textContent = "";
  projetosDaSecao().forEach(function (p) { var o = document.createElement("option"); o.value = p.id; o.textContent = p.nome; sel.appendChild(o); });
  if (atual()) sel.value = S.atual;
}
function criaProjeto(formato) {
  var p = novoProjeto(formato, formato === "story" ? "Novo story" : "Novo carrossel");
  S.projetos.unshift(p); S.atual = p.id; S.idx = 0;
  agendaSalvar("projeto", p); mostraSecao(formato === "story" ? "stories" : "carrosseis", true);
  return p;
}

// ---------- seções ----------
function mostraSecao(sec, editar) {
  S.secao = sec;
  document.querySelectorAll(".aba").forEach(function (a) { a.setAttribute("aria-selected", a.dataset.sec === sec ? "true" : "false"); });
  var emPeca = sec === "carrosseis" || sec === "stories";
  var abrirEditor = emPeca && (editar || false);
  ["v-editor", "v-projetos", "v-textos", "v-fotos", "v-criar", "v-reels"].forEach(function (id) { $(id).classList.remove("ativa"); });
  $("corpo").classList.toggle("sem-tira", !abrirEditor);
  $("tira").style.display = abrirEditor ? "" : "none";
  if (emPeca) {
    var doTipo = projetosDaSecao();
    if (abrirEditor && atual() && ((sec === "stories") === (atual().formato === "story"))) {
      $("v-editor").classList.add("ativa");
      preencheSelectProjeto(); montaTira(); atualizaPainel(); dimensionaTela(); redesenha();
    } else { $("v-projetos").classList.add("ativa"); pintaProjetos(); }
  } else if (sec === "criar") { $("v-criar").classList.add("ativa"); pintaCriar(); }
  else if (sec === "legendas") { $("v-textos").classList.add("ativa"); pintaColecao("legendas"); }
  else if (sec === "reels") { $("v-reels").classList.add("ativa"); pintaColecao("reels"); }
  else { $("v-fotos").classList.add("ativa"); pintaFotos(); }
  $("lateral").style.display = ""; $("lateral").classList.toggle("sem-editor", !(emPeca && abrirEditor && atual() && ((sec === "stories") === (atual().formato === "story"))));
}
function pintaProjetos() {
  var pg = $("pg-projetos"); pg.textContent = "";
  var story = S.secao === "stories";
  var h = document.createElement("h2"); h.textContent = story ? "Stories" : "Carrosséis"; pg.appendChild(h);
  var sub = document.createElement("p"); sub.className = "sub";
  sub.textContent = story ? "Stories em 1080 × 1920. Os roteiros de reels ficam na aba Reels." : "Carrosséis em 1080 × 1350 (4:5). Abra um para editar, ou peça ao Claude no chat.";
  pg.appendChild(sub);
  var barra = document.createElement("div"); barra.className = "linha"; barra.style.marginBottom = "16px";
  var nb = document.createElement("button"); nb.className = "btn cheio"; nb.style.flex = "0 0 auto"; nb.textContent = story ? "Novo story" : "Novo carrossel";
  nb.addEventListener("click", function () { criaProjeto(story ? "story" : "feed"); });
  barra.appendChild(nb); var esp = document.createElement("span"); barra.appendChild(esp); pg.appendChild(barra);
  var lista = projetosDaSecao();
  if (!lista.length) { var v = document.createElement("div"); v.className = "vazio"; v.textContent = "Nenhum projeto ainda. Crie um ou peça ao Claude."; pg.appendChild(v); return; }
  var gr = document.createElement("div"); gr.className = "cartoes";
  lista.forEach(function (p) {
    var c = document.createElement("div"); c.className = "cartao";
    var cv = document.createElement("canvas"), D = DIM[p.formato], esc = 220 / D.w;
    cv.width = Math.round(D.w * esc * 2); cv.height = Math.round(D.h * esc * 2);
    c.appendChild(cv);
    var t = document.createElement("div"); t.className = "t"; t.textContent = p.nome;
    var m = document.createElement("div"); m.className = "m"; m.textContent = p.slides.length + (p.slides.length === 1 ? " lâmina" : " lâminas");
    var ac = document.createElement("div"); ac.className = "acoes";
    var ab = document.createElement("button"); ab.className = "btn peq"; ab.textContent = "Abrir"; ab.addEventListener("click", function () { selecionaProjeto(p.id); });
    ac.appendChild(ab); c.appendChild(t); c.appendChild(m); c.appendChild(ac); gr.appendChild(c);
    desenhaLamina(cv.getContext("2d"), p.slides[0], p, { escala: esc * 2 });
  });
  pg.appendChild(gr);
}

// ---------- textos ----------
var TIPOS_TEXTO = { legenda: "Legenda", roteiro: "Roteiro de reels", ideia: "Ideia", outro: "Outro" };
var COLECOES = {
  legendas: { pg: "pg-textos", titulo: "Legendas", tipos: ["legenda", "ideia", "outro"], novo: "legenda", nomeNovo: "Nova legenda",
    sub: "A legenda de cada conteúdo, no seu tom. Gere a partir de um carrossel ou story, edite e copie para o Instagram.",
    vazio: "Nenhuma legenda ainda. Escolha um conteúdo acima e clique em \"Gerar legenda\"." },
  reels: { pg: "pg-reels", titulo: "Reels", tipos: ["roteiro"], novo: "roteiro", nomeNovo: "Novo roteiro",
    sub: "Roteiros de reels: cenas, falas e o texto que aparece na tela. Escreva o texto corrido na aba Roteiro e escolha Reels, ou crie aqui.",
    vazio: "Nenhum roteiro de reels ainda. Na aba Roteiro, escolha Reels e clique em Gerar." }
};
function nomeProjeto(id) { var p = S.projetos.find(function (x) { return x.id === id; }); return p ? p.nome : ""; }
function pintaColecao(chave) {
  var C = COLECOES[chave], pg = $(C.pg); pg.textContent = "";
  var h = document.createElement("h2"); h.textContent = C.titulo; pg.appendChild(h);
  var sub = document.createElement("p"); sub.className = "sub"; sub.textContent = C.sub; pg.appendChild(sub);
  var barra = document.createElement("div"); barra.className = "filtros barra-colecao";
  if (chave === "legendas") {
    var sp = document.createElement("select"); sp.setAttribute("aria-label", "Conteúdo"); sp.style.width = "auto"; sp.style.minWidth = "220px";
    S.projetos.forEach(function (p) { var o = document.createElement("option"); o.value = p.id; o.textContent = (p.formato === "story" ? "Story: " : "Carrossel: ") + p.nome; sp.appendChild(o); });
    if (S.atual) sp.value = S.atual;
    var gl = document.createElement("button"); gl.className = "btn cheio peq"; gl.type = "button"; gl.textContent = "Gerar legenda"; gl.disabled = !cap.sample || !S.projetos.length;
    gl.addEventListener("click", function () { gerarLegenda(sp.value, gl); });
    barra.appendChild(sp); barra.appendChild(gl);
  }
  var nv = document.createElement("button"); nv.className = "btn peq"; nv.textContent = C.nomeNovo; nv.style.marginLeft = "auto";
  nv.addEventListener("click", function () {
    var t = { id: uid("t"), tipo: C.novo, titulo: C.nomeNovo, conteudo: "", projeto: chave === "legendas" ? S.atual : null, criado: Date.now() };
    S.textos.unshift(t); S.textoSel = t.id; agendaSalvar("texto", t); pintaColecao(chave);
  });
  barra.appendChild(nv); pg.appendChild(barra);
  var grade = document.createElement("div"); grade.className = "textos";
  var lista = document.createElement("div"); lista.className = "lista-textos";
  var itens = S.textos.filter(function (t) { return C.tipos.indexOf(t.tipo) >= 0; });
  if (!itens.some(function (t) { return t.id === S.textoSel; })) S.textoSel = itens[0] ? itens[0].id : null;
  if (!itens.length) { var v = document.createElement("div"); v.className = "vazio"; v.textContent = C.vazio; lista.appendChild(v); }
  itens.forEach(function (t) {
    var b = document.createElement("button"); b.type = "button"; b.className = "item-texto"; b.setAttribute("aria-current", t.id === S.textoSel ? "true" : "false");
    var a = document.createElement("span"); a.className = "t"; a.textContent = t.titulo || "(sem título)";
    var m = document.createElement("span"); m.className = "m";
    var np = t.projeto ? nomeProjeto(t.projeto) : "";
    m.textContent = np ? "de " + np : (t.tipo === "ideia" ? "Ideia" : (chave === "reels" ? "Roteiro" : "Legenda"));
    b.appendChild(a); b.appendChild(m);
    b.addEventListener("click", function () { S.textoSel = t.id; pintaColecao(chave); });
    lista.appendChild(b);
  });
  var ed = document.createElement("div"); ed.className = "editor-texto";
  var t = S.textos.find(function (x) { return x.id === S.textoSel; });
  if (t) {
    var inT = document.createElement("input"); inT.type = "text"; inT.value = t.titulo; inT.setAttribute("aria-label", "Título");
    inT.addEventListener("input", function () { t.titulo = inT.value; agendaSalvar("texto", t); });
    ed.appendChild(inT);
    var ta = document.createElement("textarea"); ta.value = t.conteudo; ta.setAttribute("aria-label", "Texto");
    var aviso = document.createElement("p"); aviso.className = "ajuda"; aviso.style.color = "var(--aviso)";
    var cont = document.createElement("p"); cont.className = "ajuda";
    function conta() { var n = ta.value.length; cont.textContent = n + " caracteres" + (chave === "legendas" && n > 2200 ? " (o Instagram aceita até 2.200)" : ""); }
    ta.addEventListener("input", function () { t.conteudo = ta.value; agendaSalvar("texto", t); EMOJI_RE.lastIndex = 0; aviso.textContent = EMOJI_RE.test(ta.value) ? "Há emoji neste texto. Remova antes de publicar." : ""; EMOJI_RE.lastIndex = 0; conta(); });
    ed.appendChild(ta); ed.appendChild(cont); ed.appendChild(aviso); conta();
    var l2 = document.createElement("div"); l2.className = "linha acoes-texto";
    function btn(txt, fn, cls) { var b = document.createElement("button"); b.className = "btn peq " + (cls || ""); b.style.flex = "0 0 auto"; b.textContent = txt; b.addEventListener("click", fn); l2.appendChild(b); }
    btn("Copiar", function () { copiar(ta.value); }, "cheio");
    btn("Melhorar com Claude", function () { pedeAoClaude("Melhore este " + (chave === "reels" ? "roteiro de reels" : "texto de legenda") + " no meu tom de voz, mantendo a ideia, e salve como nova versão com salvarTexto (tipo " + (chave === "reels" ? "roteiro" : "legenda") + ").\n\n" + t.conteudo); });
    if (t.projeto && nomeProjeto(t.projeto)) btn("Abrir o conteúdo", function () { selecionaProjeto(t.projeto); });
    btn("Excluir", function () { S.textos = S.textos.filter(function (x) { return x.id !== t.id; }); apagarRegistro("texto", t.id); S.textoSel = null; pintaColecao(chave); }, "suave");
    ed.appendChild(l2);
  } else { var v2 = document.createElement("div"); v2.className = "vazio"; v2.textContent = "Escolha um item na lista ou crie um novo."; ed.appendChild(v2); }
  grade.appendChild(lista); grade.appendChild(ed); pg.appendChild(grade);
}
function pintaTextos() { pintaColecao(S.secao === "reels" ? "reels" : "legendas"); }
async function gerarLegenda(projId, botao) {
  var p = S.projetos.find(function (x) { return x.id === projId; });
  if (!p || !cap.sample) return;
  botao.disabled = true; botao.textContent = "Escrevendo..."; setStatus("Claude escrevendo");
  try {
    var txt = p.slides.map(function (s, i) { return (i + 1) + ". " + [s.rel, s.titulo, s.subtitulo].filter(Boolean).join(" / ").replace(/\*\*/g, ""); }).join("\n");
    var r = await cap.sample(REGRAS_IDENTIDADE + "\n\nEscreva a legenda do Instagram para este " + (p.formato === "story" ? "story" : "carrossel") + ". Curta, no meu tom, em minúsculas, linhas curtas, sem emoji, no máximo 3 hashtags no fim se fizer sentido, terminando com um convite suave. Responda só com a legenda.\n\nLâminas:\n" + txt, { cache: false });
    var t = { id: uid("t"), tipo: "legenda", titulo: "Legenda: " + p.nome, conteudo: limpaEmoji(r.text || "").trim(), projeto: p.id, criado: Date.now() };
    S.textos.unshift(t); S.textoSel = t.id; agendaSalvar("texto", t); toast("Legenda pronta.");
  } catch (e) { toast("Não consegui gerar agora. " + ((e && e.message) || "")); }
  setStatus("salvo"); if (S.secao === "legendas") pintaColecao("legendas");
}
function copiar(txt) {
  function fallback() {
    var ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; } ta.remove(); toast(ok ? "Copiado." : "Não consegui copiar. Selecione o texto e copie manualmente.");
  }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { toast("Copiado."); }, fallback); else fallback();
}

// ---------- fotos ----------

// ---------- ajustes de foto (não destrutivos) ----------
var AJ_CAMPOS = [["luz", "Luz", "mais escura", "mais clara"], ["contraste", "Contraste", "mais suave", "mais marcado"], ["sombras", "Sombras", "mais fundas", "mais abertas"], ["realces", "Realces", "recupera o claro", "mais brilho"], ["temp", "Temperatura", "mais fria", "mais quente"], ["sat", "Saturação", "mais neutra", "mais cor"]];
var ajCache = {};
function ajusteDe(f) { var a = (f && f.ajuste) || {}, o = {}; AJ_CAMPOS.forEach(function (c) { o[c[0]] = Math.max(-100, Math.min(100, Number(a[c[0]]) || 0)); }); return o; }
function temAjuste(a) { return AJ_CAMPOS.some(function (c) { return a[c[0]]; }); }
function chaveAj(a) { return AJ_CAMPOS.map(function (c) { return a[c[0]]; }).join(","); }
// Tratamentos automáticos (aproximação no navegador do tratamento de cor da identidade:
// fundo/ambiente puxados para cinza neutro e frio; pele e lábios preservados).
var TRAT = {
  original: { nome: "Original", desc: "Sem tratamento." },
  base: { nome: "Base", desc: "Leve. Esfria o ambiente e doma cores vivas. Pele e lábios intactos.", des: 0.34, pal: 0.12 },
  mediano: { nome: "Mediano", desc: "Fundo quente vira cinza frio da paleta. Pele e lábios intactos.", des: 0.34, pal: 0.30, regiao: true }
};
function versaoDe(f) { var v = f && f.versao; return TRAT[v] ? v : "original"; }
function temProc(f) { return versaoDe(f) !== "original" || temAjuste(ajusteDe(f)); }
// cinzas frios da paleta (grafite -> cinza claro), indexados pela luminância
var PAL_Y = [0, 34, 73, 151, 203, 240, 255], PAL_C = [[16, 18, 20], [31, 34, 40], [69, 73, 83], [145, 152, 160], [199, 205, 211], [237, 240, 240], [244, 246, 246]];
function tomPaleta(Y, o) {
  var i = 1; while (i < PAL_Y.length - 1 && Y > PAL_Y[i]) i++;
  var t = (Y - PAL_Y[i - 1]) / (PAL_Y[i] - PAL_Y[i - 1]), a = PAL_C[i - 1], b = PAL_C[i];
  var r = a[0] + (b[0] - a[0]) * t, g = a[1] + (b[1] - a[1]) * t, bl = a[2] + (b[2] - a[2]) * t;
  var y2 = 0.299 * r + 0.587 * g + 0.114 * bl || 1, k = Y / y2;
  o[0] = r * k; o[1] = g * k; o[2] = bl * k;
}
function sstep(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function matizSat(r, g, b, o) {
  var mx = Math.max(r, g, b), mn = Math.min(r, g, b), df = mx - mn, h = 0;
  if (df) { if (mx === r) h = 60 * (((g - b) / df) % 6); else if (mx === g) h = 60 * ((b - r) / df + 2); else h = 60 * ((r - g) / df + 4); if (h < 0) h += 360; }
  o[0] = h; o[1] = mx ? df / mx : 0;
}
function pesoPele(h, s, Y) {
  var hw = h <= 8 ? 0.6 + 0.4 * (h / 8) : h <= 40 ? 1 : h <= 58 ? (58 - h) / 18 : 0;
  if (h >= 345) hw = Math.max(hw, 0.7);
  var sw = s < 0.05 ? 0 : s < 0.14 ? (s - 0.05) / 0.09 : s <= 0.7 ? 1 : Math.max(0, (0.9 - s) / 0.2);
  var yw = Y < 25 ? Y / 25 : 1;
  return hw * sw * yw;
}
function pesoLabio(h, s) { return (h >= 335 || h <= 12) && s > 0.28 ? Math.min(1, (s - 0.28) / 0.15) : 0; }
function desfoca(m, w, h, r) {
  if (r < 1) return m;
  var t = new Float32Array(m.length), x, y, i, acc, n = 2 * r + 1;
  for (var pass = 0; pass < 2; pass++) {
    for (y = 0; y < h; y++) { acc = 0; var o = y * w; for (i = -r; i <= r; i++) acc += m[o + Math.min(w - 1, Math.max(0, i))]; for (x = 0; x < w; x++) { t[o + x] = acc / n; acc += m[o + Math.min(w - 1, x + r + 1)] - m[o + Math.max(0, x - r)]; } }
    for (x = 0; x < w; x++) { acc = 0; for (i = -r; i <= r; i++) acc += t[Math.min(h - 1, Math.max(0, i)) * w + x]; for (y = 0; y < h; y++) { m[y * w + x] = acc / n; acc += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
  }
  return m;
}
// sementes: cores do fundo liso (parede, madeira, cortina), medidas dentro das caixas que o Claude indica na análise da foto
function acharSementes(d, w, h, an) {
  var out = [], hs = [0, 0];
  var caixas = an && an.sementes && an.sementes.length ? an.sementes : null;
  if (caixas) {
    caixas.slice(0, 3).forEach(function (c) {
      var x0 = Math.max(0, Math.floor(c.x * w)), y0 = Math.max(0, Math.floor(c.y * h)), x1 = Math.min(w, Math.ceil((c.x + c.w) * w)), y1 = Math.min(h, Math.ceil((c.y + c.h) * h));
      var sx = 0, sy = 0, ss = 0, n = 0;
      for (var y = y0; y < y1; y += 2) for (var x = x0; x < x1; x += 2) { var p = (y * w + x) * 4; matizSat(d[p], d[p + 1], d[p + 2], hs); sx += Math.cos(hs[0] * Math.PI / 180); sy += Math.sin(hs[0] * Math.PI / 180); ss += hs[1]; n++; }
      if (n < 20) return;
      var hm = Math.atan2(sy, sx) * 180 / Math.PI; if (hm < 0) hm += 360;
      if (ss / n >= 0.1) out.push({ h: hm, s: ss / n });
    });
    return out;
  }
  return out; // sem a análise do Claude não há região: só a harmonização global (evita pintar pele por engano)
}
function aplicaTrat(d, w, h, T, an) {
  var n = w * h, hs = [0, 0], tom = [0, 0, 0], p, i;
  var sementes = T.regiao ? acharSementes(d, w, h, an) : [];
  // máscara de pessoas: só aperta a tolerância ao redor delas, nunca decide sozinha (sem retângulo nem halo)
  var pessoa = null;
  if (sementes.length && an && an.pessoas && an.pessoas.length) {
    pessoa = new Float32Array(n);
    an.pessoas.slice(0, 6).forEach(function (q) {
      var cx = (q.x + q.w / 2) * w, cy = (q.y + q.h / 2) * h, rx = Math.max(2, q.w * w / 2), ry = Math.max(2, q.h * h / 2);
      var x0 = Math.max(0, Math.floor(cx - rx * 1.3)), x1 = Math.min(w, Math.ceil(cx + rx * 1.3)), y0 = Math.max(0, Math.floor(cy - ry * 1.3)), y1 = Math.min(h, Math.ceil(cy + ry * 1.3));
      for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
        var e = Math.sqrt(((x - cx) / rx) * ((x - cx) / rx) + ((y - cy) / ry) * ((y - cy) / ry)), v = 1 - sstep(0.85, 1.25, e);
        if (v > pessoa[y * w + x]) pessoa[y * w + x] = v;
      }
    });
  }
  var rosto = null;
  if (sementes.length && an && an.rostos && an.rostos.length) {
    rosto = new Float32Array(n);
    an.rostos.slice(0, 6).forEach(function (q) {
      var cx = (q.x + q.w / 2) * w, cy = (q.y + q.h / 2) * h, rx = Math.max(2, q.w * w / 2), ry = Math.max(2, q.h * h / 2);
      var x0 = Math.max(0, Math.floor(cx - rx * 1.4)), x1 = Math.min(w, Math.ceil(cx + rx * 1.4)), y0 = Math.max(0, Math.floor(cy - ry * 1.4)), y1 = Math.min(h, Math.ceil(cy + ry * 1.4));
      for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
        var e = Math.sqrt(((x - cx) / rx) * ((x - cx) / rx) + ((y - cy) / ry) * ((y - cy) / ry)), v = 1 - sstep(0.9, 1.3, e);
        if (v > rosto[y * w + x]) rosto[y * w + x] = v;
      }
    });
  }
  // peso de fundo por distância de cor às sementes
  var wbg = null;
  if (sementes.length) {
    wbg = new Float32Array(n);
    for (i = 0; i < n; i++) {
      p = i * 4; matizSat(d[p], d[p + 1], d[p + 2], hs);
      var Y0 = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
      if (hs[1] < 0.05 || Y0 < 12) continue;
      var best = 0, tol = pessoa ? 1 - 0.3 * pessoa[i] : 1;
      for (var k = 0; k < sementes.length; k++) {
        var dh = Math.abs(hs[0] - sementes[k].h); if (dh > 180) dh = 360 - dh;
        var dist = Math.sqrt((dh / (14 * tol)) * (dh / (14 * tol)) + ((hs[1] - sementes[k].s) / (0.18 * tol)) * ((hs[1] - sementes[k].s) / (0.18 * tol)));
        var v = 1 - sstep(0.8, 1.4, dist); if (v > best) best = v;
      }
      wbg[i] = rosto ? best * (1 - rosto[i]) : best;
    }
    desfoca(wbg, w, h, Math.max(1, Math.round(Math.min(w, h) * 0.006)));
  }
  for (i = 0; i < n; i++) {
    p = i * 4; var r = d[p], g = d[p + 1], b = d[p + 2];
    matizSat(r, g, b, hs);
    var Y = 0.299 * r + 0.587 * g + 0.114 * b, sat = hs[1];
    var pele = pesoPele(hs[0], sat, Y), labio = pesoLabio(hs[0], sat), prot = Math.max(pele, labio);
    tomPaleta(Y, tom);
    // harmonização global: croma reduzido, mais nas cores muito vivas; pele e lábios quase intactos
    var k1 = T.des * (1 - 0.92 * prot);
    if (prot < 0.5 && sat > 0.55) k1 = Math.min(0.9, k1 + (sat - 0.55) * 0.9);
    // cinzas da paleta nos pixels quase neutros
    var neutro = 1 - sstep(0.04, 0.2, sat), kp = T.pal * neutro * (1 - prot);
    var m = 1 - (1 - k1) * (1 - kp);
    r += (tom[0] - r) * m; g += (tom[1] - g) * m; b += (tom[2] - b) * m;
    // região de fundo (semente): vira o cinza frio da paleta, mantendo luz e sombra e ~25% do croma
    if (wbg && wbg[i] > 0.002) {
      var wv = wbg[i] * (1 - 0.85 * labio), r0 = d[p], g0 = d[p + 1], b0 = d[p + 2];
      var kk = 0.88 * wv;
      r += (tom[0] * 0.8 + r0 * 0.2 - r) * kk; g += (tom[1] * 0.8 + g0 * 0.2 - g) * kk; b += (tom[2] * 0.8 + b0 * 0.2 - b) * kk;
    }
    d[p] = r; d[p + 1] = g; d[p + 2] = b;
  }
}
function processa(im, a, maxLado, versao, an) {
  var T = TRAT[versao] && TRAT[versao].des ? TRAT[versao] : null;
  var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(1, (maxLado || 2400) / Math.max(w, h));
  var cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
  var cx = cv.getContext("2d"); cx.drawImage(im, 0, 0, cv.width, cv.height);
  var man = temAjuste(a);
  if (!man && !T) return cv;
  var id; try { id = cx.getImageData(0, 0, cv.width, cv.height); } catch (e) { return cv; }
  var d = id.data;
  if (T) aplicaTrat(d, cv.width, cv.height, T, an);
  if (man) {
    var lut = new Uint8ClampedArray(256);
    var g = Math.pow(2, -a.luz / 100), kc = 1 + a.contraste / 100 * 0.7, sh = a.sombras / 100, hl = a.realces / 100;
    for (var i = 0; i < 256; i++) {
      var v = Math.pow(i / 255, g);
      v = v + sh * 2 * v * (1 - v) * (1 - v);
      v = v + hl * 2 * v * v * (1 - v);
      v = 0.5 + (v - 0.5) * kc;
      lut[i] = Math.round(Math.max(0, Math.min(1, v)) * 255);
    }
    var t = a.temp / 100 * 18, s = 1 + a.sat / 100;
    for (var p = 0; p < d.length; p += 4) {
      var r = lut[d[p]] + t, gg = lut[d[p + 1]] + t * 0.2, b = lut[d[p + 2]] - t;
      if (s !== 1) { var l = 0.299 * r + 0.587 * gg + 0.114 * b; r = l + (r - l) * s; gg = l + (gg - l) * s; b = l + (b - l) * s; }
      d[p] = r; d[p + 1] = gg; d[p + 2] = b;
    }
  }
  cx.putImageData(id, 0, 0);
  return cv;
}
function imgAjustada(im, sf) {
  var f = fotoPorId(sf.id), a = ajusteDe(f), v = versaoDe(f);
  if (!temProc(f)) return im;
  var k = chaveAj(a) + "|" + v + "|" + (f.analise ? f.analise.v || 1 : 0), c = ajCache[sf.url];
  if (!c || c.k !== k) { c = ajCache[sf.url] = { k: k, cv: processa(im, a, 2400, v, f.analise) }; }
  return c.cv;
}
function carregaImg(url) {
  return new Promise(function (res, rej) {
    var c = imgCache[url]; if (c && c.complete && c.naturalWidth) { res(c); return; }
    var im = new Image(); im.crossOrigin = "anonymous";
    im.onload = function () { imgCache[url] = im; res(im); };
    im.onerror = function () { rej(new Error("não consegui abrir a foto")); };
    im.src = url;
  });
}
function usosFoto(f) { var n = 0; S.projetos.forEach(function (p) { p.slides.forEach(function (s) { if (s.foto && s.foto.id === f.id) n++; }); }); return n; }
function estadoFoto(f) {
  if ((f.pedidos || []).some(function (p) { return p.status === "pendente"; })) return ["Ajuste pedido", "pedido"];
  if (f.tratada) return ["Tratada", "tratada"];
  if (versaoDe(f) !== "original") return [TRAT[versaoDe(f)].nome + (temAjuste(ajusteDe(f)) ? " + ajustes" : ""), "ajustada"];
  if (temAjuste(ajusteDe(f))) return ["Ajustada", "ajustada"];
  return ["Original", "original"];
}
function thumbFoto(f, cls) {
  var a = ajusteDe(f);
  if (!temProc(f)) { var im = document.createElement("img"); im.src = f.url; im.alt = f.nome || "foto"; if (cls) im.className = cls; return im; }
  var cv = document.createElement("canvas"); cv.className = "thumb " + (cls || "");
  carregaImg(f.url).then(function (img) { var p = processa(img, a, 420, versaoDe(f), f.analise); cv.width = p.width; cv.height = p.height; cv.getContext("2d").drawImage(p, 0, 0); }).catch(function () {});
  return cv;
}

function pintaFotos() {
  var fa = S.fotoAberta && fotoPorId(S.fotoAberta);
  if (fa) { pintaEditorFoto(fa); return; }
  S.fotoAberta = null;
  var pg = $("pg-fotos"); pg.textContent = "";
  var h = document.createElement("h2"); h.textContent = "Fotos"; pg.appendChild(h);
  var sub = document.createElement("p"); sub.className = "sub";
  sub.textContent = "Seu banco de imagens. Clique numa foto para ajustar, pedir uma alteração ao Claude ou subir a versão tratada.";
  pg.appendChild(sub);
  var l = document.createElement("div"); l.className = "linha"; l.style.marginBottom = "16px";
  var up = document.createElement("input"); up.type = "file"; up.accept = "image/*"; up.multiple = true; up.hidden = true;
  var bu = document.createElement("button"); bu.className = "btn cheio"; bu.style.flex = "0 0 auto"; bu.textContent = "Subir fotos";
  bu.addEventListener("click", function () { up.click(); });
  up.addEventListener("change", function () { subirFotos(Array.prototype.slice.call(up.files)); up.value = ""; });
  var cnt = document.createElement("span"); cnt.className = "ajuda"; cnt.style.flex = "0 0 auto"; cnt.textContent = S.fotos.length ? S.fotos.length + (S.fotos.length === 1 ? " foto" : " fotos") : "";
  l.appendChild(bu); l.appendChild(cnt); l.appendChild(up);
  var sp = document.createElement("span"); l.appendChild(sp); pg.appendChild(l);
  if (!cap.assets) { var av = document.createElement("p"); av.className = "ajuda"; av.style.marginBottom = "12px"; av.textContent = "O envio permanente de fotos não está disponível nesta visualização. As fotos valem só até você fechar a página."; pg.appendChild(av); }
  if (!S.fotos.length) { var v = document.createElement("div"); v.className = "vazio"; v.textContent = "Nenhuma foto no banco ainda."; pg.appendChild(v); return; }
  var gr = document.createElement("div"); gr.className = "grade-fotos";
  S.fotos.forEach(function (f) {
    var c = document.createElement("div"); c.className = "foto";
    var abre = function () { S.fotoAberta = f.id; pintaFotos(); window.scrollTo(0, 0); };
    var vis = document.createElement("button"); vis.type = "button"; vis.className = "foto-vis"; vis.title = "Editar esta foto";
    vis.appendChild(thumbFoto(f)); vis.addEventListener("click", abre);
    var es = estadoFoto(f), bd = document.createElement("span"); bd.className = "selo selo-" + es[1]; bd.textContent = es[0]; vis.appendChild(bd);
    c.appendChild(vis);
    var t = document.createElement("div"); t.className = "t"; t.textContent = f.nome || "foto"; c.appendChild(t);
    var ac = document.createElement("div"); ac.className = "linha";
    var e = document.createElement("button"); e.className = "btn peq cheio"; e.textContent = "Editar"; e.addEventListener("click", abre);
    var u = document.createElement("button"); u.className = "btn peq"; u.textContent = "Usar"; u.title = "Usar na lâmina aberta"; u.addEventListener("click", function () { usarFoto(f); });
    ac.appendChild(e); ac.appendChild(u); c.appendChild(ac); gr.appendChild(c);
  });
  pg.appendChild(gr);
}

function pintaEditorFoto(f) {
  var pg = $("pg-fotos"); pg.textContent = "";
  var a = ajusteDe(f);
  var top = document.createElement("div"); top.className = "fe-topo";
  var volta = document.createElement("button"); volta.className = "btn peq"; volta.type = "button"; volta.textContent = "‹ Banco de fotos";
  volta.addEventListener("click", function () { S.fotoAberta = null; pintaFotos(); });
  var nome = document.createElement("input"); nome.type = "text"; nome.value = f.nome || ""; nome.setAttribute("aria-label", "Nome da foto"); nome.className = "fe-nome";
  nome.addEventListener("input", function () { f.nome = nome.value; agendaSalvar("foto", f); });
  var es = estadoFoto(f), bd = document.createElement("span"); bd.className = "selo selo-" + es[1]; bd.textContent = es[0];
  top.appendChild(volta); top.appendChild(nome); top.appendChild(bd); pg.appendChild(top);

  var grade = document.createElement("div"); grade.className = "foto-editor"; pg.appendChild(grade);
  // ---- prévia ----
  var esq = document.createElement("div"); esq.className = "fe-tela";
  var cv = document.createElement("canvas"); cv.setAttribute("aria-label", "Prévia da foto"); esq.appendChild(cv);
  var dica = document.createElement("div"); dica.className = "fe-dica";
  var comp = document.createElement("button"); comp.type = "button"; comp.className = "btn peq"; comp.textContent = "Segure para ver o original";
  var nu = usosFoto(f), us = document.createElement("span"); us.className = "ajuda"; us.textContent = nu ? "Usada em " + nu + (nu === 1 ? " card" : " cards") : "Ainda não usada em nenhum card";
  dica.appendChild(comp); dica.appendChild(us); esq.appendChild(dica);
  grade.appendChild(esq);
  var base = null, original = false, pend = 0;
  function desenha() {
    pend = 0; if (!base) return;
    var src = original ? processa(base, ajusteDe({}), 1100, "original") : processa(base, ajusteDe(f), 1100, versaoDe(f), f.analise);
    cv.width = src.width; cv.height = src.height; cv.getContext("2d").drawImage(src, 0, 0);
  }
  function agenda() { if (!pend) pend = requestAnimationFrame(desenha); }
  carregaImg(f.url).then(function (im) { base = im; desenha(); }).catch(function () { toast("Não consegui abrir esta foto."); });
  function mostraOrig(v) { original = v; comp.classList.toggle("ativo", v); desenha(); }
  comp.addEventListener("pointerdown", function () { mostraOrig(true); });
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { comp.addEventListener(ev, function () { if (original) mostraOrig(false); }); });

  // ---- painel ----
  var dir = document.createElement("div"); dir.className = "fe-painel"; grade.appendChild(dir);
  function bloco(tit, txt) { var s = document.createElement("section"); s.className = "fe-bloco"; var h = document.createElement("h3"); h.textContent = tit; s.appendChild(h); if (txt) { var p = document.createElement("p"); p.className = "ajuda"; p.textContent = txt; s.appendChild(p); } dir.appendChild(s); return s; }
  function salvaAj() { f.ajuste = ajusteDe(f); delete ajCache[f.url]; montaTira(); agendaSalvar("foto", f); agenda(); pedeRedesenho(); atualizaSelo(); }
  function atualizaSelo() { var e = estadoFoto(f); bd.className = "selo selo-" + e[1]; bd.textContent = e[0]; }

  // tratamento automático: original | base | mediano
  var bt = bloco("Tratamento da foto", "Aplicado automaticamente ao subir. Escolha qual versão usar nos cards; os ajustes manuais ficam por cima.");
  var tiles = document.createElement("div"); tiles.className = "fe-versoes"; bt.appendChild(tiles);
  var tileEl = {}, tileCv = {};
  ["original", "base", "mediano"].forEach(function (id) {
    var t = document.createElement("button"); t.type = "button"; t.className = "fe-versao"; t.setAttribute("aria-pressed", versaoDe(f) === id ? "true" : "false");
    var c = document.createElement("canvas"); t.appendChild(c);
    var n = document.createElement("b"); n.textContent = TRAT[id].nome; t.appendChild(n);
    var d = document.createElement("small"); d.textContent = TRAT[id].desc; t.appendChild(d);
    t.addEventListener("click", function () {
      f.versao = id; delete ajCache[f.url]; agendaSalvar("foto", f); montaTira(); pedeRedesenho();
      Object.keys(tileEl).forEach(function (k) { tileEl[k].setAttribute("aria-pressed", k === id ? "true" : "false"); });
      atualizaSelo(); agenda();
    });
    tileEl[id] = t; tileCv[id] = c; tiles.appendChild(t);
  });
  function pintaTiles() {
    carregaImg(f.url).then(function (img) { Object.keys(tileCv).forEach(function (id) { var c = tileCv[id], p = processa(img, ajusteDe({}), 240, id, f.analise); c.width = p.width; c.height = p.height; c.getContext("2d").drawImage(p, 0, 0); }); }).catch(function () {});
  }
  pintaTiles();
  var la0 = document.createElement("div"); la0.className = "linha fe-acoes";
  var msgA = document.createElement("span"); msgA.className = "ajuda"; msgA.style.flex = "1 1 160px";
  var bAn = document.createElement("button"); bAn.type = "button"; bAn.className = "btn peq suave"; bAn.textContent = "Analisar de novo"; bAn.disabled = !cap.sample;
  function textoAnalise() {
    if (f.analisando) return "O Claude está analisando a foto (fundo e rostos)...";
    if (f.analise) return "Análise feita: " + (f.analise.sementes.length ? "fundo " + (f.analise.sementes.length === 1 ? "identificado" : "em " + f.analise.sementes.length + " áreas") : "fundo já neutro") + ", " + f.analise.rostos.length + (f.analise.rostos.length === 1 ? " rosto protegido." : " rostos protegidos.");
    return cap.sample ? "Ainda sem análise. O Mediano só esfria o ambiente em geral até o Claude analisar." : "Sem o Claude nesta visualização, o Mediano só esfria o ambiente em geral.";
  }
  msgA.textContent = textoAnalise();
  bAn.addEventListener("click", async function () { f.analisando = true; msgA.textContent = textoAnalise(); await analisaFoto(f); msgA.textContent = textoAnalise(); pintaTiles(); agenda(); });
  la0.appendChild(msgA); la0.appendChild(bAn); bt.appendChild(la0);
  // pedir ao Claude
  var bp = bloco("Pedir uma alteração", "Escreva ou dite o que quer mudar nesta foto.");
  var ped = document.createElement("textarea"); ped.rows = 3; ped.placeholder = "Ex.: o rosto está escuro, clareia sem estourar a pele"; ped.setAttribute("aria-label", "Pedido de alteração"); bp.appendChild(ped);
  var cps = document.createElement("div"); cps.className = "fe-chips";
  ["clarear o rosto", "tirar o tom amarelado", "fundo mais cinza", "suavizar sombras", "mais natural", "mais contraste", "recorte mais fechado"].forEach(function (t) {
    var c = document.createElement("button"); c.type = "button"; c.className = "chip"; c.textContent = t;
    c.addEventListener("click", function () { ped.value = ped.value.trim() ? ped.value.trim().replace(/[.,;]$/, "") + ", " + t : t; ped.focus(); });
    cps.appendChild(c);
  });
  bp.appendChild(cps);
  var la = document.createElement("div"); la.className = "linha fe-acoes";
  var bAj = document.createElement("button"); bAj.type = "button"; bAj.className = "btn cheio peq"; bAj.textContent = "Ajustar agora"; bAj.disabled = !cap.sample;
  bAj.title = "O Claude olha a foto e mexe nos ajustes finos abaixo";
  var bTr = document.createElement("button"); bTr.type = "button"; bTr.className = "btn peq"; bTr.textContent = "Enviar para o tratamento completo";
  bTr.title = "Fica guardado aqui; eu faço na conversa de trabalho, com recorte de regiões";
  la.appendChild(bAj); la.appendChild(bTr); bp.appendChild(la);
  var msg = document.createElement("p"); msg.className = "ajuda fe-msg"; bp.appendChild(msg);
  bAj.addEventListener("click", async function () {
    var t = ped.value.trim(); if (!t) { toast("Escreva ou dite o que quer mudar."); ped.focus(); return; }
    bAj.disabled = true; bAj.textContent = "Olhando a foto..."; msg.textContent = "";
    try {
      var blob = await miniBlob(f);
      var r = await cap.sample.json("Você ajusta fotos de um dentista que faz harmonização facial, para o Instagram. Identidade: tons neutros, cinzas predominando, pele natural, nada amarelado, nada exagerado.\nAjustes globais disponíveis, de -100 a 100: luz, contraste, sombras (positivo abre as sombras), realces (negativo recupera áreas claras), temp (negativo mais fria, positivo mais quente), sat (negativo mais neutra).\nValores atuais: " + JSON.stringify(ajusteDe(f)) + "\nPedido: " + t + "\nDevolva os NOVOS valores totais, moderados (em geral entre -40 e 40). Se o pedido exigir edição localizada (só o rosto, só o fundo, recorte, remover algo), faça o melhor possível com ajustes globais e marque precisaTratamento como true.\nResponda apenas JSON: {\"luz\":0,\"contraste\":0,\"sombras\":0,\"realces\":0,\"temp\":0,\"sat\":0,\"comentario\":\"frase curta em português\",\"precisaTratamento\":false}", { images: [blob], cache: false });
      var n = {}; AJ_CAMPOS.forEach(function (c) { n[c[0]] = Math.max(-100, Math.min(100, Math.round(Number(r[c[0]]) || 0))); });
      f.ajuste = n; salvaAj(); sincroniza();
      msg.textContent = (r.comentario ? limpaEmoji(String(r.comentario)) : "Ajustado.") + (r.precisaTratamento ? " Para ficar perfeito, este pedido precisa do tratamento completo: use o botão ao lado." : "");
    } catch (e) { msg.textContent = "Não consegui ajustar agora. " + ((e && e.message) || ""); }
    bAj.disabled = !cap.sample; bAj.textContent = "Ajustar agora";
  });
  bTr.addEventListener("click", function () {
    var t = ped.value.trim(); if (!t) { toast("Escreva ou dite o que quer mudar."); ped.focus(); return; }
    f.pedidos = f.pedidos || []; f.pedidos.unshift({ id: uid("p"), texto: t, quando: Date.now(), status: "pendente" });
    agendaSalvar("foto", f); ped.value = ""; pintaPedidos(); atualizaSelo();
    toast("Pedido guardado. Na conversa de trabalho, diga: veja os pedidos das fotos.");
  });
  var lp = document.createElement("div"); lp.className = "fe-pedidos"; bp.appendChild(lp);
  function pintaPedidos() {
    lp.textContent = "";
    (f.pedidos || []).forEach(function (p) {
      var it = document.createElement("div"); it.className = "fe-pedido" + (p.status === "feito" ? " feito" : "");
      var tx = document.createElement("div"); tx.className = "tx"; tx.textContent = p.texto;
      var mt = document.createElement("div"); mt.className = "mt"; mt.textContent = (p.status === "feito" ? "feito" : "aguardando tratamento") + " · " + new Date(p.quando).toLocaleDateString("pt-BR");
      var bt = document.createElement("button"); bt.type = "button"; bt.className = "btn peq suave"; bt.textContent = p.status === "feito" ? "Excluir" : "Marcar feito";
      bt.addEventListener("click", function () {
        if (p.status === "feito") f.pedidos = f.pedidos.filter(function (x) { return x.id !== p.id; }); else p.status = "feito";
        agendaSalvar("foto", f); pintaPedidos(); atualizaSelo();
      });
      var w = document.createElement("div"); w.appendChild(tx); w.appendChild(mt); it.appendChild(w); it.appendChild(bt); lp.appendChild(it);
    });
  }
  pintaPedidos();

  // ajustes finos
  var ba = bloco("Ajustes finos", "Só nesta foto, em todos os cards onde ela aparece. Duplo clique numa barra zera.");
  var atal = document.createElement("div"); atal.className = "fe-chips";
  [["Mais clara", { luz: 12 }], ["Mais escura", { luz: -12 }], ["Menos amarelada", { temp: -12 }], ["Mais neutra", { sat: -15 }], ["Mais contraste", { contraste: 12 }], ["Mais suave", { contraste: -10, sombras: 12 }]].forEach(function (o) {
    var c = document.createElement("button"); c.type = "button"; c.className = "chip"; c.textContent = o[0];
    c.addEventListener("click", function () { var n = ajusteDe(f); for (var k in o[1]) n[k] = Math.max(-100, Math.min(100, n[k] + o[1][k])); f.ajuste = n; salvaAj(); sincroniza(); });
    atal.appendChild(c);
  });
  ba.appendChild(atal);
  var barras = {};
  AJ_CAMPOS.forEach(function (c) {
    var w = document.createElement("div"); w.className = "fe-barra";
    var l = document.createElement("label"); l.textContent = c[1];
    var v = document.createElement("span"); v.className = "val";
    var r = document.createElement("input"); r.type = "range"; r.min = -100; r.max = 100; r.step = 1; r.value = a[c[0]]; r.setAttribute("aria-label", c[1]);
    var ext = document.createElement("div"); ext.className = "ext"; ext.innerHTML = "<span></span><span></span>"; ext.children[0].textContent = c[2]; ext.children[1].textContent = c[3];
    function txt() { var n = Number(r.value); v.textContent = n > 0 ? "+" + n : String(n); }
    r.addEventListener("input", function () { var n = ajusteDe(f); n[c[0]] = Number(r.value); f.ajuste = n; txt(); salvaAj(); });
    r.addEventListener("dblclick", function () { r.value = 0; r.dispatchEvent(new Event("input")); });
    txt(); barras[c[0]] = { r: r, txt: txt };
    var cab = document.createElement("div"); cab.className = "cab"; cab.appendChild(l); cab.appendChild(v);
    w.appendChild(cab); w.appendChild(r); w.appendChild(ext); ba.appendChild(w);
  });
  function sincroniza() { var n = ajusteDe(f); AJ_CAMPOS.forEach(function (c) { barras[c[0]].r.value = n[c[0]]; barras[c[0]].txt(); }); }
  var z = document.createElement("button"); z.type = "button"; z.className = "btn peq suave"; z.textContent = "Zerar ajustes";
  z.addEventListener("click", function () { f.ajuste = {}; salvaAj(); sincroniza(); });
  ba.appendChild(z);

  // versões e ações
  var bv = bloco("Versão tratada", f.urlOriginal ? "Esta foto já tem uma versão tratada. O original continua guardado." : "Quando eu te entregar a foto tratada, suba aqui: ela substitui esta em todos os cards.");
  var up = document.createElement("input"); up.type = "file"; up.accept = "image/*"; up.hidden = true; bv.appendChild(up);
  var lv = document.createElement("div"); lv.className = "linha fe-acoes";
  var bs = document.createElement("button"); bs.type = "button"; bs.className = "btn peq"; bs.textContent = "Subir versão tratada"; bs.addEventListener("click", function () { up.click(); });
  up.addEventListener("change", function () { if (up.files[0]) substituiFoto(f, up.files[0]); up.value = ""; });
  lv.appendChild(bs);
  if (f.urlOriginal) { var bo = document.createElement("button"); bo.type = "button"; bo.className = "btn peq suave"; bo.textContent = "Voltar ao original"; bo.addEventListener("click", function () { voltaOriginal(f); }); lv.appendChild(bo); }
  var ck = document.createElement("label"); ck.className = "fe-check"; var ci = document.createElement("input"); ci.type = "checkbox"; ci.checked = !!f.tratada;
  ci.addEventListener("change", function () { f.tratada = ci.checked; agendaSalvar("foto", f); atualizaSelo(); });
  ck.appendChild(ci); ck.appendChild(document.createTextNode("com tratamento de cor"));
  bv.appendChild(lv); bv.appendChild(ck);

  var bx = document.createElement("div"); bx.className = "linha fe-acoes fe-fim"; dir.appendChild(bx);
  function bt2(t, fn, cls) { var b = document.createElement("button"); b.type = "button"; b.className = "btn peq " + (cls || ""); b.textContent = t; b.addEventListener("click", fn); bx.appendChild(b); return b; }
  bt2("Usar na lâmina", function () { usarFoto(f); }, "cheio");
  var bb = bt2("Baixar", function () { baixaFoto(f); }); bb.disabled = !cap.downloads;
  bt2("Excluir foto", function () { if (confirm("Excluir esta foto do banco?")) { S.fotoAberta = null; removeFoto(f); } }, "suave");
}
async function baixaFoto(f) {
  if (!cap.downloads) { toast("Download indisponível nesta visualização."); return; }
  try {
    var im = await carregaImg(f.url), cv = processa(im, ajusteDe(f), 6000, versaoDe(f), f.analise);
    var blob = await new Promise(function (res) { cv.toBlob(res, "image/jpeg", 0.93); });
    await cap.downloads.save({ filename: (f.nome || "foto").replace(/[^\w\-]+/g, "-") + ".jpg", data: blob });
    toast("Foto salva.");
  } catch (e) { if (!e || e.code !== "declined") toast("Não foi possível salvar: " + ((e && e.message) || "erro")); }
}
function trocaUrl(f, novaUrl) {
  S.projetos.forEach(function (p) {
    var mudou = false;
    p.slides.forEach(function (s) { if (s.foto && s.foto.id === f.id) { s.foto.url = novaUrl; mudou = true; } });
    if (mudou) { p.atualizado = Date.now(); agendaSalvar("projeto", p); }
  });
  f.url = novaUrl; delete ajCache[novaUrl];
}
async function substituiFoto(f, arq) {
  setStatus("enviando foto");
  try {
    var url, aid = null;
    if (cap.assets) { var r = await cap.assets.upload(arq); url = r.url; aid = r.id; } else url = URL.createObjectURL(arq);
    if (!f.urlOriginal) { f.urlOriginal = f.url; f.assetOriginal = f.assetId; }
    else if (f.assetId && f.assetId !== f.assetOriginal && cap.assets) { try { await cap.assets.delete(f.assetId); } catch (e) { /* ignora */ } }
    f.assetId = aid; trocaUrl(f, url); f.ajuste = {}; f.tratada = true; f.versao = "original";
    (f.pedidos || []).forEach(function (p) { p.status = "feito"; });
    agendaSalvar("foto", f); toast("Versão tratada aplicada em todos os cards.");
  } catch (e) { toast("Não consegui enviar: " + ((e && e.message) || "erro")); }
  setStatus("salvo"); pintaFotos(); pedeRedesenho(); if (S.secao !== "fotos") montaTira();
}
async function voltaOriginal(f) {
  if (!f.urlOriginal) return;
  if (cap.assets && f.assetId && f.assetId !== f.assetOriginal) { try { await cap.assets.delete(f.assetId); } catch (e) { /* ignora */ } }
  f.assetId = f.assetOriginal || null; trocaUrl(f, f.urlOriginal); delete f.urlOriginal; delete f.assetOriginal; f.tratada = false; f.versao = "base";
  agendaSalvar("foto", f); toast("Voltou para a foto original."); pintaFotos(); pedeRedesenho();
}

// ---------- análise da foto pelo Claude (fundo, pessoas, rostos) para o tratamento por região ----------
function caixasOk(arr, max) {
  return (Array.isArray(arr) ? arr : []).slice(0, max).map(function (c) {
    var x = Number(c && c.x), y = Number(c && c.y), w = Number(c && c.w), h = Number(c && c.h);
    if (![x, y, w, h].every(isFinite) || w <= 0.01 || h <= 0.01) return null;
    x = Math.min(1, Math.max(0, x)); y = Math.min(1, Math.max(0, y)); w = Math.min(1 - x, w); h = Math.min(1 - y, h);
    return w > 0.01 && h > 0.01 ? { x: x, y: y, w: w, h: h } : null;
  }).filter(Boolean);
}
async function analisaFoto(f) {
  if (!cap.sample || !f || !f.url) return false;
  f.analisando = true;
  try {
    var blob = await miniBlob(f);
    var r = await cap.sample.json("Analise esta foto para um tratamento de cor (fundo e ambiente viram cinza frio; pele e lábios ficam naturais). Responda com caixas normalizadas {x,y,w,h}, valores de 0 a 1, origem no canto superior esquerdo.\n- sementes: até 3 retângulos PEQUENOS e seguros dentro de áreas LISAS do cenário predominante (parede, madeira, cortina, teto, porta) que tenham cor quente ou marcante. Nunca toque em pessoas, pele, cabelo, roupas ou objetos. Lista vazia se o cenário já for neutro ou não houver área lisa.\n- pessoas: uma caixa por pessoa (corpo visível).\n- rostos: uma caixa justa por rosto incluindo o pescoço; se mãos ou braços de pele aparecerem, uma caixa justa para cada.\nResponda apenas JSON: {\"sementes\":[],\"pessoas\":[],\"rostos\":[]}", { images: [blob], cache: false });
    f.analise = { v: ((f.analise && f.analise.v) || 0) + 1, sementes: caixasOk(r.sementes, 3), pessoas: caixasOk(r.pessoas, 6), rostos: caixasOk(r.rostos, 8) };
    delete ajCache[f.url]; f.analisando = false; agendaSalvar("foto", f);
    montaTira(); pedeRedesenho();
    return true;
  } catch (e) { f.analisando = false; return false; }
}
async function subirFotos(arquivos, silencioso) {
  var novas = [];
  for (var i = 0; i < arquivos.length; i++) {
    var arq = arquivos[i];
    var f = { id: uid("f"), nome: arq.name.replace(/\.[^.]+$/, ""), assetId: null, url: null, tratada: false, versao: "base", criado: Date.now() };
    try {
      if (cap.assets) { var r = await cap.assets.upload(arq); f.assetId = r.id; f.url = r.url; }
      else f.url = URL.createObjectURL(arq);
    } catch (e) { toast("Não consegui enviar " + arq.name + (e && e.message ? ": " + e.message : "")); continue; }
    S.fotos.unshift(f); novas.push(f); if (f.assetId) agendaSalvar("foto", f);
  }
  if (S.secao === "fotos") pintaFotos();
  if (novas.length && !silencioso) toast(novas.length === 1 ? "Foto adicionada ao banco." : novas.length + " fotos adicionadas ao banco.");
  if (cap.sample) { (async function () { for (var q = 0; q < novas.length; q++) { await analisaFoto(novas[q]); if (S.secao === "fotos" && !S.fotoAberta) pintaFotos(); } })(); }
  return novas;
}
async function removeFoto(f) {
  S.fotos = S.fotos.filter(function (x) { return x.id !== f.id; });
  if (cap.assets && f.assetId) { try { await cap.assets.delete(f.assetId); } catch (e) { /* ignora */ } }
  if (cap.assets && f.assetOriginal && f.assetOriginal !== f.assetId) { try { await cap.assets.delete(f.assetOriginal); } catch (e) { /* ignora */ } }
  apagarRegistro("foto", f.id); pintaFotos();
}
function usarFoto(f) {
  var p = atual(), s = lamina();
  if (!p || !s) { toast("Abra um carrossel ou story primeiro."); return; }
  s.fundo = "foto"; s.foto = { id: f.id, url: f.url, zoom: 100, x: 0.5, y: 0.5 }; S.sel = "foto";
  mostraSecao(p.formato === "story" ? "stories" : "carrosseis", true);
  toast("Foto aplicada. Arraste para enquadrar.");
  toqueProjeto();
}
function abreSeletorFoto(modo) {
  S.selFotos = {}; pintaSeletor();
  $("sel-foto").classList.add("ativo");
}
function pintaSeletor() {
  var g = $("grade-sel"); g.textContent = "";
  if (!S.fotos.length) { var v = document.createElement("div"); v.className = "vazio"; v.textContent = "O banco está vazio. Use \"Subir fotos\" abaixo."; g.appendChild(v); }
  S.fotos.forEach(function (f) {
    var c = document.createElement("div"); c.className = "foto" + (S.selFotos[f.id] ? " escolhida" : "");
    var im = document.createElement("img"); im.src = f.url; im.alt = f.nome; im.title = "Usar neste card";
    im.addEventListener("click", function () { $("sel-foto").classList.remove("ativo"); usarFoto(f); });
    var t = document.createElement("div"); t.className = "t"; t.textContent = f.nome;
    var lb = document.createElement("label"); lb.className = "marca-sel";
    var ck = document.createElement("input"); ck.type = "checkbox"; ck.checked = !!S.selFotos[f.id]; ck.style.width = "auto";
    ck.addEventListener("change", function () { if (ck.checked) S.selFotos[f.id] = true; else delete S.selFotos[f.id]; c.classList.toggle("escolhida", ck.checked); contaSel(); });
    lb.appendChild(ck); lb.appendChild(document.createTextNode("incluir na distribuição"));
    c.appendChild(im); c.appendChild(t); c.appendChild(lb); g.appendChild(c);
  });
  contaSel();
}
function contaSel() {
  var n = Object.keys(S.selFotos).length, b = $("sel-distribuir");
  b.textContent = n ? "Distribuir " + n + (n === 1 ? " foto" : " fotos") + " nos cards" : "Distribuir nos cards"; b.disabled = !n;
}
function fotoPorId(id) { return S.fotos.find(function (f) { return f.id === id; }); }
function aplicaFotoLamina(s, f, enq) {
  s.fundo = "foto"; s.foto = { id: f.id, url: f.url, zoom: 100, x: 0.5, y: 0.5 };
  if (enq) {
    if (typeof enq.cx === "number") s.foto.x = Math.min(1, Math.max(0, enq.cx));
    if (typeof enq.cy === "number") s.foto.y = Math.min(1, Math.max(0, enq.cy + 0.08));
    if (enq.lado === "esq" || enq.lado === "dir") s.lado = enq.lado;
    if (POS.indexOf(enq.pos) >= 0) s.pos = enq.pos;
    s.bx = null; s.by = null;
  }
}
function distribuirEmOrdem(fotos) {
  var p = atual(); if (!p) return;
  fotos.slice(0, p.slides.length).forEach(function (f, i) { aplicaFotoLamina(p.slides[i], f, null); });
  montaTira(); atualizaPainel(); pedeRedesenho(); toqueProjeto();
}
function miniBlob(f) {
  return new Promise(function (res, rej) {
    var im = new Image(); im.crossOrigin = "anonymous";
    var t = setTimeout(function () { rej(new Error("tempo esgotado")); }, 9000);
    im.onload = function () {
      clearTimeout(t);
      var k = 512 / Math.max(im.naturalWidth, im.naturalHeight), cv = document.createElement("canvas");
      cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
      try { cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); cv.toBlob(function (b) { b ? res(b) : rej(new Error("falha")); }, "image/jpeg", 0.82); } catch (e) { rej(e); }
    };
    im.onerror = function () { clearTimeout(t); rej(new Error("não consegui abrir a foto")); };
    im.src = f.url;
  });
}
async function distribuirFotos(fotos) {
  var p = atual(); if (!p || !fotos.length) return;
  fotos = fotos.slice(0, 8);
  if (!cap.sample) { distribuirEmOrdem(fotos); toast("Distribuí na ordem (o Claude não está disponível aqui)."); return; }
  var lim; try { lim = await cap.sample.limits(); } catch (e) { lim = {}; }
  if (!lim.images) { distribuirEmOrdem(fotos); toast("Distribuí na ordem (análise de imagem indisponível)."); return; }
  setStatus("escolhendo fotos");
  try {
    var blobs = [];
    for (var i = 0; i < fotos.length; i++) blobs.push(await miniBlob(fotos[i]));
    var lams = p.slides.map(function (s, i) { return { n: i + 1, tipo: s.tipo, titulo: s.titulo, subtitulo: s.subtitulo }; });
    var r = await cap.sample.json(
      "Você ajuda a montar um carrossel de Instagram. As imagens anexadas são as fotos disponíveis, numeradas na ordem recebida a partir de 0 (" + fotos.length + " fotos). Lâminas do carrossel:\n" + JSON.stringify(lams) +
      "\n\nEscolha que foto vai em qual lâmina, combinando o clima da foto com o texto. Regras: no máximo uma foto por lâmina; não repita foto; a capa deve receber a melhor foto de rosto; lâminas de conteúdo com texto longo podem ficar sem foto (fundo liso); use todas as fotos se couberem, sem forçar. Para cada atribuição, localize a cabeça da pessoa na foto e informe: cx, cy (centro da cabeça, fração 0 a 1 da largura e altura da foto), lado (\"esq\" ou \"dir\": onde colocar o texto, oposto à cabeça) e pos (\"topo\", \"centro\" ou \"baixo\": região mais calma, longe do rosto e do corpo).\nResponda apenas JSON: {\"atribuicoes\":[{\"lamina\":1,\"foto\":0,\"cx\":0.5,\"cy\":0.3,\"lado\":\"dir\",\"pos\":\"baixo\",\"motivo\":\"frase curta\"}]}",
      { images: blobs, cache: false }
    );
    var usadas = {}, n = 0;
    (r.atribuicoes || []).forEach(function (a) {
      var s = p.slides[Math.round(a.lamina) - 1], f = fotos[Math.round(a.foto)];
      if (!s || !f || usadas[f.id]) return;
      usadas[f.id] = true; aplicaFotoLamina(s, f, a); n++;
    });
    if (!n) { distribuirEmOrdem(fotos); toast("Distribuí na ordem."); }
    else toast(n + (n === 1 ? " foto distribuída" : " fotos distribuídas") + ". Ajuste clicando em cada card.");
  } catch (e) { distribuirEmOrdem(fotos); toast("Não consegui analisar as fotos; distribuí na ordem. " + ((e && e.message) || "")); }
  montaTira(); atualizaPainel(); pedeRedesenho(); toqueProjeto(); setStatus("salvo");
}
function ligaSeletor() {
  $("fechar-sel").addEventListener("click", function () { $("sel-foto").classList.remove("ativo"); });
  $("sel-subir").addEventListener("click", function () { $("sel-arquivo").click(); });
  $("sel-arquivo").addEventListener("change", async function () {
    var arqs = Array.prototype.slice.call(this.files); this.value = "";
    var novas = await subirFotos(arqs); novas.forEach(function (f) { S.selFotos[f.id] = true; }); pintaSeletor();
  });
  $("sel-todas").addEventListener("click", function () { S.fotos.forEach(function (f) { S.selFotos[f.id] = true; }); pintaSeletor(); });
  $("sel-distribuir").addEventListener("click", async function () {
    var fs = S.fotos.filter(function (f) { return S.selFotos[f.id]; });
    $("sel-foto").classList.remove("ativo"); await distribuirFotos(fs);
  });
  $("q-foto-banco").addEventListener("click", function () { abreSeletorFoto(); });
  $("q-foto-todas").addEventListener("click", function () { abreSeletorFoto(); S.fotos.forEach(function (f) { S.selFotos[f.id] = true; }); pintaSeletor(); });
  $("q-foto-subir").addEventListener("click", function () { $("q-arquivo").click(); });
  $("q-arquivo").addEventListener("change", async function () {
    var arqs = Array.prototype.slice.call(this.files); this.value = "";
    var novas = await subirFotos(arqs, true); if (novas[0]) usarFoto(novas[0]);
  });
  $("q-foto-remover").addEventListener("click", function () {
    var s = lamina(); s.foto = null; if (s.fundo === "foto") s.fundo = "escuro"; atualizaPainel(); pedeRedesenho(); toqueProjeto();
  });
  $("q-foto-enq").addEventListener("click", enquadrarComClaude);
  
  $("q-zoom").addEventListener("input", function () { var v = Number(this.value); mudaFoto(function (f) { f.zoom = v; }); $("q-zoom").value = (lamina().foto || {}).zoom || v; });
  $("q-rot").addEventListener("input", function () { var v = Number(this.value); mudaFoto(function (f) { f.rot = v; }); });
  $("q-rot").addEventListener("dblclick", function () { mudaFoto(function (f) { f.rot = 0; }); });
  $("q-rot-esq").addEventListener("click", function () { mudaFoto(function (f) { f.rot = Math.round((f.rot || 0) / 90) * 90 - 90; }); });
  $("q-rot-dir").addEventListener("click", function () { mudaFoto(function (f) { f.rot = Math.round((f.rot || 0) / 90) * 90 + 90; }); });
  $("q-livre").addEventListener("click", function () { mudaFoto(function (f) { f.livre = !f.livre; if (f.livre && !f.fill) f.fill = "desfoque"; if (f.livre && (f.zoom || 100) <= 100) f.zoom = 80; }); });
  $("seg-fill").querySelectorAll("button").forEach(function (b) { b.addEventListener("click", function () { mudaFoto(function (f) { f.fill = b.dataset.fill; f.livre = true; }); }); });
}

// ---------- criar conteúdo (brief -> Claude monta -> você edita) ----------
function pintaCriar() {
  var pg = $("pg-criar"); pg.textContent = ""; var B = S.brief;
  var h = document.createElement("h2"); h.textContent = "Roteiro"; pg.appendChild(h);
  var sub = document.createElement("p"); sub.className = "sub"; sub.textContent = "Cole ou escreva seu texto corrido e escolha o formato. O Claude faz o resto: divide em lâminas (ou em cenas, no reels), escreve a legenda e distribui as fotos. Você só edita."; pg.appendChild(sub);
  var box = document.createElement("div"); box.className = "criar"; pg.appendChild(box);
  var f = document.createElement("div"); f.className = "cartao-form"; box.appendChild(f);
  var txt = document.createElement("textarea"); txt.className = "grande"; txt.rows = 14; txt.value = B.base;
  txt.placeholder = "Escreva aqui do jeito que vier. Pode ser uma ideia solta, um texto inteiro, uma resposta que você daria a um paciente, anotações de um caso.";
  txt.setAttribute("aria-label", "Texto corrido"); txt.addEventListener("input", function () { B.base = txt.value; atualizaContagem(); });
  f.appendChild(txt);
  var rod = document.createElement("div"); rod.className = "rodape"; f.appendChild(rod);
  var seg = document.createElement("div"); seg.className = "seg-simples"; seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Formato");
  [["feed", "Carrossel"], ["story", "Story"], ["reels", "Reels"]].forEach(function (o) {
    var bt = document.createElement("button"); bt.type = "button"; bt.textContent = o[1]; bt.setAttribute("aria-pressed", B.tipo === o[0] ? "true" : "false");
    bt.addEventListener("click", function () { B.tipo = o[0]; seg.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === bt ? "true" : "false"); }); });
    seg.appendChild(bt);
  });
  var gb = document.createElement("button"); gb.className = "btn cheio grande-btn"; gb.type = "button"; gb.textContent = B.gerando ? "Escrevendo..." : "Gerar";
  gb.disabled = B.gerando || !cap.sample; gb.addEventListener("click", gerarConteudo);
  var cont = document.createElement("span"); cont.className = "estado"; cont.id = "criar-contagem";
  var es = document.createElement("span"); es.className = "estado"; es.id = "criar-estado"; es.textContent = !cap.sample ? "O Claude não está disponível nesta visualização." : (B.msg || "");
  rod.appendChild(seg); rod.appendChild(botaoDitar(txt)); rod.appendChild(gb); rod.appendChild(cont); rod.appendChild(es);
  function atualizaContagem() { var n = (B.base.trim().match(/\S+/g) || []).length; cont.textContent = n ? n + (n === 1 ? " palavra" : " palavras") : ""; }
  atualizaContagem();
  var det = document.createElement("details"); det.className = "mais-opcoes";
  var sm = document.createElement("summary"); sm.textContent = "Mais opções"; det.appendChild(sm);
  var dois = document.createElement("div"); dois.className = "dois"; det.appendChild(dois);
  function campo(rot, el) { var w = document.createElement("div"); var l = document.createElement("label"); l.textContent = rot; w.appendChild(l); w.appendChild(el); return w; }
  var sN = document.createElement("select"); [["auto", "O Claude decide"], ["4", "4 lâminas"], ["5", "5 lâminas"], ["6", "6 lâminas"], ["7", "7 lâminas"], ["8", "8 lâminas"]].forEach(function (o) { var op = document.createElement("option"); op.value = o[0]; op.textContent = o[1]; sN.appendChild(op); }); sN.value = B.n; sN.addEventListener("change", function () { B.n = sN.value; });
  var sE = document.createElement("select"); [["regular-bold", "Regular com destaque em Bold"], ["bold", "Tudo Bold"]].forEach(function (o) { var op = document.createElement("option"); op.value = o[0]; op.textContent = o[1]; sE.appendChild(op); }); sE.value = B.estilo; sE.addEventListener("change", function () { B.estilo = sE.value; });
  dois.appendChild(campo("Quantidade de lâminas", sN)); dois.appendChild(campo("Peso das letras", sE));
  var op = document.createElement("div"); op.className = "opcoes"; det.appendChild(op);
  function check(rot, chave) { var l = document.createElement("label"); var c = document.createElement("input"); c.type = "checkbox"; c.checked = !!B[chave]; c.addEventListener("change", function () { B[chave] = c.checked; }); l.appendChild(c); l.appendChild(document.createTextNode(rot)); op.appendChild(l); }
  check("Escrever também a legenda (salva em Textos)", "legenda");
  check("Distribuir as fotos do banco nos cards (se houver)", "fotos");
  f.appendChild(det);
}
async function gerarConteudo() {
  var B = S.brief;
  if (B.tipo === "reels") return gerarReels();
  if (!B.base.trim()) { toast("Escreva ou cole o seu texto primeiro."); return; }
  if (!cap.sample || B.gerando) return;
  B.gerando = true; B.msg = "O Claude está escrevendo. Leva alguns segundos."; pintaCriar(); setStatus("Claude escrevendo");
  var story = B.tipo === "story";
  var prompt = REGRAS_IDENTIDADE + "\n\nCrie um " + (story ? "conjunto de stories (1080x1920)" : "carrossel de Instagram (4:5)") + " " +
    (B.n === "auto" ? "com 5 a 7 lâminas" : "com exatamente " + B.n + " lâminas") + ".\nO texto abaixo é do Moisés e pode ser uma ideia curta ou um texto corrido. Use as palavras dele sempre que possível; organize, enxugue e divida em lâminas, e só complete se faltar. Texto:\n" + B.base.trim() +
    "\n\nCada lâmina tem: tipo (capa|conteudo|fechamento), fundo (escuro|claro, alternando nas de conteúdo), titulo (minúsculas, linhas curtas separadas por \\n, **palavra** para o destaque em negrito), subtitulo (opcional, 1 a 2 linhas), rel (palavra em Relationship; deixe vazio na maioria, use em no máximo uma lâmina), pos (topo|centro|baixo) e lado (esq|dir) variando entre lâminas. A capa tem assinatura true; o fechamento tem assinatura true, logo true e termina com uma pergunta suave. Nada de emoji." +
    (B.legenda ? " Escreva também a legenda do post (curta, no meu tom, sem emoji, com convite suave no fim)." : "") +
    "\nResponda apenas JSON: {\"nome\":\"nome curto do projeto\",\"laminas\":[{\"tipo\":\"capa\",\"fundo\":\"escuro\",\"titulo\":\"\",\"subtitulo\":\"\",\"rel\":\"\",\"pos\":\"baixo\",\"lado\":\"esq\",\"assinatura\":true,\"logo\":false}]" + (B.legenda ? ",\"legenda\":\"\"" : "") + "}";
  try {
    var r = await cap.sample.json(prompt, { cache: false });
    var p = criaProjetoIA({ nome: r.nome || B.base.trim().slice(0, 40), formato: B.tipo, estilo: B.estilo, laminas: r.laminas });
    if (B.legenda && r.legenda) {
      var t = { id: uid("t"), tipo: "legenda", titulo: "Legenda: " + p.nome, conteudo: limpaEmoji(r.legenda), projeto: p.id, criado: Date.now() };
      S.textos.unshift(t); agendaSalvar("texto", t);
    }
    B.gerando = false; B.msg = "";
    toast("Pronto. Agora é só editar.");
    if (B.fotos && S.fotos.length) await distribuirFotos(S.fotos);
  } catch (e) {
    B.gerando = false; B.msg = e && e.code === "rate_limited" ? "Muitos pedidos seguidos. Espere um instante." : "Não consegui gerar agora. " + ((e && e.message) || "");
    if (S.secao === "criar") pintaCriar();
  }
  setStatus("salvo");
}

async function gerarReels() {
  var B = S.brief;
  if (!B.base.trim()) { toast("Escreva ou cole o seu texto primeiro."); return; }
  if (!cap.sample || B.gerando) return;
  B.gerando = true; B.msg = "O Claude está escrevendo o roteiro."; pintaCriar(); setStatus("Claude escrevendo");
  try {
    var r = await cap.sample.json(REGRAS_IDENTIDADE + "\n\nTransforme o texto abaixo em um roteiro de reels de 30 a 60 segundos, falado por mim para a câmera. Use as minhas palavras sempre que possível. Estrutura: gancho nos 3 primeiros segundos, desenvolvimento curto, fechamento com convite suave. Divida em cenas; cada cena tem: o que eu falo, o texto curto que aparece na tela (minúsculas, sem emoji) e uma sugestão de imagem ou enquadramento. Escreva também a legenda do post (curta, sem emoji).\nTexto:\n" + B.base.trim() +
      "\n\nResponda apenas JSON: {\"titulo\":\"\",\"cenas\":[{\"fala\":\"\",\"tela\":\"\",\"imagem\":\"\"}],\"legenda\":\"\"}", { cache: false });
    var cenas = (r.cenas || []).map(function (c, i) {
      return "cena " + (i + 1) + "\nfala: " + limpaEmoji(c.fala || "") + "\nna tela: " + limpaEmoji(c.tela || "") + (c.imagem ? "\nimagem: " + limpaEmoji(c.imagem) : "");
    }).join("\n\n");
    var titulo = limpaEmoji(r.titulo || B.base.trim().slice(0, 40));
    var t = { id: uid("t"), tipo: "roteiro", titulo: titulo, conteudo: cenas, criado: Date.now() };
    S.textos.unshift(t); agendaSalvar("texto", t);
    if (r.legenda) { var lg = { id: uid("t"), tipo: "legenda", titulo: "Legenda: " + titulo, conteudo: limpaEmoji(r.legenda), criado: Date.now() }; S.textos.unshift(lg); agendaSalvar("texto", lg); }
    B.gerando = false; B.msg = ""; S.textoSel = t.id;
    mostraSecao("reels", false); toast("Roteiro pronto. A legenda ficou em Legendas.");
  } catch (e) {
    B.gerando = false; B.msg = "Não consegui gerar agora. " + ((e && e.message) || ""); if (S.secao === "criar") pintaCriar();
  }
  setStatus("salvo");
}

// ---------- exportação ----------
function renderPng(p, s) {
  var D = DIM[p.formato], cv = document.createElement("canvas"); cv.width = D.w; cv.height = D.h;
  var ctx = cv.getContext("2d");
  desenhaLamina(ctx, s, p, { escala: 1 });
  return new Promise(function (res, rej) { cv.toBlob(function (b) { b ? res(b) : rej(new Error("falha ao gerar imagem")); }, "image/png"); });
}
function nomeArq(p, i) { return (p.nome || "peca").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + String(i + 1).padStart(2, "0") + ".png"; }
async function baixaUma() {
  var p = atual(), s = lamina(); if (!p || !cap.downloads) { toast("Download indisponível nesta visualização."); return; }
  try { await cap.downloads.save({ filename: nomeArq(p, S.idx), data: await renderPng(p, s) }); toast("Lâmina salva."); }
  catch (e) { if (!e || e.code !== "declined") toast("Não foi possível salvar: " + ((e && e.message) || "erro")); }
}
var crcTab = null;
function crc32(u8) {
  if (!crcTab) { crcTab = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crcTab[n] = c >>> 0; } }
  var c2 = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c2 = crcTab[(c2 ^ u8[i]) & 0xFF] ^ (c2 >>> 8); return (c2 ^ 0xFFFFFFFF) >>> 0;
}
function montaZip(arqs) {
  var enc = new TextEncoder(), partes = [], central = [], off = 0;
  arqs.forEach(function (a) {
    var nome = enc.encode(a.nome), crc = crc32(a.dados), tam = a.dados.length;
    var h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, tam, true); h.setUint32(22, tam, true);
    h.setUint16(26, nome.length, true); h.setUint16(28, 0, true);
    partes.push(h.buffer, nome, a.dados);
    var ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
    ch.setUint16(12, 0, true); ch.setUint16(14, 0x21, true); ch.setUint32(16, crc, true); ch.setUint32(20, tam, true); ch.setUint32(24, tam, true);
    ch.setUint16(28, nome.length, true); ch.setUint32(42, off, true);
    central.push(ch.buffer, nome);
    off += 30 + nome.length + tam;
  });
  var tamC = 0; central.forEach(function (c) { tamC += c.byteLength; });
  var fim = new DataView(new ArrayBuffer(22));
  fim.setUint32(0, 0x06054b50, true); fim.setUint16(8, arqs.length, true); fim.setUint16(10, arqs.length, true); fim.setUint32(12, tamC, true); fim.setUint32(16, off, true);
  return new Blob(partes.concat(central, [fim.buffer]), { type: "application/zip" });
}
async function baixaTodas() {
  var p = atual(); if (!p || !cap.downloads) { toast("Download indisponível nesta visualização."); return; }
  setStatus("gerando imagens");
  try {
    var arqs = [];
    for (var i = 0; i < p.slides.length; i++) { var b = await renderPng(p, p.slides[i]); arqs.push({ nome: nomeArq(p, i), dados: new Uint8Array(await b.arrayBuffer()) }); }
    var base = nomeArq(p, 0).replace(/-01\.png$/, "");
    await cap.downloads.save({ filename: base + ".zip", data: montaZip(arqs) });
    toast("Carrossel salvo (" + arqs.length + " imagens).");
  } catch (e) { if (!e || e.code !== "declined") toast("Não foi possível salvar: " + ((e && e.message) || "erro")); }
  setStatus("salvo");
}

// ---------- enquadrar com Claude ----------
async function enquadrarComClaude() {
  var s = lamina(), p = atual();
  if (!cap.sample) { toast("O Claude não está disponível aqui."); return; }
  if (!s.foto || !s.foto.url) { toast("Escolha uma foto primeiro."); return; }
  var im = pegaImg(s.foto.url); if (!im) { toast("Aguarde a foto carregar."); return; }
  try {
    var lim = await cap.sample.limits(); if (!lim.images) { toast("Análise de imagem indisponível aqui."); return; }
    var cv = document.createElement("canvas"), k = 640 / Math.max(im.naturalWidth, im.naturalHeight);
    cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
    var blob = await new Promise(function (r) { cv.toBlob(r, "image/jpeg", 0.85); });
    setStatus("enquadrando");
    var r = await cap.sample.json(
      "Esta é uma foto para fundo de uma lâmina " + (p.formato === "story" ? "9:16" : "4:5") + " com um bloco de texto. Localize a cabeça da pessoa principal. Responda JSON: {\"cx\":0-1,\"cy\":0-1,\"lado\":\"esq\"|\"dir\",\"pos\":\"topo\"|\"centro\"|\"baixo\",\"motivo\":\"frase curta\"}. cx,cy = centro da cabeça como fração da largura e altura da foto. lado e pos = onde colocar o texto longe do rosto e do corpo (lado oposto à cabeça, região mais calma da imagem).",
      { images: [blob], cache: false }
    );
    s.foto.x = Math.min(1, Math.max(0, Number(r.cx))); s.foto.y = Math.min(1, Math.max(0, Number(r.cy) + 0.08));
    if (r.lado === "esq" || r.lado === "dir") s.lado = r.lado;
    if (POS.indexOf(r.pos) >= 0) s.pos = r.pos;
    atualizaPainel(); pedeRedesenho(); toqueProjeto(); toast("Enquadrado. " + (r.motivo || ""));
  } catch (e) { toast("Não consegui enquadrar: " + ((e && e.message) || "erro")); }
  setStatus("salvo");
}

// ---------- chat com o Claude ----------
function resumoProjeto() {
  var p = atual(); if (!p) return "(nenhum projeto aberto)";
  return JSON.stringify({
    nome: p.nome, formato: p.formato, estilo: p.estilo, laminaSelecionada: S.idx + 1,
    laminas: p.slides.map(function (s, i) { return { n: i + 1, tipo: s.tipo, fundo: s.fundo, titulo: s.titulo, subtitulo: s.subtitulo, rel: s.rel, pos: s.pos, lado: s.lado, assinatura: s.assinatura, logo: s.logo, temFoto: !!(s.foto && s.foto.url) }; })
  });
}
function camposSeguros(c) {
  var o = {}; c = c || {};
  ["titulo", "subtitulo", "rel"].forEach(function (k) { if (c[k] != null) o[k] = limpaEmoji(c[k]).replace(/@moisespersin/gi, "").trim(); });
  if (["esq", "centro", "dir"].indexOf(c.alinhamento) >= 0) o.align = c.alinhamento;
  if (["capa", "conteudo", "fechamento"].indexOf(c.tipo) >= 0) o.tipo = c.tipo;
  if (["escuro", "claro", "foto"].indexOf(c.fundo) >= 0) o.fundo = c.fundo;
  if (POS.indexOf(c.pos) >= 0) o.pos = c.pos;
  if (c.lado === "esq" || c.lado === "dir") o.lado = c.lado;
  if (typeof c.assinatura === "boolean") o.assinatura = c.assinatura;
  if (typeof c.logo === "boolean") o.logo = c.logo;
  return o;
}
function aplicaProjetoVivo() { if (S.secao === "carrosseis" || S.secao === "stories") { montaTira(); atualizaPainel(); dimensionaTela(); redesenha(); } }
function criaProjetoIA(inp) {
  var lams = (inp.laminas || []).slice(0, 12).map(function (c, i, arr) {
    var f = camposSeguros(c);
    if (i === 0) { f.tipo = "capa"; f.assinatura = true; }
    else if (i === arr.length - 1 && arr.length > 1) { f.tipo = "fechamento"; f.assinatura = true; }
    else { f.assinatura = false; if (!f.tipo || f.tipo === "capa") f.tipo = "conteudo"; }
    if (f.fundo == null || f.fundo === "foto") f.fundo = i % 2 === 0 ? "escuro" : "claro";
    return novaLamina(f);
  });
  if (!lams.length) throw new Error("sem lâminas");
  var p = novoProjeto(inp.formato === "story" ? "story" : "feed", limpaEmoji(inp.nome || "Novo projeto").slice(0, 80), lams);
  if (inp.estilo === "bold") p.estilo = "bold";
  S.projetos.unshift(p); S.atual = p.id; S.idx = 0; S.sel = "titulo"; agendaSalvar("projeto", p);
  mostraSecao(p.formato === "story" ? "stories" : "carrosseis", true);
  return p;
}
function ferramentasChat() {
  var campos = { type: "object", properties: {
    tipo: { type: "string", enum: ["capa", "conteudo", "fechamento"] }, fundo: { type: "string", enum: ["escuro", "claro", "foto"] },
    titulo: { type: "string", description: "minusculas; use **palavra** para negrito; \\n para quebrar linha" }, subtitulo: { type: "string" },
    rel: { type: "string", description: "palavra em Relationship, só em algumas peças" },
    alinhamento: { type: "string", enum: ["esq", "centro", "dir"], description: "alinhamento do texto dentro do bloco" }, pos: { type: "string", enum: ["topo", "centro", "baixo"] }, lado: { type: "string", enum: ["esq", "dir"] },
    assinatura: { type: "boolean", description: "só capa e fechamento" }, logo: { type: "boolean", description: "só fechamento" } } };
  return [
    { name: "criarCarrossel", description: "Cria um NOVO projeto (carrossel ou story) já preenchido e abre no editor.",
      inputSchema: { type: "object", properties: { nome: { type: "string" }, formato: { type: "string", enum: ["feed", "story"] }, estilo: { type: "string", enum: ["regular-bold", "bold"] }, laminas: { type: "array", items: campos } }, required: ["nome", "laminas"] },
      execute: function (inp) { var p = criaProjetoIA(inp); return { ok: true, lâminas: p.slides.length }; } },
    { name: "definirLamina", description: "Altera campos de uma lâmina do projeto aberto (n começa em 1).",
      inputSchema: { type: "object", properties: { n: { type: "number" }, campos: campos }, required: ["n", "campos"] },
      execute: function (inp) {
        var p = atual(); if (!p) throw new Error("nenhum projeto aberto");
        var s = p.slides[Math.round(inp.n) - 1]; if (!s) throw new Error("lâmina inexistente");
        Object.assign(s, camposSeguros(inp.campos)); if (inp.campos && (inp.campos.pos || inp.campos.lado)) { s.bx = null; s.by = null; } S.idx = Math.round(inp.n) - 1;
        if (S.idx !== 0 && S.idx !== p.slides.length - 1 && !(inp.campos && inp.campos.assinatura === true)) s.assinatura = false;
        toqueProjeto(); aplicaProjetoVivo(); return { ok: true };
      } },
    { name: "adicionarLamina", description: "Adiciona uma lâmina ao projeto aberto, depois da posição 'depoisDe' (0 = no início; omita para o fim).",
      inputSchema: { type: "object", properties: { depoisDe: { type: "number" }, campos: campos }, required: ["campos"] },
      execute: function (inp) {
        var p = atual(); if (!p) throw new Error("nenhum projeto aberto");
        var pos = inp.depoisDe == null ? p.slides.length : Math.max(0, Math.min(p.slides.length, Math.round(inp.depoisDe)));
        var f = camposSeguros(inp.campos); if (pos !== 0 && pos !== p.slides.length) f.assinatura = false;
        adicionaLamina(f, pos); return { ok: true, n: pos + 1 };
      } },
    { name: "removerLamina", description: "Remove a lâmina n do projeto aberto.",
      inputSchema: { type: "object", properties: { n: { type: "number" } }, required: ["n"] },
      execute: function (inp) {
        var p = atual(); if (!p || p.slides.length < 2) throw new Error("não é possível remover");
        p.slides.splice(Math.round(inp.n) - 1, 1); S.idx = Math.min(S.idx, p.slides.length - 1); toqueProjeto(); aplicaProjetoVivo(); return { ok: true };
      } },
    { name: "salvarTexto", description: "Salva um texto: legenda (aba Legendas) ou roteiro de reels (aba Reels). Ideias também vão para Legendas.",
      inputSchema: { type: "object", properties: { tipo: { type: "string", enum: ["legenda", "roteiro", "ideia", "outro"] }, titulo: { type: "string" }, conteudo: { type: "string" } }, required: ["tipo", "titulo", "conteudo"] },
      execute: function (inp) {
        var t = { id: uid("t"), tipo: TIPOS_TEXTO[inp.tipo] ? inp.tipo : "outro", titulo: limpaEmoji(inp.titulo).slice(0, 120), conteudo: limpaEmoji(inp.conteudo), criado: Date.now() };
        S.textos.unshift(t); S.textoSel = t.id; agendaSalvar("texto", t);
        if (S.secao === "legendas" || S.secao === "reels") pintaTextos(); toast(t.tipo === "roteiro" ? "Roteiro salvo em Reels." : "Salvo em Legendas.");
        return { ok: true };
      } }
  ];
}
function addMsg(quem, txt) {
  var d = document.createElement("div"); d.className = "msg " + quem; d.textContent = txt; var m = $("msgs"); m.appendChild(d); m.scrollTop = m.scrollHeight; return d;
}
async function enviarChat(texto) {
  if (S.ocupado) return;
  texto = String(texto || "").trim(); if (!texto) return;
  if (!cap.sample) { addMsg("sis", "O chat com o Claude não está disponível nesta visualização."); return; }
  abreLateral("claude");
  addMsg("eu", texto); S.chat.push({ role: "user", content: texto });
  var bolha = addMsg("ia", "…"); S.ocupado = true; $("enviar").disabled = true; setStatus("Claude escrevendo");
  var sistema = REGRAS_IDENTIDADE + "\n\nVoce conversa com o Moises dentro do estudio de conteudos dele. Responda em portugues do Brasil, curto e direto, sem emoji. Use as ferramentas para agir no editor (criarCarrossel, definirLamina, adicionarLamina, removerLamina, salvarTexto) em vez de so descrever. Depois de agir, diga em uma ou duas frases o que fez e pergunte o que ele quer ajustar. Legendas e roteiros: salve com salvarTexto.\n\nProjeto aberto agora:\n" + resumoProjeto();
  var msgs = S.chat.slice(-14);
  try {
    var entrada = [{ role: "user", content: "[INSTRUCOES]\n" + sistema + "\n[FIM DAS INSTRUCOES]" }, { role: "assistant", content: "Entendido." }].concat(msgs);
    var r = await cap.sample(entrada, { tools: ferramentasChat(), cache: false, onText: function (t) { bolha.textContent = limpaEmoji(t.text); $("msgs").scrollTop = $("msgs").scrollHeight; } });
    var final = limpaEmoji(r.text || "Pronto.");
    bolha.textContent = final; S.chat.push({ role: "assistant", content: final });
  } catch (e) {
    var m = e && e.code === "rate_limited" ? "Muitos pedidos seguidos. Espere um instante." : e && e.code === "not_granted" ? "O Claude não foi liberado nesta página." : "Não consegui responder agora. " + ((e && e.message) || "");
    bolha.textContent = m; bolha.className = "msg sis"; S.chat.pop();
  }
  S.ocupado = false; $("enviar").disabled = false; setStatus("salvo");
}

// ---------- ditado por voz (todos os campos de texto) ----------
var RecVoz = window.SpeechRecognition || window.webkitSpeechRecognition;
var dit = { btn: null, alvo: null, rec: null, ativo: false };
var MIC_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
function ehCampoTexto(el) { return !!el && !el.disabled && !el.readOnly && (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && (el.type === "text" || el.type === "search"))); }
function posMic() {
  var el = dit.alvo, b = dit.btn; if (!b) return;
  if (!el || !document.body.contains(el) || !el.offsetParent) { if (!dit.ativo) b.hidden = true; return; }
  var r = el.getBoundingClientRect(), t = 30;
  if (r.bottom < 0 || r.top > innerHeight) { b.hidden = true; return; }
  b.hidden = false;
  b.style.left = Math.round(r.right - t - 6) + "px";
  b.style.top = Math.round(el.tagName === "TEXTAREA" ? r.top + 6 : r.top + (r.height - t) / 2) + "px";
}
function montaDitado() {
  var b = document.createElement("button"); b.type = "button"; b.className = "mic"; b.hidden = true; b.innerHTML = MIC_SVG;
  b.title = "Ditar por voz"; b.setAttribute("aria-label", "Ditar por voz");
  document.body.appendChild(b); dit.btn = b;
  b.addEventListener("pointerdown", function (e) { e.preventDefault(); });
  b.addEventListener("mousedown", function (e) { e.preventDefault(); });
  b.addEventListener("click", function () { if (dit.ativo) paraDitado(); else iniciaDitado(dit.alvo); });
  document.addEventListener("focusin", function (e) { if (ehCampoTexto(e.target)) { if (dit.ativo && dit.alvo !== e.target) paraDitado(); dit.alvo = e.target; e.target.classList.add("com-mic"); posMic(); } });
  document.addEventListener("focusout", function () { setTimeout(function () { if (!dit.ativo && !ehCampoTexto(document.activeElement)) b.hidden = true; }, 180); });
  window.addEventListener("scroll", posMic, true); window.addEventListener("resize", posMic);
  document.addEventListener("input", function (e) { if (e.target === dit.alvo) posMic(); });
}
function iniciaDitado(el) {
  if (!el) return;
  if (!RecVoz) { toast("O ditado por voz não funciona neste navegador. No celular, use o microfone do teclado."); return; }
  dit.alvo = el; el.focus(); posMic();
  var r = new RecVoz(); r.lang = "pt-BR"; r.continuous = true; r.interimResults = true;
  var ini = el.selectionStart == null ? el.value.length : el.selectionStart, fim = el.selectionEnd == null ? ini : el.selectionEnd;
  var antes = el.value.slice(0, ini), depois = el.value.slice(fim), final = "";
  r.onresult = function (ev) {
    var inter = "";
    for (var i = ev.resultIndex; i < ev.results.length; i++) { var t = ev.results[i][0].transcript; if (ev.results[i].isFinal) final += " " + t; else inter += " " + t; }
    var tx = (final + inter).replace(/\s+/g, " ").trim();
    var sep = antes && tx && !/\s$/.test(antes) ? " " : "";
    var sep2 = depois && tx && !/^\s/.test(depois) ? " " : "";
    el.value = antes + sep + tx + sep2 + depois;
    var pos = (antes + sep + tx).length; try { el.setSelectionRange(pos, pos); } catch (e) { /* ignora */ }
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };
  r.onerror = function (e) {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") toast("Sem permissão para o microfone aqui. Libere o microfone no navegador ou use o microfone do teclado do celular.");
    else if (e.error === "no-speech") toast("Não ouvi nada. Toque no microfone e fale.");
    else if (e.error !== "aborted") toast("O ditado parou (" + e.error + ").");
  };
  r.onend = function () { dit.ativo = false; dit.rec = null; dit.btn.classList.remove("gravando"); dit.btn.title = "Ditar por voz"; document.querySelectorAll(".btn-ditar.gravando").forEach(function (x) { x.classList.remove("gravando"); x.lastChild.textContent = "Ditar"; }); el.dispatchEvent(new Event("change", { bubbles: true })); };
  try { r.start(); } catch (e) { toast("Não consegui ligar o microfone."); return; }
  dit.rec = r; dit.ativo = true; dit.btn.classList.add("gravando"); dit.btn.title = "Parar o ditado";
}
function paraDitado() { if (dit.rec) { try { dit.rec.stop(); } catch (e) { /* ignora */ } } }
function botaoDitar(el, cls) {
  var b = document.createElement("button"); b.type = "button"; b.className = "btn btn-ditar " + (cls || "");
  b.innerHTML = MIC_SVG + "<span>Ditar</span>"; b.title = "Ditar por voz";
  b.addEventListener("mousedown", function (e) { e.preventDefault(); });
  b.addEventListener("click", function () {
    if (dit.ativo) { paraDitado(); return; }
    iniciaDitado(el); if (dit.ativo) { b.classList.add("gravando"); b.lastChild.textContent = "Parar"; }
  });
  return b;
}
function pedeAoClaude(txt) { $("entrada").value = ""; enviarChat(txt); }
function montaSugestoes() {
  var box = $("sugestoes"); box.textContent = "";
  ["faz um carrossel sobre medo de bico de pato", "escreve a legenda desse carrossel", "roteiro de reels sobre harmonização natural", "melhora a legenda"].forEach(function (t) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = t; b.addEventListener("click", function () { enviarChat(t); }); box.appendChild(b);
  });
}
function abreLateral(qual) {
  if (qual === "claude") { var m = $("msgs"); m.scrollTop = m.scrollHeight; return; }
  document.querySelectorAll(".lateral-abas button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.lat === qual ? "true" : "false"); });
  $("lat-comandos").classList.toggle("ativa", qual === "comandos");
  $("lat-lamina").classList.toggle("ativa", qual === "lamina");
}

// ---------- inicialização ----------
async function iniciaCapacidades() {
  try { cap.db = await claude.use("db"); } catch (e) { cap.db = null; }
  try { cap.assets = await claude.use("assets"); } catch (e) { cap.assets = null; }
  try { cap.sample = await claude.use("sample"); } catch (e) { cap.sample = null; }
  try { cap.downloads = await claude.use("downloads"); } catch (e) { cap.downloads = null; }
}
async function carregaDados() {
  var cols = [["projetos", "projetos"], ["textos", "textos"], ["fotos", "fotos"]];
  var res = {};
  for (var i = 0; i < cols.length; i++) {
    var c = cols[i][0], doDb = await carregarDb(c), local = lsLer(c);
    var arr = doDb && doDb.length ? doDb : local;
    res[c] = arr;
  }
  return res;
}
function mesclar(dados) {
  var projetos = dados.projetos || [];
  if (!projetos.length && !S.projetos.length) projetos = [projetoExemplo()];
  var jaTem = {}; S.projetos.forEach(function (p) { jaTem[p.id] = true; });
  projetos.forEach(function (p) { if (!jaTem[p.id]) S.projetos.push(p); });
  S.textos = dados.textos || S.textos; S.fotos = (dados.fotos || S.fotos).filter(function (f) { return f && f.url; });
  if (!S.atual || !atual()) S.atual = (projetosDaSecao()[0] || S.projetos[0]).id;
}
function ligaGeral() {
  tela = $("tela"); tctx = tela.getContext("2d");
  document.querySelectorAll(".aba").forEach(function (a) {
    a.addEventListener("click", function () {
      var sec = a.dataset.sec;
      if ((sec === "carrosseis" || sec === "stories") && atual() && ((sec === "stories") === (atual().formato === "story"))) mostraSecao(sec, true);
      else mostraSecao(sec, false);
    });
  });
  document.querySelectorAll(".lateral-abas button").forEach(function (b) { b.addEventListener("click", function () { abreLateral(b.dataset.lat); }); });
  tela.addEventListener("pointerdown", iniciaDrag); tela.addEventListener("pointermove", moveDrag);
  tela.addEventListener("pointerup", fimDrag); tela.addEventListener("pointercancel", function (e) { fimPonto(e); drag = null; });
  tela.addEventListener("wheel", roda, { passive: false }); tela.addEventListener("keydown", teclado);
  tela.addEventListener("dblclick", function () { var campo = CAMPO_DE[S.sel]; if (campo) { abreLateral("lamina"); setTimeout(function () { $(campo).focus(); }, 30); } });
  window.addEventListener("resize", function () { if ($("v-editor").classList.contains("ativa")) { dimensionaTela(); redesenha(); } });
  $("sel-projeto").addEventListener("change", function () { S.atual = this.value; S.idx = 0; montaTira(); atualizaPainel(); dimensionaTela(); redesenha(); });
  $("nome-projeto").addEventListener("input", function () { var p = atual(); p.nome = this.value; toqueProjeto(); var o = $("sel-projeto").selectedOptions[0]; if (o) o.textContent = p.nome; });
  $("sel-estilo").addEventListener("change", function () { atual().estilo = this.value; pedeRedesenho(); toqueProjeto(); });
  $("guias").addEventListener("change", function () { S.guias = this.checked; pedeRedesenho(); });
  $("novo-projeto").addEventListener("click", function () { criaProjeto(atual() && atual().formato === "story" ? "story" : "feed"); });
  $("dup-projeto").addEventListener("click", function () {
    var c = JSON.parse(JSON.stringify(atual())); c.id = uid("p"); c.nome += " (cópia)"; c.slides.forEach(function (s) { s.id = uid("l"); });
    S.projetos.unshift(c); S.atual = c.id; S.idx = 0; agendaSalvar("projeto", c); mostraSecao(c.formato === "story" ? "stories" : "carrosseis", true);
  });
  $("del-projeto").addEventListener("click", function () {
    var p = atual(); if (!p) return;
    if (S.projetos.length < 2) { toast("Mantenha ao menos um projeto."); return; }
    if (!window.confirmaExclusao) { window.confirmaExclusao = p.id; toast("Clique em Excluir de novo para confirmar."); setTimeout(function () { window.confirmaExclusao = null; }, 3500); return; }
    window.confirmaExclusao = null;
    S.projetos = S.projetos.filter(function (x) { return x.id !== p.id; }); apagarRegistro("projeto", p.id);
    S.atual = (projetosDaSecao()[0] || S.projetos[0]).id; S.idx = 0; mostraSecao(S.secao, true);
  });
  $("exp-um").addEventListener("click", baixaUma); $("exp-todas").addEventListener("click", baixaTodas);
  $("b-escolher-foto").addEventListener("click", function () { abreSeletorFoto(); });
  $("b-enquadrar").addEventListener("click", enquadrarComClaude);
  $("form-chat").addEventListener("submit", function (e) { e.preventDefault(); var v = $("entrada").value; $("entrada").value = ""; enviarChat(v); });
  $("entrada").addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("form-chat").requestSubmit(); } });
  ligaCampos(); montaGradePos(); montaSugestoes(); ligaRapidas(); ligaAlvo(); ligaSeletor();
}
function restauraAuto() {
  var s = lamina(); s.bx = null; s.by = null; s.bscale = 1; s.bw = null; s.bh = null; s.align = "esq"; s.valign = "topo"; s.lx = null; s.ly = null; s.lscale = 1; s.el = {};
  atualizaPainel(); pedeRedesenho(); toqueProjeto(); toast("Tudo voltou ao automático.");
}
function restauraAlvo() {
  var s = lamina(), sel = S.sel;
  if (sel === "bloco") { s.bx = null; s.by = null; s.bscale = 1; s.bw = null; s.bh = null; s.align = "esq"; s.valign = "topo"; }
  else if (sel === "logo") { s.lx = null; s.ly = null; s.lscale = 1; }
  else if (sel !== "foto") { if (s.el) delete s.el[sel]; }
  atualizaPainel(); pedeRedesenho(); toqueProjeto();
}
var NOMES_ALVO = { bloco: "Bloco todo", titulo: "Título", rel: "Destaque", subtitulo: "Subtítulo", assinatura: "Assinatura", logo: "Logo", foto: "Foto de fundo" };
function alvoDisponivel(s, id) {
  if (id === "bloco") return !!(ultimoL && ultimoL.tem);
  if (id === "titulo") return !!(s.titulo && s.titulo.trim());
  if (id === "rel") return !!(s.rel && s.rel.trim());
  if (id === "subtitulo") return !!(s.subtitulo && s.subtitulo.trim());
  if (id === "assinatura") return !!s.assinatura;
  if (id === "logo") return !!s.logo;
  if (id === "foto") return true;
  return false;
}
function atualizaToolbar() {
  var s = lamina(), p = atual(); if (!s || !p) return;
  if (!alvoDisponivel(s, S.sel)) {
    var ordem = ["titulo", "bloco", "rel", "subtitulo", "assinatura", "logo", "foto"];
    S.sel = ordem.filter(function (id) { return alvoDisponivel(s, id); })[0] || "titulo";
  }
  var rap = $("rapidas"); rap.dataset.alvo = S.sel;
  rap.classList.toggle("e-texto", S.sel === "bloco" || ALVOS_TEXTO.indexOf(S.sel) >= 0);
  document.querySelectorAll("[data-alvo-btn]").forEach(function (b) {
    var id = b.dataset.alvoBtn, ok = alvoDisponivel(s, id);
    b.disabled = !ok; b.setAttribute("aria-pressed", id === S.sel ? "true" : "false");
    var st = b.querySelector(".est"); if (st) st.hidden = !(ALVOS_TEXTO.indexOf(id) >= 0 && solto(s, id));
  });
  var sel = S.sel, estado = "";
  if (ALVOS_TEXTO.indexOf(sel) >= 0) estado = solto(s, sel) ? "solto do bloco" : "dentro do bloco";
  else if (sel === "bloco") estado = "move tudo que está no bloco";
  else if (sel === "foto") estado = "arraste a foto para enquadrar";
  $("alvo-nome").textContent = NOMES_ALVO[sel] || ""; $("alvo-estado").textContent = estado;
  $("q-editar").hidden = !(sel === "bloco" || sel === "titulo" || sel === "subtitulo" || sel === "rel");
  var j = $("q-junto"), att = ALVOS_TEXTO.indexOf(sel) >= 0;
  j.hidden = !att;
  if (att) { var at = !solto(s, sel); j.setAttribute("aria-pressed", at ? "true" : "false"); j.querySelector(".tx").textContent = at ? "Soltar do bloco" : "Juntar ao bloco"; }
  // valores dos controles para o alvo atual
  var hd = (sel === "foto") ? null : holder(s, sel), R = rectSel(), D = DIM[p.formato];
  var e = (ALVOS_TEXTO.indexOf(sel) >= 0 && s.el && s.el[sel]) || {};
  if (sel === "bloco") { $("f-align").value = s.align || "esq"; $("f-valign").value = s.valign || "topo"; }
  else if (att) { $("f-align").value = e.al || s.align || "esq"; $("f-valign").value = e.va || "topo"; }
  document.querySelectorAll(".seg").forEach(function (g) {
    var v = $(g.dataset.for).value;
    g.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === v ? "true" : "false"); });
  });
  if (hd) {
    if (document.activeElement !== $("f-tam")) $("f-tam").value = Math.round(((hd.o[hd.k]) || 1) * 100);
    if (R && document.activeElement !== $("f-bw")) $("f-bw").value = Math.min(100, Math.round(R.w / D.w * 100));
    if (R && document.activeElement !== $("f-bh")) $("f-bh").value = Math.min(100, Math.round(R.h / D.h * 100));
  }
  if (s.foto) sincFotoUI(s);
  sincEsp(); sincCor();
  hd = null;
}
function aplicaAlinha(v) {
  var s = lamina(); if (!s) return; var sel = S.sel;
  if (sel === "bloco") s.align = v; else if (ALVOS_TEXTO.indexOf(sel) >= 0) { s.el = s.el || {}; (s.el[sel] = s.el[sel] || {}).al = v; }
  atualizaPainel(); pedeRedesenho(); toqueProjeto();
}
function aplicaValinha(v) {
  var s = lamina(), p = atual(); if (!s) return; var sel = S.sel, R = rectSel();
  if (sel === "bloco") { s.valign = v; if (s.bh == null && R) s.bh = Math.max(R.h * 1.8, 260); }
  else if (ALVOS_TEXTO.indexOf(sel) >= 0) {
    congela(s); var e = s.el[sel]; e.va = v; if (e.h == null && R) e.h = Math.max(R.h * 1.8, 260);
  }
  atualizaPainel(); pedeRedesenho(); toqueProjeto();
}
function ligaAlvo() {
  document.querySelectorAll("[data-alvo-btn]").forEach(function (b) {
    b.addEventListener("click", function () { S.sel = b.dataset.alvoBtn; atualizaPainel(); pedeRedesenho(); if (CAMPO_DE[S.sel] && S.sel !== "bloco") { /* apenas seleciona */ } });
  });
  $("f-align").addEventListener("change", function () { aplicaAlinha(this.value); });
  $("f-valign").addEventListener("change", function () { aplicaValinha(this.value); });
  $("f-tam").addEventListener("input", function () { var s = lamina(); if (S.sel === "foto") return; aplicaK(s, Number(this.value) / 100); pedeRedesenho(); toqueProjeto(); });
  $("f-bw").addEventListener("input", function () { var s = lamina(); if (S.sel === "foto" || S.sel === "logo") return; congela(s); var hd = holder(s, S.sel); hd.o[hd.w] = Number(this.value) / 100 * DIM[atual().formato].w; pedeRedesenho(); toqueProjeto(); });
  $("f-bh").addEventListener("input", function () { var s = lamina(); if (S.sel === "foto" || S.sel === "logo") return; congela(s); var hd = holder(s, S.sel); hd.o[hd.h] = Number(this.value) / 100 * DIM[atual().formato].h; pedeRedesenho(); toqueProjeto(); });
}
function ligaRapidas() {
  document.querySelectorAll(".seg").forEach(function (g) {
    g.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        var sel = $(g.dataset.for); sel.value = b.dataset.v; sel.dispatchEvent(new Event("change"));
      });
    });
  });
  $("q-menos").addEventListener("click", function () { escalaSel(1 / 1.12); });
  $("q-mais").addEventListener("click", function () { escalaSel(1.12); });
  $("q-centro").addEventListener("click", function () {
    var s = lamina(), D = DIM[atual().formato]; if (S.sel === "foto") return;
    congela(s); var R = rectSel(), hd = holder(s, S.sel); if (!R) return;
    var it = ALVOS_TEXTO.indexOf(S.sel) >= 0 ? itemDe(ultimoL, S.sel) : null, dxo = it ? it.rect.x - it.x : 0;
    hd.o[hd.x] = (D.w - R.w) / 2 - dxo; pedeRedesenho(); toqueProjeto();
  });
  $("q-auto").addEventListener("click", restauraAlvo);
  $("q-editar").addEventListener("click", function () {
    var campo = CAMPO_DE[S.sel] || "f-titulo"; abreLateral("lamina");
    setTimeout(function () { var el = $(campo); el.focus(); if (empilhado()) el.scrollIntoView({ block: "center", behavior: "smooth" }); }, 40);
  });
  $("b-auto").addEventListener("click", restauraAuto);
  $("q-junto").addEventListener("click", function () {
    var s = lamina(), sel = S.sel;
    if (solto(s, sel)) { var al = s.el[sel].al; s.el[sel] = al ? { al: al } : {}; } else congela(s);
    atualizaPainel(); pedeRedesenho(); toqueProjeto();
  });
  $("q-lado").addEventListener("click", function () { var s = lamina(); s.bx = null; s.by = null; s.lado = s.lado === "esq" ? "dir" : "esq"; atualizaPainel(); pedeRedesenho(); toqueProjeto(); });
  $("q-pos").addEventListener("click", function () { var s = lamina(); s.bx = null; s.by = null; s.pos = POS[(POS.indexOf(s.pos) + 1) % 3]; atualizaPainel(); pedeRedesenho(); toqueProjeto(); });
  $("q-rel").addEventListener("click", function () {
    var s = lamina();
    if (s.rel && s.rel.trim()) s.rel = ""; else { s.rel = "singular"; S.sel = "rel"; toast("Destaque criado. Troque a palavra no painel Lâmina."); }
    atualizaPainel(); pedeRedesenho(); toqueProjeto();
  });
  $("q-ass").addEventListener("click", function () { var s = lamina(); s.assinatura = !s.assinatura; atualizaPainel(); pedeRedesenho(); toqueProjeto(); });
  $("q-logo").addEventListener("click", function () { var s = lamina(); s.logo = !s.logo; if (s.logo) S.sel = "logo"; atualizaPainel(); pedeRedesenho(); toqueProjeto(); });
  $("q-claude").addEventListener("click", function () {
    var s = lamina();
    pedeAoClaude("Reescreva o texto da lâmina " + (S.idx + 1) + " do projeto aberto com outra abordagem, no meu tom de voz, e aplique com definirLamina. Texto atual: " + s.titulo + " / " + s.subtitulo);
  });
}
function carregaLogos() {
  ["branco", "preto"].forEach(function (k) { var im = new Image(); im.onload = function () { pedeRedesenho(); }; im.src = "img/logo-" + k + ".png"; logos[k] = im; });
}
async function main() {
  ligaEsp(); pintaSwatches(); ligaGeral(); carregaLogos(); montaDitado();
  var bdc = botaoDitar($("entrada"), "peq so-icone"); $("enviar").parentNode.insertBefore(bdc, $("enviar"));
  addMsg("sis", "Oi, Moisés. Peça algo e eu monto no editor.");
  // fontes antes do primeiro desenho
  try {
    await Promise.all([document.fonts.load("400 40px Manrope"), document.fonts.load("700 40px Manrope"), document.fonts.load("400 60px Relationship")]);
  } catch (e) { /* segue com a fonte reserva */ }
  mesclar({ projetos: lsLer("projetos"), textos: lsLer("textos"), fotos: lsLer("fotos") });
  mostraSecao("criar", false);
  setStatus("salvo neste navegador");
  await iniciaCapacidades();
  if (!cap.assets) { /* esconde ações que dependem de envio permanente, mantém o banco temporário */ }
  if (!cap.downloads) { $("exp-um").disabled = true; $("exp-todas").disabled = true; $("exp-um").title = "Download indisponível nesta visualização"; }
  if (!cap.sample) { $("enviar").disabled = true; $("b-enquadrar").disabled = true; addMsg("sis", "Chat indisponível nesta visualização."); }
  if (cap.db) {
    var d = await carregaDados();
    var antes = S.projetos.length;
    // dados do banco prevalecem; o exemplo local só some se já houver projetos salvos
    var temReais = (d.projetos || []).length > 0;
    if (temReais) { S.projetos = []; }
    mesclar(d);
    if (!temReais) { S.projetos.forEach(function (p) { agendaSalvar("projeto", p); }); }
    S.atual = (projetosDaSecao()[0] || S.projetos[0]).id;
    setStatus("salvo");
    mostraSecao(S.secao, S.secao === "carrosseis" || S.secao === "stories");
  }
}
main();
