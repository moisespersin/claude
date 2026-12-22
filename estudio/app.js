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
  brief: { tipo: "feed", modelo: "padrao", tema: "", base: "", n: "auto", estilo: "regular-bold", legenda: true, fotos: true, gerando: false, msg: "" },
  ideia: { texto: "", formato: "auto", refs: [], videos: [], sugestoes: [], gerando: false, sugerindo: false, msg: "", sel: null },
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
function toastAcao(msg, rotulo, fn) {
  var t = $("toast"); t.textContent = msg + " ";
  var b = document.createElement("button"); b.type = "button"; b.className = "toast-acao"; b.textContent = rotulo;
  b.addEventListener("click", function () { t.classList.remove("ativo"); fn(); }); t.appendChild(b); t.classList.add("ativo");
  clearTimeout(timers.toast); timers.toast = setTimeout(function () { t.classList.remove("ativo"); }, 6000);
}
function toast(msg) {
  var t = $("toast"); t.textContent = msg; t.classList.add("ativo");
  clearTimeout(timers.toast); timers.toast = setTimeout(function () { t.classList.remove("ativo"); }, 3200);
}
function setStatus(t) { $("status").textContent = t; }

// ---------- modelos de carrossel (estilos) ----------
var MODELOS = [["padrao", "Padrão"], ["rotina", "Rotina"], ["antes-depois", "Antes e depois"], ["processo", "Processo"], ["storytelling", "Storytelling"]];
var MODELO_DESC = {
  processo: "Passo a passo: capa com os passos, um passo por lâmina e pergunta no final.",
  storytelling: "Quem é: uma ideia por lâmina, cada uma com sua composição.",
  padrao: "O carrossel de sempre: título em Manrope e destaque em Bold.",
  rotina: "Bastidores: uma foto por momento, título curto e apoio em tarjas.",
  "antes-depois": "Caso contado: a história da paciente, com tela dividida sempre."
};
function modeloDe(p) { return (p && p.modelo) || "padrao"; }
function ehAD(p) { return modeloDe(p) === "antes-depois"; }
function ehRotina(p) { return modeloDe(p) === "rotina"; }
function ehStory(p) { return modeloDe(p) === "storytelling"; }
function ehProc(p) { return modeloDe(p) === "processo"; }
function ehADc(p) { return ehAD(p) && !!p && p.formato !== "story"; }
function ehADs(p, s) { return ehAD(p) || !!(s && s.duasFotos); }
function ehComp(p) { return ehStory(p) || ehProc(p) || ehADc(p); }
function garanteAD(p, s) { if (s && ehADc(p) && !/^a-/.test(s.comp || "")) s.comp = "a-lado"; }
function secaoDe(p) { return !p ? "carrosseis" : p.peca === "capa-reels" ? "reels" : p.formato === "story" ? "stories" : "carrosseis"; }
function secaoEditavel() { return ehSecaoPeca(S.secao) || (S.secao === "reels" && ehCapaReels(atual()) && !!$("v-editor") && $("v-editor").classList.contains("ativa")); }
function ehSecaoPeca(sec) { return sec === "carrosseis" || sec === "stories" || sec === "storytelling"; }
// Storytelling: cada lâmina tem uma composição (ver SKILL.md, formato Storytelling)
var COMPS = [["capa", "Capa (foto cheia)"], ["cartao", "Quem sou (foto em cartão + nota)"], ["clara", "Foto cheia clara"], ["faixa", "Foto em faixa + papel"], ["quadro", "Foto com quadro escuro"], ["convite", "Convite (fechamento)"]];
var COMP_AJUDA = {
  capa: "Foto cheia. Destaque em Relationship no topo, nome grande embaixo e uma frase pequena. Assinatura no topo.",
  cartao: "Fundo cinza chapado, título com palavras em Bold, foto em cartão, frase ao lado, nota sobre o canto da foto e rodapé profissional.",
  clara: "Foto clara cheia. Título grafite no topo e texto de apoio ao lado, longe do rosto.",
  faixa: "Foto em faixa no topo e papel claro embaixo: frase pequena, palavra enorme, Relationship deslocada e o apoio.",
  quadro: "Foto cheia com um quadro escuro atrás do texto. O quadro acompanha o texto: mova o texto para fora do rosto.",
  convite: "Fechamento: palavras grandes escalonadas, apoio ao lado, pergunta para comentar, foto pequena e assinatura."
};
var COMPS_PROC = [["p-capa", "Capa (passos numerados)"], ["p-texto", "Passo: texto puro com tarjas"], ["p-diagrama", "Passo: diagrama + como fazer"], ["p-fechamento", "Fechamento (em qual passo você está?)"]];
var COMPS_AD = [["a-capa", "Capa (gancho da história)"], ["a-fala", "Fala (citação em caixa)"], ["a-prova", "Linha do tempo (foto + 2 prints)"], ["a-comparacao", "Antes e depois empilhado"], ["a-resultado", "Resultado (foto cheia + frase)"], ["a-detalhe", "Detalhe (close com rótulos)"], ["a-autor", "Fechamento autoral"], ["a-lado", "Tela dividida (lado a lado)"]];
function compsDe(p) { return ehProc(p) ? COMPS_PROC : ehADc(p) ? COMPS_AD : COMPS; }
COMP_AJUDA["a-capa"] = "Foto cheia da paciente. Assinatura pequena, gancho com palavras em Bold, complemento menor entre parênteses e a chamada em tarja escura.";
COMP_AJUDA["a-fala"] = "Foto cheia da conversa. Frase pequena de abertura e a fala na Nota (caixa grafite), com aspas grandes no canto.";
COMP_AJUDA["a-prova"] = "Foto escura de fundo e dois prints (post e story) em cartões retos, com o ano ao lado. Título grande alinhado à direita.";
COMP_AJUDA["a-comparacao"] = "Antes em cima, depois embaixo, sem borda. Rótulo ANTES pequeno e espaçado, frase curta centralizada na metade de baixo e a assinatura manuscrita.";
COMP_AJUDA["a-resultado"] = "Foto cheia do resultado e uma frase curta, alinhada à direita, numa área calma perto do rosto (nunca sobre ele).";
COMP_AJUDA["a-detalhe"] = "Close do detalhe: antes em cima, depois embaixo, rótulos espaçados, título curto na metade de baixo e assinatura manuscrita.";
COMP_AJUDA["a-autor"] = "Fechamento com a sua foto: título pequeno empilhado com a palavra em Relationship, texto de apoio à direita e assinatura.";
COMP_AJUDA["a-lado"] = "Tela dividida: antes à esquerda, depois à direita (ou empilhado), rótulos discretos e frase curta embaixo. Entra sempre no antes e depois.";
COMP_AJUDA["p-capa"] = "Promessa no título, frase de apoio e a faixa de quadrados numerados (um por passo). Assinatura embaixo.";
COMP_AJUDA["p-texto"] = "Passo em texto puro, centralizado: número dentro do título, frase de abertura, perguntas ou frases-chave em tarjas (uma por linha) e a frase final em Bold.";
COMP_AJUDA["p-diagrama"] = "Passo com diagrama de linha fina (fluxo, linha do tempo ou comparação), frase-chave em Bold e os itens Como fazer / Erro comum.";
COMP_AJUDA["p-fechamento"] = "Pergunta \"em qual passo você está hoje?\", convite para comentar o número, quadrados numerados e assinatura.";
function compDe(s) { return (s && s.comp) || "capa"; }
function ehCompProc(s) { return /^p-/.test(compDe(s)); }
function areaFoto(s) {
  var cp = compDe(s);
  if (/^p-/.test(cp)) return null;
  if (cp === "faixa") return { x: 0, y: 0, w: 1080, h: 690 };
  if (cp === "cartao") return { x: 230, y: 530, w: 500, h: 580 };
  if (cp === "convite") return { x: 620, y: 850, w: 340, h: 400 };
  return { x: 0, y: 0, w: 1080, h: 1350 };
}
var FUNDO_COMP = { "a-capa": "#2A2E36", "p-capa": "#1F2228", "p-texto": "#EDF0F0", "p-diagrama": "#1F2228", "p-fechamento": "#EDF0F0", capa: "#9198A0", cartao: "#454953", clara: "#EDF0F0", faixa: "#EDF0F0", quadro: "#C7CDD3", convite: "#1F2228" };
function pe(x, y, k, w, al) { return { x: x, y: y, k: k, w: w, al: al || "esq" }; }
var PRESET_COMP = {
  "p-capa": { fundo: "escuro", esfModo: "off", ass: true, faixa: 780,
    el: { titulo: pe(96, 150, 1.04, 888), subtitulo: pe(96, 470, 1.235, 860), assinatura: pe(96, 1228, 1, 500) },
    cor: { titulo: "#EDF0F0", subtitulo: "#C7CDD3", assinatura: "#C7CDD3" } },
  "p-texto": { fundo: "claro", esfModo: "off", ass: false, tarja: "sub",
    el: { titulo: pe(96, 250, 1.04, 888, "centro"), extra: pe(96, 560, 1.294, 888, "centro"), subtitulo: pe(96, 700, 1.294, 888, "centro"), fecho: pe(96, 1000, 1.353, 888, "centro") },
    cor: { titulo: "#1F2228", extra: "#454953", fecho: "#1F2228" } },
  "p-diagrama": { fundo: "escuro", esfModo: "off", ass: false, diag: 420,
    el: { titulo: pe(96, 110, 1.04, 888), fecho: pe(96, 740, 1.53, 888), subtitulo: pe(96, 830, 1.118, 888) },
    cor: { titulo: "#EDF0F0", fecho: "#EDF0F0", subtitulo: "#C7CDD3" } },
  "p-fechamento": { fundo: "claro", esfModo: "off", ass: true, faixa: 800,
    el: { titulo: pe(96, 140, 1, 888), subtitulo: pe(96, 400, 1.235, 860), assinatura: pe(96, 1228, 1, 500) },
    cor: { titulo: "#1F2228", subtitulo: "#454953", assinatura: "#454953" } },
  capa: { fundo: "foto", esfModo: "auto", ass: true,
    el: { assinatura: pe(0, 88, 1, 1080, "centro"), rel: pe(0, 122, 0.862, 1080, "centro"), titulo: pe(90, 905, 1.5625, 900), extra: pe(96, 1190, 1.06, 900) },
    cor: { rel: "#1F2228", titulo: "#EDF0F0", extra: "#EDF0F0", assinatura: "#1F2228" } },
  cartao: { fundo: "escuro", esfModo: "off", ass: false,
    el: { titulo: pe(110, 140, 0.79, 880), subtitulo: pe(714, 540, 1.118, 270, "dir"), nota: pe(560, 820, 1.118, 420, "centro"), extra: pe(96, 1160, 1.118, 888, "centro") },
    cor: { titulo: "#EDF0F0", subtitulo: "#EDF0F0", extra: "#C7CDD3" } },
  clara: { fundo: "foto", esfModo: "off", ass: false,
    el: { titulo: pe(96, 100, 0.854, 900), subtitulo: pe(650, 600, 1, 350) },
    cor: { titulo: "#1F2228", subtitulo: "#1F2228" } },
  faixa: { fundo: "claro", esfModo: "off", ass: false,
    el: { extra: pe(96, 770, 1.294, 760), titulo: pe(90, 822, 1.646, 950), rel: pe(300, 965, 0.441, 740), subtitulo: pe(96, 1120, 1, 720) },
    cor: { extra: "#454953", titulo: "#1F2228", rel: "#454953", subtitulo: "#454953" } },
  quadro: { fundo: "foto", esfModo: "off", ass: false,
    el: { titulo: pe(190, 555, 0.6875, 700, "centro"), subtitulo: pe(190, 800, 1.118, 700, "centro") },
    cor: { titulo: "#EDF0F0", subtitulo: "#C7CDD3" } },
  "a-capa": { fundo: "foto", esfModo: "auto", ass: true,
    el: { assinatura: pe(262, 690, 0.8, 500), titulo: pe(258, 752, 0.78, 560), extra: pe(262, 962, 1.6, 500), subtitulo: pe(266, 1052, 1.06, 600) },
    cor: { assinatura: "#EDF0F0", titulo: "#EDF0F0", extra: "#EDF0F0", subtitulo: "#EDF0F0", tarjaFundo: "#1F2228" }, tarja: "sub" },
  "a-fala": { fundo: "foto", esfModo: "off", ass: false,
    el: { titulo: pe(88, 250, 0.55, 700), extra: pe(90, 352, 0.9, 420), nota: pe(87, 440, 1, 500) },
    cor: { titulo: "#EDF0F0", extra: "#EDF0F0", nota: "#EDF0F0", notaFundo: "#1F2228" } },
  "a-prova": { fundo: "foto", esfModo: "auto", ass: false,
    el: { titulo: pe(560, 785, 0.74, 465, "dir"), subtitulo: pe(560, 1060, 0.9, 465, "dir") },
    cor: { titulo: "#EDF0F0", subtitulo: "#C7CDD3" } },
  "a-comparacao": { fundo: "foto", esfModo: "off", ass: false, logo: { x: 878, y: 1034, k: 0.3 },
    el: { titulo: pe(0, 702, 0.47, 1080, "centro") },
    cor: { titulo: "#EDF0F0" } },
  "a-resultado": { fundo: "foto", esfModo: "off", ass: false,
    el: { titulo: pe(520, 752, 0.47, 405, "dir"), subtitulo: pe(520, 860, 0.9, 405, "dir") },
    cor: { titulo: "#EDF0F0", subtitulo: "#EDF0F0" } },
  "a-detalhe": { fundo: "foto", esfModo: "off", ass: false, logo: { x: 398, y: 1182, k: 0.38 },
    el: { titulo: pe(165, 697, 0.47, 750) },
    cor: { titulo: "#EDF0F0" } },
  "a-autor": { fundo: "foto", esfModo: "off", ass: true,
    el: { assinatura: pe(296, 150, 0.8, 400), titulo: pe(294, 196, 0.36, 400), rel: pe(286, 262, 0.42, 400), extra: pe(296, 378, 1, 400), subtitulo: pe(600, 905, 0.68, 260, "dir") },
    cor: { assinatura: "#EDF0F0", titulo: "#EDF0F0", rel: "#C7CDD3", extra: "#EDF0F0", subtitulo: "#EDF0F0" } },
  "a-lado": { fundo: "foto", esfModo: "auto", ass: false, div: "colunas",
    el: { titulo: pe(0, 1130, 0.47, 1080, "centro") },
    cor: { titulo: "#EDF0F0", subtitulo: "#EDF0F0" } },
  convite: { fundo: "escuro", esfModo: "off", ass: true,
    el: { titulo: pe(140, 140, 2.24, 720), subtitulo: pe(660, 560, 0.97, 340), extra: pe(140, 870, 1.03, 400), assinatura: pe(140, 1228, 1, 400) },
    cor: { titulo: "#C7CDD3", subtitulo: "#EDF0F0", extra: "#EDF0F0", assinatura: "#EDF0F0" } }
};
function aplicaComp(s, cp) {
  var P = PRESET_COMP[cp] || PRESET_COMP.capa;
  s.comp = cp; s.fundo = P.fundo; s.esfModo = P.esfModo; s.assinatura = P.ass; s.logo = !!P.logo;
  if (P.logo) { s.lx = P.logo.x; s.ly = P.logo.y; s.lscale = P.logo.k; } else { s.lx = s.ly = null; s.lscale = 1; }
  if (/^a-/.test(cp)) { s.slot = 1; s.rotulos = true; }
  if (P.div) s.divisao = P.div;
  s.el = {}; Object.keys(P.el).forEach(function (id) { var e = P.el[id]; s.el[id] = { x: e.x, y: e.y, k: e.k, w: e.w, al: e.al }; });
  s.cor = JSON.parse(JSON.stringify(P.cor));
  s.tp = { titulo: { tr: /^[pa]-/.test(cp) ? -0.03 : -0.04 } };
  s.tarja = P.tarja || "nenhuma";
  if (/^p-/.test(cp) && !s.diag) s.diag = { tipo: "fluxo", itens: "o que vejo|o que sinto|o que quero", sub: "no espelho|no dia a dia|como resultado" };
  s.bx = s.by = null; s.bscale = 1; s.bw = s.bh = null;
}
var TEXTO_COMP = {
  "a-capa": { tipo: "capa", titulo: "Ela **não\nqueria** mexer\nno nariz", extra: "(de novo)", subtitulo: "e eu tive que falar  \u203A" },
  "a-fala": { extra: "E eu no meu dia\nmenos sincero:", nota: "Como é que você teve coragem de fazer o nariz comigo lá no comecinho e hoje, depois de um bocado, não quer mais?" },
  "a-prova": { titulo: "Novembro\n**2025** foi a\nprimeira\nvez.", rot2: "2025", rot3: "2025" },
  "a-comparacao": { titulo: "2026 o **novo** deu espaço." },
  "a-lado": { titulo: "Mesmo rosto,\n**mais equilíbrio.**" },
  "a-resultado": { titulo: "Resultado\nque **encanta.**" },
  "a-detalhe": { titulo: "**Detalhes** do lábio" },
  "a-autor": { tipo: "fechamento", titulo: "Para quem\n**valoriza**", rel: "arte", extra: "em\n**faces.**", subtitulo: "Seu rosto não é feito de partes, ele é uma **obra de arte viva**. Objeto de uma harmonização facial com realismo, singularidade e elegância." },
  "p-capa": { tipo: "capa", titulo: "o processo da sua\n**harmonização**\nem 4 passos", subtitulo: "da primeira conversa ao retorno, sem pressa e sem surpresa.", passos: 4 },
  "p-texto": { titulo: "**3.** o diagnóstico\nna **conversa**", extra: "Aqui eu entendo o seu momento com três perguntas:", subtitulo: "O que te incomoda hoje?\nO que você espera do resultado?\nO que já tentou antes?", fecho: "**Pelas respostas, eu sei se faz sentido seguir.**" },
  "p-diagrama": { titulo: "**4.** o plano feito\npara o **seu rosto**", fecho: "**Cada rosto pede um plano diferente.**", subtitulo: "**Como fazer:** aceite fazer em etapas e combine o prazo de cada uma.\n**Erro comum:** querer tudo no mesmo dia e perder a naturalidade.", diag: { tipo: "fluxo", itens: "avaliação|plano|aplicação", sub: "rosto inteiro|etapas e prazos|pouco por vez" } },
  "p-fechamento": { tipo: "fechamento", titulo: "em qual passo\nvocê está **hoje?**", subtitulo: "comenta aqui o número e eu te mando o **guia completo** dessa fase.", passos: 4 },
  capa: { tipo: "capa", rel: "quem é", titulo: "Moisés\n**Persin**", extra: "e como eu **cheguei até aqui**" },
  cartao: { titulo: "sou **dentista** e faço\n**harmonização facial**\nem mossoró, natal\ne assú.", subtitulo: "tenho uma convicção que guia o meu trabalho:", nota: "beleza boa é a que respeita **quem você já é.**", extra: "no sorriso, no rosto e na autoestima.", rodape: "moisés persin · cirurgião-dentista · harmonização facial" },
  clara: { titulo: "**antes de cuidar**\n**de rostos, aprendi**\n**a cuidar de**\n**sorrisos.**", subtitulo: "a odontologia me deu **precisão, anatomia e paciência**, e explica o jeito que eu planejo cada rosto." },
  faixa: { extra: "entendi cedo que", titulo: "**constância**", rel: "vira resultado", subtitulo: "a mesma disciplina do treino é a que eu levo para cada **planejamento**: etapa por etapa, sem pular nenhuma." },
  quadro: { titulo: "**eu acompanho**\n**pessoas que**\n**querem:**", subtitulo: "se reconhecer no espelho\n\num resultado natural,\nsem exagero\n\ndecidir com calma\ne segurança." },
  convite: { tipo: "fechamento", titulo: "**se**\n**você**\n**quer**", subtitulo: "**conhecer o meu trabalho,** ou entender **o que combina com o seu rosto**, o link da bio te leva até mim.", extra: "**me conta nos comentários:** o que você mudaria primeiro, o sorriso ou o rosto?" }
};
function laminaStory(cp) {
  var s = novaLamina({ tipo: "conteudo" }), T = TEXTO_COMP[cp] || {};
  aplicaComp(s, cp);
  ["tipo", "titulo", "subtitulo", "rel", "nota", "extra", "rodape", "fecho", "passos", "rot1", "rot2", "rot3"].forEach(function (k) { if (T[k] != null) s[k] = T[k]; });
  if (T.diag) s.diag = JSON.parse(JSON.stringify(T.diag));
  return s;
}
function seqProc(n) { var o = []; for (var i = 0; i < n; i++) o.push(i === 0 ? "p-capa" : i === n - 1 ? "p-fechamento" : (i % 2 ? "p-texto" : "p-diagrama")); return o; }
var ORDEM_AD = ["a-fala", "a-prova", "a-comparacao", "a-lado", "a-resultado", "a-detalhe"], PRIO_AD = ["a-lado", "a-comparacao", "a-fala", "a-resultado", "a-prova", "a-detalhe"];
function seqAD(n) {
  if (n <= 1) return ["a-lado"]; if (n === 2) return ["a-capa", "a-lado"];
  var k = n - 2, meio;
  if (k <= 6) { var esc = PRIO_AD.slice(0, k); meio = ORDEM_AD.filter(function (c) { return esc.indexOf(c) >= 0; }); }
  else { meio = ORDEM_AD.slice(); for (var i = 6; i < k; i++) meio.push(ORDEM_AD[(i - 6) % 6] === "a-lado" ? "a-resultado" : ORDEM_AD[(i - 6) % 6]); }
  return ["a-capa"].concat(meio, ["a-autor"]);
}
var IA_AD = {
  "a-capa": "capa = gancho da história da paciente (ex.: 'Ela **não queria** mexer no nariz'), subtitulo = chamada curta que vira tarja (ex.: 'e eu tive que falar')",
  "a-fala": "fala = titulo com a abertura curta (ex.: 'E eu no meu dia menos sincero:') e subtitulo com a fala entre conversa, 1 a 2 frases",
  "a-prova": "linha do tempo = titulo com quando tudo começou (ex.: 'Novembro **2025** foi a primeira vez.')",
  "a-comparacao": "antes e depois empilhado = titulo de uma linha (ex.: '2026 o **novo** deu espaço.')",
  "a-lado": "tela dividida (antes e depois lado a lado) = titulo de 2 linhas curtas (ex.: 'Mesmo rosto, **mais equilíbrio.**'), subtitulo vazio",
  "a-resultado": "resultado = titulo de 2 linhas curtíssimas (ex.: 'Resultado que **encanta.**')",
  "a-detalhe": "detalhe = titulo curto (ex.: '**Detalhes** do lábio')",
  "a-autor": "fechamento autoral = titulo curto em 2 linhas, rel com UMA palavra (ex.: 'arte') e subtitulo de 1 a 2 frases sobre o seu jeito de trabalhar"
};
function textoIA_AD(n) {
  var sq = seqAD(n === "auto" ? 8 : Number(n) || 8);
  return " ESTILO ANTES E DEPOIS (caso contado, exatamente " + sq.length + " lâminas nesta sequência, frases com inicial maiúscula): " + sq.map(function (c, i) { return (i + 1) + " " + IA_AD[c]; }).join("; ") + ". A lâmina de tela dividida é obrigatória. rel vazio fora do fechamento. Sem promessa de resultado, sem emoji.";
}
function seqComps(n) { var meio = ["cartao", "clara", "faixa", "quadro"], o = []; for (var i = 0; i < n; i++) o.push(i === 0 ? "capa" : i === n - 1 ? "convite" : meio[(i - 1) % 4]); return o; }
function desenhaPassos(ctx, s, y, claro) {
  var n = Math.min(8, Math.max(2, Number(s.passos) || 4)), gap = 14, w = (888 - gap * (n - 1)) / n;
  for (var i = 0; i < n; i++) {
    var k = i + 1, bg = COR.g300, tx = COR.g900;
    if (k % 2 === 0) bg = COR.g500;
    if (k % 3 === 0) { bg = COR.g700; tx = COR.g100; }
    var x = 96 + i * (w + gap);
    ctx.fillStyle = bg; ctx.fillRect(Math.round(x), y, Math.round(w), Math.round(w));
    ctx.fillStyle = tx; ctx.font = "700 " + Math.round(Math.min(64, w * 0.4)) + "px Manrope, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(String(k), x + w / 2, y + w / 2 + Math.min(64, w * 0.4) * 0.36);
  }
  ctx.textAlign = "start";
}
function desenhaDiagrama(ctx, s, y, claro) {
  var d = s.diag || {}, it = String(d.itens || "").split("|").map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 5);
  var sb = String(d.sub || "").split("|").map(function (x) { return x.trim(); });
  if (!it.length) return;
  var linha = claro ? COR.g900 : COR.g100, fraco = claro ? COR.g700 : COR.g300, cheio = claro ? COR.g700 : COR.g300, txCheio = claro ? COR.g100 : COR.g900;
  ctx.save(); ctx.strokeStyle = linha; ctx.lineWidth = 3; ctx.textAlign = "center";
  if (d.tipo === "linha") {
    var x0 = 140, x1 = 940, n = it.length, yy = y + 70;
    ctx.beginPath(); ctx.moveTo(96, yy); ctx.lineTo(984, yy); ctx.stroke();
    for (var i = 0; i < n; i++) {
      var x = n === 1 ? (x0 + x1) / 2 : x0 + (x1 - x0) * i / (n - 1);
      ctx.fillStyle = i === n - 1 ? cheio : (claro ? COR.g100 : COR.g900); ctx.fillRect(x - 14, yy - 14, 28, 28); ctx.strokeRect(x - 14, yy - 14, 28, 28);
      ctx.fillStyle = linha; ctx.font = "700 28px Manrope, sans-serif"; ctx.fillText(it[i], x, yy - 40);
      if (sb[i]) { ctx.fillStyle = fraco; ctx.font = "400 25px Manrope, sans-serif"; ctx.fillText(sb[i], x, yy + 62); }
    }
  } else {
    var n2 = it.length, gap = d.tipo === "comparacao" ? 60 : 90, bw = (888 - gap * (n2 - 1)) / n2, bh = 110;
    for (var j = 0; j < n2; j++) {
      var bx = 96 + j * (bw + gap), ult = j === n2 - 1;
      if (ult) { ctx.fillStyle = cheio; ctx.fillRect(bx, y + 20, bw, bh); }
      ctx.strokeRect(bx, y + 20, bw, bh);
      ctx.fillStyle = ult ? txCheio : linha; ctx.font = "700 28px Manrope, sans-serif"; ctx.fillText(it[j], bx + bw / 2, y + 20 + bh / 2 + 10);
      if (sb[j]) { ctx.fillStyle = fraco; ctx.font = "400 25px Manrope, sans-serif"; ctx.fillText(sb[j], bx + bw / 2, y + 20 + bh + 46); }
      if (!ult) {
        var ax = bx + bw + 6, ay = y + 20 + bh / 2;
        if (d.tipo === "comparacao") { ctx.fillStyle = linha; ctx.font = "400 40px Manrope, sans-serif"; ctx.fillText("×", bx + bw + gap / 2, ay + 13); }
        else { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + gap - 12, ay); ctx.moveTo(ax + gap - 28, ay - 12); ctx.lineTo(ax + gap - 12, ay); ctx.lineTo(ax + gap - 28, ay + 12); ctx.stroke(); }
      }
    }
  }
  ctx.restore();
}
var _grao = null;
function graoPadrao(ctx) {
  if (!_grao) {
    var cv = document.createElement("canvas"); cv.width = cv.height = 256;
    var g = cv.getContext("2d"), d = g.createImageData(256, 256);
    for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); _grao = cv;
  }
  return ctx.createPattern(_grao, "repeat");
}
function divisaoDe(p, s) { return (s && s.divisao) || (p && p.formato === "story" ? "empilhado" : "colunas"); }
function slotRect(p, s, n) {
  var D = DIM[p.formato], col = divisaoDe(p, s) === "colunas";
  return col ? { x: n === 1 ? 0 : D.w / 2, y: 0, w: D.w / 2, h: D.h } : { x: 0, y: n === 1 ? 0 : D.h / 2, w: D.w, h: D.h / 2 };
}
function slotsDe(p, s) {
  var D = DIM[p.formato], cp = ehADc(p) ? compDe(s) : "a-lado";
  if (cp === "a-comparacao" || cp === "a-detalhe") return [{ n: 1, x: 0, y: 0, w: D.w, h: D.h / 2 }, { n: 2, x: 0, y: D.h / 2, w: D.w, h: D.h / 2 }];
  if (cp === "a-prova") return [{ n: 1, x: 0, y: 0, w: D.w, h: D.h }, { n: 2, x: 317, y: 50, w: 352, h: 522, cartao: true }, { n: 3, x: 709, y: 175, w: 315, h: 560, cartao: true }];
  if (cp !== "a-lado") return [{ n: 1, x: 0, y: 0, w: D.w, h: D.h }];
  return [1, 2].map(function (n) { var r = slotRect(p, s, n); r.n = n; return r; });
}
var NOMES_SLOT = { "a-lado": ["Foto antes", "Foto depois"], "a-comparacao": ["Foto antes", "Foto depois"], "a-detalhe": ["Close antes", "Close depois"], "a-prova": ["Foto de fundo", "Print 1", "Print 2"] };
function nomesSlot(p, s) { return NOMES_SLOT[ehADc(p) ? compDe(s) : "a-lado"] || ["Foto"]; }
function fotoKey(n) { return n === 1 ? "foto" : "foto" + n; }
function slotAtivo(p, s) { var n = Number(s && s.slot) || 1, q = slotsDe(p, s).length; return n >= 1 && n <= q ? n : 1; }
function slotDe(p, s, c) {
  var sl = slotsDe(p, s);
  for (var i = sl.length - 1; i >= 0; i--) { var r = sl[i]; if (c.x >= r.x && c.x <= r.x + r.w && c.y >= r.y && c.y <= r.y + r.h) return r.n; }
  return 1;
}
var ROT_PAD = { "a-lado": ["ANTES", "DEPOIS"], "a-comparacao": ["ANTES", ""], "a-detalhe": ["ANTES", "DEPOIS"], "a-prova": ["", "2025", "2025"] };
function rotuloTxt(p, s, n) { var v = s["rot" + n]; if (v != null) return v; var d = ROT_PAD[ehADc(p) ? compDe(s) : "a-lado"] || []; return d[n - 1] || ""; }
function fotoDe(s, p) { return s ? (ehADs(p, s) ? s[fotoKey(slotAtivo(p, s))] : s.foto) : null; }
function dimFoto(p, s) { if (ehStory(p) && areaFoto(s)) { var A0 = areaFoto(s); return { w: A0.w, h: A0.h }; } if (!ehADs(p, s)) return DIM[p.formato]; var r = slotsDe(p, s)[slotAtivo(p, s) - 1]; return { w: r.w, h: r.h }; }
function temFotoAlvo(s, p) { var f = fotoDe(s, p); return !!(s && !ehProc(p) && (s.fundo === "foto" || ehStory(p)) && f && f.url); }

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
    id: uid("p"), nome: nome || "Novo projeto", formato: formato || "feed", estilo: "regular-bold", modelo: "padrao",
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
function toqueProjeto() { var p = atual(); if (p) p.atualizado = Date.now(); agendaSalvar("projeto", p); if (!HIST.aplicando) agendaHist(); if (p && p.formato === "feed") agendaDerivados(p); }
// desfazer / refazer: fotos do projeto (lâminas, estilo e nome) a cada mudança
var HIST = { por: {}, timer: null, aplicando: false };
function fotoHist(p) { return JSON.stringify({ slides: p.slides, modelo: p.modelo || null, estilo: p.estilo || null, nome: p.nome }); }
function histDe(p) { if (!p) return null; var h = HIST.por[p.id]; if (!h) { h = HIST.por[p.id] = { pilha: [fotoHist(p)], pos: 0 }; } return h; }
function gravaHist() {
  clearTimeout(HIST.timer); HIST.timer = null;
  var p = atual(), h = histDe(p); if (!h) return;
  var f = fotoHist(p); if (f === h.pilha[h.pos]) { pintaHist(); return; }
  h.pilha = h.pilha.slice(0, h.pos + 1); h.pilha.push(f);
  if (h.pilha.length > 80) h.pilha.shift(); h.pos = h.pilha.length - 1; pintaHist();
}
function agendaHist() { clearTimeout(HIST.timer); HIST.timer = setTimeout(gravaHist, 450); pintaHist(); }
function aplicaHist(d) {
  if (HIST.timer) gravaHist();
  var p = atual(), h = histDe(p); if (!h) return;
  var j = h.pos + d; if (j < 0 || j >= h.pilha.length) { toast(d < 0 ? "Nada para desfazer." : "Nada para refazer."); return; }
  h.pos = j; var o = JSON.parse(h.pilha[j]);
  p.slides = o.slides; p.modelo = o.modelo || undefined; if (!o.modelo) delete p.modelo; p.estilo = o.estilo || p.estilo; p.nome = o.nome;
  S.idx = Math.min(S.idx, p.slides.length - 1);
  HIST.aplicando = true; toqueProjeto(); HIST.aplicando = false;
  montaTira(); atualizaPainel(); dimensionaTela(); pedeRedesenho(); pintaHist();
}
function pintaHist() {
  var p = atual(), h = p && HIST.por[p.id], a = $("b-desfazer"), b = $("b-refazer"); if (!a || !b) return;
  a.disabled = !h || (h.pos <= 0 && !HIST.timer); b.disabled = !h || h.pos >= h.pilha.length - 1;
}

// ---------- persistência (db com reserva em localStorage) ----------
function lsKey(c) { return "estudio:" + c; }
function lsLer(c) { try { return JSON.parse(localStorage.getItem(lsKey(c)) || "[]"); } catch (e) { return []; } }
function lsGravar(c, arr) { try { localStorage.setItem(lsKey(c), JSON.stringify(arr)); } catch (e) { /* sem espaço */ } }

function agendaSalvar(tipo, obj) {
  if (!obj) return;
  try { propaga(tipo, obj); } catch (e) { /* ignora */ }
  setStatus("salvando");
  var chave = tipo + ":" + obj.id;
  clearTimeout(timers[chave]);
  timers[chave] = setTimeout(function () { salvarAgora(tipo, obj); }, 600);
}

// ---------- integração entre as abas (roteiro, carrossel, stories, reels, legendas) ----------
function pedidoDe(id) { return S.textos.find(function (t) { return t.tipo === "pedido" && t.id === id; }) || null; }
function legendaDoProjeto(p) { return S.textos.find(function (t) { return t.tipo === "legenda" && t.projeto === p.id; }) || null; }
function propaga(tipo, obj) {
  if (tipo === "texto" && obj.tipo === "pedido") {
    // roteiro -> carrossel e legenda
    S.projetos.filter(function (p) { return p.pedido === obj.id && p.formato === "feed"; }).forEach(function (p) {
      var mudou = false;
      (obj.laminas || []).forEach(function (l, i) {
        var sl = p.slides[i]; if (!sl) return;
        if (l.titulo && sl.titulo !== l.titulo) { sl.titulo = l.titulo; sl.tituloAuto = null; mudou = true; }
        if (l.subtitulo != null && sl.subtitulo !== l.subtitulo) { sl.subtitulo = l.subtitulo; mudou = true; }
      });
      if (obj.titulo && p.nome !== obj.titulo) { p.nome = obj.titulo; mudou = true; }
      var lg = legendaDoProjeto(p); if (lg && obj.legenda != null && lg.conteudo !== obj.legenda) { lg.conteudo = obj.legenda; agendaSalvar("texto", lg); }
      if (mudou) { agendaSalvar("projeto", p); agendaDerivados(p); if (atual() === p && S.secao !== "criar") { montaTira(); pedeRedesenho(); } }
    });
  } else if (tipo === "texto" && obj.tipo === "legenda" && obj.projeto) {
    // legenda -> roteiro
    var p = S.projetos.find(function (x) { return x.id === obj.projeto; }), t = p && p.pedido ? pedidoDe(p.pedido) : null;
    if (t && t.legenda !== obj.conteudo) { t.legenda = obj.conteudo; agendaSalvar("texto", t); }
  } else if (tipo === "projeto" && obj.pedido && obj.formato === "feed") {
    // carrossel -> roteiro
    var t2 = pedidoDe(obj.pedido); if (!t2) return; var mu = false;
    (t2.laminas || []).forEach(function (l, i) {
      var sl = obj.slides[i]; if (!sl) return;
      if (typeof sl.titulo === "string" && l.titulo !== sl.titulo) { l.titulo = sl.titulo; mu = true; }
      if (typeof sl.subtitulo === "string" && l.subtitulo !== sl.subtitulo) { l.subtitulo = sl.subtitulo; mu = true; }
    });
    if (obj.nome && t2.titulo !== obj.nome) { t2.titulo = obj.nome; mu = true; }
    if (mu) agendaSalvar("texto", t2);
  }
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
var TP_PAD = { titulo: { lh: 0.90, tr: -0.02 }, subtitulo: { lh: 1.32, tr: -0.02 }, nota: { lh: 1.18, tr: -0.025 }, extra: { lh: 1.22, tr: -0.025 }, fecho: { lh: 1.15, tr: -0.02 } };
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
var COPIAS = ["copia1", "copia2", "copia3", "copia4"];
var ORDEM = ["rel", "titulo", "subtitulo", "nota", "extra", "fecho", "copia1", "copia2", "copia3", "copia4", "assinatura"];
function ehCopia(id) { return /^copia\d$/.test(id || ""); }
function ehRot(id) { return /^rot\d$/.test(id || ""); }
var ROTS_TMP = {};
function clampK(v) { return Math.min(3, Math.max(0.3, v || 1)); }
function medeParte(ctx, id, s, p, W) {
  var E = ESC[p.formato], temRel = !!(s.rel && s.rel.trim() && !ehRotina(p)), tSize = temRel && !ehComp(p) ? E.tituloRel : E.titulo, q, lh, w;
  if (id === "rel") {
    if (!temRel || ehRotina(p)) return null;
    ctx.font = "400 " + E.rel + "px Relationship, cursive";
    var rw = ctx.measureText(s.rel.trim()).width;
    return { id: id, w: rw, h: E.rel * 0.78, texto: s.rel.trim(), size: E.rel, estouro: rw > W };
  }
  if (id === "titulo" || id === "subtitulo") {
    var txt = id === "titulo" ? s.titulo : s.subtitulo;
    if (!txt || !txt.trim()) return null;
    var size = id === "titulo" ? tSize : E.corpo;
    var tm = tarjaModo(p, s), tp = tpDe(s, id), tarja = id === "subtitulo" ? (tm === "sub" || tm === "tudo") : (tm === "tit" || tm === "tudo");
    var pad = tarja ? Math.round(size * (id === "titulo" ? 0.3 : 0.5)) : 0;
    if (tarja && !(s.tp && s.tp[id] && s.tp[id].lh != null)) tp.lh = id === "titulo" ? 1.5 : 1.62;
    q = quebra(ctx, parseRuns(limpaEmoji(txt), id === "titulo" ? p.estilo : "regular-bold"), size, Math.max(60, W - pad * 2), tp.tr);
    lh = size * tp.lh; w = 0;
    q.linhas.forEach(function (l) { w = Math.max(w, l.w + pad * 2); });
    return { id: id, w: w, h: q.linhas.length * lh, linhas: q.linhas, size: size, lh: lh, tr: tp.tr, estouro: q.estouro, tarja: tarja, pad: pad };
  }
  if (id === "nota" || id === "extra" || id === "fecho") {
    var tx = id === "nota" ? s.nota : id === "fecho" ? s.fecho : s.extra;
    if (!ehComp(p) || !tx || !tx.trim()) return null;
    var sz = E.corpo, tpn = tpDe(s, id), pd = id === "nota" ? Math.round(sz * 0.9) : 0;
    var qn = quebra(ctx, parseRuns(limpaEmoji(tx), "regular-bold"), sz, Math.max(60, W - pd * 2), tpn.tr);
    var lhn = sz * tpn.lh, wn = 0;
    qn.linhas.forEach(function (l) { wn = Math.max(wn, l.w + pd * 2); });
    if (id === "nota") wn = W;
    return { id: id, w: wn, h: qn.linhas.length * lhn + pd * 2, linhas: qn.linhas, size: sz, lh: lhn, tr: tpn.tr, estouro: qn.estouro, pad: pd, nota: id === "nota" };
  }
  if (ehCopia(id)) {
    var cpi = s.cp && s.cp[id]; if (!cpi || !cpi.txt || !cpi.txt.trim()) return null;
    if (cpi.de === "rel") { ctx.font = "400 " + E.rel + "px Relationship, cursive"; var rw2 = ctx.measureText(cpi.txt.trim()).width; return { id: id, w: rw2, h: E.rel * 0.78, texto: cpi.txt.trim(), size: E.rel, rel: true, estouro: false }; }
    var tit = cpi.de === "titulo", szc = tit ? tSize : E.corpo, tpc = tpDe(s, id);
    var qc = quebra(ctx, parseRuns(limpaEmoji(cpi.txt), tit ? p.estilo : "regular-bold"), szc, Math.max(60, W), tpc.tr), lhc = szc * tpc.lh, wc = 0;
    qc.linhas.forEach(function (l) { wc = Math.max(wc, l.w); });
    return { id: id, w: wc, h: qc.linhas.length * lhc, linhas: qc.linhas, size: szc, lh: lhc, tr: tpc.tr, estouro: qc.estouro, tit: tit };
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
  if (ehRot(sel)) return (L.rots && L.rots[sel.slice(3)]) || null;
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
function lumaHex(h) { var m = /^#?([0-9a-f]{6})$/i.exec(String(h || "")); if (!m) return 1; var n = parseInt(m[1], 16); function lin(c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); } return 0.2126 * lin(n >> 16 & 255) + 0.7152 * lin(n >> 8 & 255) + 0.0722 * lin(n & 255); }
var ESF_PAD = { esfL: 100, esfA: 100, esfS: 50, esfX: 0, esfY: 0 };
function vEsf(s, k) { return s[k] != null ? Number(s[k]) : ESF_PAD[k]; }
function geoEsf(s, UE) {
  return { cx: UE.x + UE.w / 2 + vEsf(s, "esfX"), cy: UE.y + UE.h / 2 + vEsf(s, "esfY"),
    rx: Math.max(30, (UE.w * 0.8 + 55) * vEsf(s, "esfL") / 100), ry: Math.max(30, (UE.h * 0.9 + 55) * vEsf(s, "esfA") / 100),
    pexp: 3.6 - vEsf(s, "esfS") / 100 * 2.8 };
}
var guiaEsfT = null;
function mostraGuiaEsf() { S.esfGuiaAte = Date.now() + 1400; clearTimeout(guiaEsfT); guiaEsfT = setTimeout(pedeRedesenho, 1450); pedeRedesenho(); }
function pintaEsf(s) { document.querySelectorAll("#seg-esf button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.esf === (s.esfModo || "auto"))); }); var r = $("esf-ajustes"); if (r) r.hidden = s.esfModo === "off"; var q = $("q-esf-aj"); if (q) q.hidden = s.esfModo === "off";
  ["esfL", "esfA", "esfS", "esfX", "esfY"].forEach(function (k) { var el = $("f-" + k); if (el && document.activeElement !== el) el.value = vEsf(s, k); var o = $("o-" + k); if (o) o.textContent = fmtEsf(k, vEsf(s, k)); }); }
function fmtEsf(k, v) { return k === "esfX" || k === "esfY" ? (v > 0 ? "+" : "") + Math.round(v) : Math.round(v) + "%"; }
function estadoEsf(s, L) { var el = $("esf-estado"); if (!el || !L) return; var tx = s.esfModo === "off" ? "Sem esfumado nesta lâmina." : s.esfModo === "manual" ? "Sempre ligado, na intensidade escolhida." : (L.esfAlpha > 0.01 ? "Auto: entrou leve (" + Math.round(L.esfAlpha * 100) + "%) para dar contraste." : "Auto: contraste já está bom, sem esfumado."); if (el.textContent !== tx) el.textContent = tx; }
function p95Luma(ctx, r, q) {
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
    return vals[Math.floor(vals.length * (q || 0.95))] || 0;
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
  garanteAD(p, s);
  if (ehProc(p)) {
    var cpp = compDe(s), Pp = PRESET_COMP[cpp] || {}, claroP = (FUNDO_COMP[cpp] || "") === COR.g100;
    ctx.fillStyle = FUNDO_COMP[cpp] || COR.g900; ctx.fillRect(0, 0, W, H);
    if (Pp.faixa) desenhaPassos(ctx, s, Pp.faixa, claroP);
    if (Pp.diag) desenhaDiagrama(ctx, s, Pp.diag, claroP);
  } else if (ehStory(p)) {
    var AF = areaFoto(s), cpd = compDe(s);
    ctx.fillStyle = FUNDO_COMP[cpd] || COR.g700; ctx.fillRect(0, 0, W, H);
    var imS = s.foto && s.foto.url ? pegaImg(urlFoto(s.foto)) : null;
    ctx.save(); ctx.beginPath(); ctx.rect(AF.x, AF.y, AF.w, AF.h); ctx.clip();
    if (imS) { ctx.translate(AF.x, AF.y); desenhaFoto(ctx, imgAjustada(imS, s.foto), s.foto, AF.w, AF.h); temFoto = true; }
    else if (AF.w < W || AF.h < H) {
      ctx.fillStyle = COR.g500; ctx.fillRect(AF.x, AF.y, AF.w, AF.h);
      ctx.fillStyle = COR.g100; ctx.font = "600 26px Manrope, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("escolha a foto", AF.x + AF.w / 2, AF.y + AF.h / 2); ctx.textAlign = "start";
    }
    ctx.restore();
  } else if (s.fundo === "foto" && ehADs(p, s)) {
    var cpA = ehADc(p) ? compDe(s) : "a-lado", slA = slotsDe(p, s), nmA = nomesSlot(p, s);
    slA.forEach(function (r) {
      var f = s[fotoKey(r.n)];
      ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
      ctx.fillStyle = r.cartao ? COR.g700 : (r.n === 1 ? "#2A2E36" : "#353A43"); ctx.fillRect(r.x, r.y, r.w, r.h);
      var imn = f && f.url ? pegaImg(urlFoto(f)) : null;
      if (imn) { ctx.translate(r.x, r.y); desenhaFoto(ctx, imgAjustada(imn, f), f, r.w, r.h); temFoto = true; }
      else if (!opts.exportar) {
        ctx.fillStyle = COR.g300; ctx.font = "600 24px Manrope, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("escolha: " + (nmA[r.n - 1] || "foto").toLowerCase(), r.x + r.w / 2, r.y + (r.n === 1 && slA.length === 3 ? r.h - 60 : r.h / 2)); ctx.textAlign = "start";
      }
      ctx.restore();
    });
    ROTS_TMP = {}; if (s.rotulos !== false) desenhaRotulosAD(ctx, p, s, cpA, slA);
  } else if (s.fundo === "foto" && s.foto && s.foto.url) {
    var im = pegaImg(urlFoto(s.foto));
    if (im) { desenhaFoto(ctx, imgAjustada(im, s.foto), s.foto, W, H); temFoto = true; }
  }
  var L = layout(ctx, s, p); L.rots = ROTS_TMP; ROTS_TMP = {};
  var esfAlpha = 0, U = L.uni;
  if (ehComp(p)) {
    var bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9, achou = false;
    L.items.forEach(function (it) { if (["titulo", "subtitulo", "extra", "nota", "fecho"].indexOf(it.id) < 0) return; achou = true; bx0 = Math.min(bx0, it.rect.x); by0 = Math.min(by0, it.rect.y); bx1 = Math.max(bx1, it.rect.x + it.rect.w); by1 = Math.max(by1, it.rect.y + it.rect.h); });
    U = achou ? { x: bx0, y: by0, w: bx1 - bx0, h: by1 - by0 } : { x: 0, y: 0, w: 0, h: 0 };
    if (compDe(s) === "quadro" && achou) { ctx.fillStyle = COR.g900; ctx.fillRect(Math.round(U.x - 80), Math.round(U.y - 80), Math.round(U.w + 160), Math.round(U.h + 160)); L.quadro = { x: U.x - 80, y: U.y - 80, w: U.w + 160, h: U.h + 160 }; }
  }
  var UE = (function () { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ok = false; L.items.forEach(function (it) { if (it.id !== "titulo" && it.id !== "subtitulo") return; ok = true; x0 = Math.min(x0, it.rect.x); y0 = Math.min(y0, it.rect.y); x1 = Math.max(x1, it.rect.x + it.rect.w); y1 = Math.max(y1, it.rect.y + it.rect.h); }); return ok ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : { x: 0, y: 0, w: 0, h: 0 }; })();
  if (s.caixa && UE.w > 0) {
    var cxp = 46, cyp = 38, cx0 = Math.round(UE.x - cxp), cw0 = Math.round(UE.w + cxp * 2);
    if (s.caixaCentro !== false) cx0 = Math.round((W - cw0) / 2);
    ctx.fillStyle = s.caixa; ctx.fillRect(cx0, Math.round(UE.y - cyp), cw0, Math.round(UE.h + cyp * 2));
  }
  if ((s.fundo === "foto" || ehStory(p)) && temFoto && s.esfModo !== "off" && !s.caixa && UE.w > 0) {
    if (s.esfModo === "manual") esfAlpha = Math.min(0.4, Math.max(0, s.esf));
    else {
      // só quando falta contraste: texto claro sobre área clara (fundo medido no próprio retângulo do texto)
      var lt = lumaHex(corDe(s, "titulo", c.texto));
      if (lt > 0.45) {
        var q = p95Luma(ctx, { x: UE.x - 8, y: UE.y - 8, w: UE.w + 16, h: UE.h + 16 }, 0.8);
        var lim = (lt + 0.05) / 3.2 - 0.05; // contraste mínimo de texto grande
        if (q == null) esfAlpha = 0.25;
        else if (q > lim) esfAlpha = Math.min(0.4, (1 - lim / q) * 1.1);
      }
    }
  }
  L.esfAlpha = esfAlpha;
  if (esfAlpha > 0.01) {
    // elíptico, espaçado e invisível: só melhora o contraste do título e do subtítulo, sem borda perceptível
    var G = geoEsf(s, UE), cx = G.cx, cy = G.cy, rx = G.rx, ry = G.ry, pexp = G.pexp;
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(rx, ry);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (var gi = 0; gi <= 12; gi++) { var gt = gi / 12, ga = esfAlpha * Math.pow(1 - gt * gt, pexp); g.addColorStop(gt, "rgba(0,0,0," + ga.toFixed(4) + ")"); }
    ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  if (!opts.exportar && opts.selecao && UE.w > 0 && s.esfModo !== "off" && (s.fundo === "foto" || ehStory(p)) && (opts.guias || Date.now() < (S.esfGuiaAte || 0))) {
    var G2 = geoEsf(s, UE); ctx.save(); ctx.setLineDash([10, 8]); ctx.lineWidth = 2 / (ctx.getTransform().a || 1); ctx.strokeStyle = "rgba(237,240,240,.85)";
    ctx.beginPath(); ctx.ellipse(G2.cx, G2.cy, G2.rx, G2.ry, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  if (!opts.exportar && s.adesivo && p.formato === "story") desenhaAdesivo(ctx, s, W, H);
  if (!opts.exportar && opts.selecao && ehCapaReels(p)) {
    var y0 = (H - W * 1.25) / 2; ctx.save(); ctx.fillStyle = "rgba(31,34,40,.35)"; ctx.fillRect(0, 0, W, y0); ctx.fillRect(0, H - y0, W, y0);
    ctx.setLineDash([12, 10]); ctx.strokeStyle = "rgba(237,240,240,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(W, y0); ctx.moveTo(0, H - y0); ctx.lineTo(W, H - y0); ctx.stroke();
    ctx.setLineDash([]); ctx.fillStyle = "rgba(237,240,240,.9)"; ctx.font = "600 26px Manrope, sans-serif"; ctx.fillText("o feed mostra só a faixa do meio (4:5)", 40, y0 - 22); ctx.restore();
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
      if (m.tarja) desenhaTarjas(ctx, m, it.oy, corDe(s, "tarjaFundo", s.fundo === "claro" ? COR.g900 : COR.g100), corDe(s, "titulo", s.fundo === "claro" ? COR.g100 : COR.g900), it);
      else desenhaLinhas(ctx, m.linhas, 0, it.oy, m.size, m.lh, corDe(s, "titulo", c.texto), true, it, m.tr);
    } else if (it.id === "subtitulo") {
      if (m.tarja) desenhaTarjas(ctx, m, it.oy, corDe(s, "tarjaFundo", s.fundo === "claro" ? COR.g900 : COR.g100), corDe(s, "subtitulo", s.fundo === "claro" ? COR.g100 : COR.g900), it);
      else desenhaLinhas(ctx, m.linhas, 0, it.oy, m.size, m.lh, corDe(s, "subtitulo", c.apoio), false, it, m.tr);
    } else if (it.id === "nota") {
      ctx.fillStyle = corDe(s, "notaFundo", COR.g300); ctx.fillRect(0, it.oy, it.boxW, m.h);
      var itN = { alinha: it.alinha, boxW: it.boxW - m.pad * 2 };
      ctx.save(); ctx.translate(m.pad, m.pad); desenhaLinhas(ctx, m.linhas, 0, it.oy, m.size, m.lh, corDe(s, "nota", COR.g900), false, itN, m.tr); ctx.restore();
    } else if (it.id === "extra" || it.id === "fecho") {
      desenhaLinhas(ctx, m.linhas, 0, it.oy, m.size, m.lh, corDe(s, it.id, c.apoio), false, it, m.tr);
    } else if (ehCopia(it.id)) {
      if (m.rel) { ctx.fillStyle = corDe(s, it.id, c.texto); ctx.font = "400 " + m.size + "px Relationship, cursive"; ctx.fillText(m.texto, deslocaX(it, m.w), it.oy + m.size * 0.62); }
      else desenhaLinhas(ctx, m.linhas, 0, it.oy, m.size, m.lh, corDe(s, it.id, m.tit ? c.texto : c.apoio), !!m.tit, it, m.tr);
    } else if (it.id === "assinatura") {
      var xx = deslocaX(it, m.w), base = it.oy + m.size;
      [["@", 700], ["moises", 400], ["persin", 700]].forEach(function (a) {
        ctx.font = a[1] + " " + m.size + "px Manrope, sans-serif"; ctx.fillStyle = corDe(s, "assinatura", c.texto);
        ctx.fillText(a[0], xx, base); xx += ctx.measureText(a[0]).width;
      });
    }
    ctx.restore();
  });
  if (ehComp(p)) {
    if (s.rodape && s.rodape.trim()) {
      ctx.save(); ctx.font = "500 20px Manrope, sans-serif"; if ("letterSpacing" in ctx) ctx.letterSpacing = "2px";
      ctx.fillStyle = corDe(s, "rodape", COR.g500); ctx.textAlign = "center"; ctx.fillText(limpaEmoji(s.rodape).toUpperCase(), W / 2, H - 64); ctx.restore();
    }
    if (ehADc(p) && compDe(s) === "a-fala" && s.aspas !== false) {
      var itQ = itemDe(L, "nota");
      if (itQ) { var qs = Math.round(200 * itQ.k); ctx.save(); ctx.font = "700 " + qs + "px Manrope, sans-serif"; ctx.fillStyle = corDe(s, "aspas", COR.g500); ctx.textAlign = "right"; ctx.fillText("\u201C", itQ.rect.x + 24 * itQ.k, itQ.rect.y + qs * 0.66); ctx.restore(); }
    }
    if (ehStory(p) && s.grao !== false) {
      ctx.save(); ctx.globalCompositeOperation = "overlay"; ctx.globalAlpha = temFoto && areaFoto(s) && areaFoto(s).w === W ? 0.10 : 0.16;
      ctx.fillStyle = graoPadrao(ctx); ctx.fillRect(0, 0, W, H); ctx.restore();
    }
  }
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
  L.handle = L.hLarg = L.hAlt = L.hDel = null;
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
      var af = opts.alcaF || 1, rotSel = ehRot(opts.sel);
      if (!rotSel) { ctx.beginPath(); ctx.arc(hx, hy, 17 * af, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); L.handle = { x: hx, y: hy }; }
      if (opts.sel !== "logo" && !rotSel) {
        L.hLarg = { x: R.x + R.w + 14, y: R.y + R.h / 2 }; L.hAlt = { x: R.x + R.w / 2, y: R.y + R.h + 14 };
        [L.hLarg, L.hAlt].forEach(function (hh) {
          ctx.beginPath(); ctx.arc(hh.x, hh.y, 13 * af, 0, Math.PI * 2); ctx.fillStyle = "#C7CDD3"; ctx.fill(); ctx.stroke();
        });
      }
      if (opts.sel !== "bloco" && opts.sel !== "foto") {
        var dx0 = R.x + R.w + 14, dy0 = R.y - 14, rr = 17 * af, xx = 6 * af;
        ctx.beginPath(); ctx.arc(dx0, dy0, rr, 0, Math.PI * 2); ctx.fillStyle = "#1F2228"; ctx.fill(); ctx.strokeStyle = "#EDF0F0"; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(dx0 - xx, dy0 - xx); ctx.lineTo(dx0 + xx, dy0 + xx); ctx.moveTo(dx0 + xx, dy0 - xx); ctx.lineTo(dx0 - xx, dy0 + xx); ctx.lineWidth = 3 * af; ctx.stroke();
        L.hDel = { x: dx0, y: dy0 };
      }
      ctx.restore();
    }
  }
  ctx.restore();
  return L;
}
function desenhaRotulosAD(ctx, p, s, cp, slots) {
  var W = DIM[p.formato].w, E0 = ESC[p.formato];
  slots.forEach(function (r) {
    var tx = limpaEmoji(rotuloTxt(p, s, r.n)).trim(); if (!tx) return;
    ctx.save();
    if (false) {
      var fs = p.formato === "story" ? 30 : 26; tx = tx.toUpperCase();
      ctx.font = "600 " + fs + "px Manrope, sans-serif"; if ("letterSpacing" in ctx) ctx.letterSpacing = (fs * 0.2) + "px";
      var tw = ctx.measureText(tx).width, px = 18, bh2 = fs * 1.9, bx2 = r.x + Math.min(E0.margem, 56), by2 = r.y + (r.y === 0 ? E0.topo : 48);
      ctx.fillStyle = corDe(s, "tarjaFundo", COR.g100); ctx.fillRect(Math.round(bx2), Math.round(by2), Math.round(tw + px * 2), Math.round(bh2));
      ctx.fillStyle = COR.g900; ctx.fillText(tx, bx2 + px, by2 + bh2 / 2 + fs * 0.35); ctx.restore(); return;
    }
    ctx.fillStyle = corDe(s, "rotulo", COR.g100);
    var x, y;
    if (cp === "a-prova") {
      ctx.font = "400 26px Manrope, sans-serif"; ctx.textAlign = "right";
      if (r.n === 2) { x = r.x - 14; y = r.y + 214; } else { x = r.x + r.w; y = r.y - 16; }
    } else {
      tx = tx.toUpperCase(); ctx.font = "500 22px Manrope, sans-serif"; if ("letterSpacing" in ctx) ctx.letterSpacing = "7px";
      if (cp === "a-detalhe") { if (r.n === 1) { ctx.textAlign = "left"; x = 178; y = r.y + 375; } else { ctx.textAlign = "right"; x = W - 104; y = r.y + 265; } }
      else if (cp === "a-lado" && r.x === 0 && r.w < W) { ctx.textAlign = "left"; x = 60; y = r.y + 68; }
      else if (p.formato === "story") { ctx.font = "500 26px Manrope, sans-serif"; if ("letterSpacing" in ctx) ctx.letterSpacing = "8px"; ctx.textAlign = "right"; x = W - 72; y = r.y + (r.y === 0 ? 250 : 80); }
      else { ctx.textAlign = "right"; x = W - 60; y = r.y + 68; }
    }
    ctx.fillText(tx, x, y);
    var w2 = ctx.measureText(tx).width, fsz = parseInt((ctx.font.match(/(\d+)px/) || [0, 24])[1], 10), al = ctx.textAlign;
    ROTS_TMP[r.n] = { x: al === "right" ? x - w2 : al === "center" ? x - w2 / 2 : x, y: y - fsz * 0.85, w: w2, h: fsz * 1.05 };
    ctx.restore();
  });
}
function deslocaX(L, w) {
  if (L.alinha === "centro") return (L.boxW - w) / 2;
  if (L.alinha === "dir") return L.boxW - w;
  return 0;
}
function desenhaTarjas(ctx, m, y, fundoCor, textoCor, L) {
  setTrack(ctx, m.size, m.tr);
  var bh = m.size * 1.34, pad = m.pad, alinha = L ? L.alinha : "esq";
  m.linhas.forEach(function (ln, i) {
    var lw = ln.w + pad * 2, bx = L ? deslocaX(L, lw) : 0, top = y + i * m.lh + (m.lh - bh) / 2;
    if (alinha === "esq") bx -= pad; else if (alinha === "dir") bx += pad;
    ctx.fillStyle = fundoCor; ctx.fillRect(Math.round(bx), Math.round(top), Math.round(lw), Math.round(bh));
    ctx.fillStyle = textoCor;
    var xx = bx + pad, base = top + bh / 2 + m.size * 0.35;
    ln.ws.forEach(function (w) { ctx.font = fonte(w.b, m.size); ctx.fillText(w.t, xx, base); xx += w.w; });
  });
  resetTrack(ctx);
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
  var s = p.slides[i], av = []; garanteAD(p, s);
  var txt = [s.titulo, s.subtitulo, s.rel, s.nota, s.extra, s.fecho].join(" ");
  if (ehProc(p) && /^\s*passo\s*\d/i.test(s.titulo || "")) av.push("Sem rótulo \"PASSO N\" acima do título: coloque o número dentro do título, em Bold (ex.: **3.** o diagnóstico).");
  if (EMOJI_RE.test(txt)) av.push("Há emoji no texto. Carrossel nunca leva emoji."); EMOJI_RE.lastIndex = 0;
  if (s.cor && s.fundo !== "foto") {
    var cf = cores(s.fundo).fundo, ruim = Object.keys(s.cor).filter(function (k) { return s.cor[k] && contraste(s.cor[k], cf) < 3; });
    if (ruim.length) av.push("Cor do texto com pouco contraste com o fundo (" + ruim.join(", ") + ").");
  }
  if (/@moisespersin/i.test(txt)) av.push("Não escreva @moisespersin no texto; use a opção de assinatura.");
  var ultima = i === p.slides.length - 1;
  if (s.assinatura && i !== 0 && !ultima) av.push("Assinatura só na capa e no fechamento.");
  if (i === 0 && !s.assinatura && !ehCapaReels(p)) av.push("A capa deve levar a assinatura @moisespersin.");
  if (ultima && p.slides.length > 1 && !s.assinatura) av.push("O fechamento deve levar a assinatura @moisespersin.");
  if (s.titulo && s.titulo.split("\n").length > 4) av.push("Título com mais de 4 linhas. Encurte.");
  if (s.rel && s.rel.trim() && s.titulo.length > 40 && !ehComp(p)) av.push("Com Relationship, mantenha o título curto.");
  if (s.fundo === "foto" && ehADs(p, s)) {
    var slC = slotsDe(p, s), nmC = nomesSlot(p, s), faltaC = slC.filter(function (r) { var f = s[fotoKey(r.n)]; return !(f && f.url); });
    if (faltaC.length) av.push(slC.length === 1 ? "Esta composição pede uma foto. Toque em Foto e escolha uma." : "Falta escolher: " + faltaC.map(function (r) { return (nmC[r.n - 1] || "foto").toLowerCase(); }).join(", ") + ".");
  }
  else if (ehProc(p)) { }
  else if (ehStory(p)) { if (!(s.foto && s.foto.url)) av.push("Esta composição pede uma foto. Toque em Foto e escolha uma."); }
  else if (s.fundo === "foto" && !(s.foto && s.foto.url)) av.push("Fundo de foto sem foto escolhida.");
  if (ehRotina(p) && s.subtitulo && s.subtitulo.split("\n").length > 4) av.push("Tarjas demais. Use até 4 linhas curtas.");
  if (ultima && p.slides.length > 1 && !ehADc(p) && !s.adesivo && !ehDerivado(p) && s.titulo.indexOf("?") < 0 && (s.subtitulo || "").indexOf("?") < 0) av.push("Fechamento costuma terminar em uma pergunta suave.");
  var tmp = document.createElement("canvas").getContext("2d");
  var L = layout(tmp, s, p), fora = false;
  L.items.forEach(function (it) { var r = it.rect; if (r.x < 0 || r.x + r.w > L.D.w + 1 || r.y < L.E.topo - 4 || r.y + r.h > L.D.h - L.E.base + 4) { if (!fora) av.push("Um texto passou da margem ou da zona segura."); fora = true; } });
  if ((ehStory(p) || ehADc(p)) && p.slides.filter(function (x) { return x.rel && x.rel.trim(); }).length > 2 && s.rel && s.rel.trim()) av.push("Relationship em mais de 2 lâminas. Deixe só em 1 ou 2 para continuar sendo destaque.");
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
  if (!secaoEditavel()) return;
  ultimoL = desenhaLamina(tctx, s, p, { escala: ultimaEscala, guias: S.guias, selecao: true, sel: S.sel, snap: drag && drag.snap, alcaF: alcaF() });
  estadoEsf(s, ultimoL);
  pintaMinis(); pintaAlertas(); posAbasTexto();
}
var redesenhaAgendado = false;
function pedeRedesenho() {
  if (redesenhaAgendado) return; redesenhaAgendado = true;
  requestAnimationFrame(function () { redesenhaAgendado = false; redesenha(); });
}

// interação: selecionar elemento, mover, redimensionar, enquadrar foto
var drag = null;
var pts = {};
var ALVOS_TEXTO = ["rel", "titulo", "subtitulo", "nota", "extra", "fecho", "assinatura", "copia1", "copia2", "copia3", "copia4"];
var CAMPO_DE = { rel: "f-rel", titulo: "f-titulo", subtitulo: "f-sub", nota: "f-nota", extra: "f-extra", fecho: "f-fecho", bloco: "f-titulo" };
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
  if (ehADs(p, s) && Object.keys(pts).length === 1) { var cs0 = coordsTela(e); var sl0 = slotDe(p, s, cs0); if (sl0 !== slotAtivo(p, s) && !(rectSel() && dentro(rectSel(), cs0))) { s.slot = sl0; atualizaPainel(); } }
  if (Object.keys(pts).length === 2 && temFotoAlvo(s, p)) {
    var fA = fotoDe(s, p), im0 = pegaImg(urlFoto(fA));
    if (im0) {
      var D0 = dimFoto(p, s), G0 = normalizaFoto(fA, im0, D0.w, D0.h), g = geoPinca();
      drag = { tipo: "pinca", d0: g.d, a0: g.ang, mx0: g.mx, my0: g.my, z0: G0.z, r0: fA.rot || 0, fx0: G0.fx, fy0: G0.fy };
      try { tela.setPointerCapture(e.pointerId); } catch (er) { /* ignora */ }
      return;
    }
  }
  if (Object.keys(pts).length > 1) return;
  var c = coordsTela(e), R = rectSel();
  function perto(h, r) { return h && Math.hypot(c.x - h.x, c.y - h.y) < r; }
  if (R && perto(L.hDel, 30 * alcaF())) { excluiTexto(S.sel); return; }
  if (R && ehRot(S.sel) && dentro(R, c)) { drag = null; return; }
  if (R && perto(L.handle, 34 * alcaF())) {
    congela(s); R = rectSel(); var hd = holder(s, S.sel);
    drag = { tipo: "resize", x0: R.x, w0: R.w, k0: hd.o[hd.k] || 1, wi: hd.w ? hd.o[hd.w] : null, hi: hd.h ? hd.o[hd.h] : null };
  } else if (R && perto(L.hLarg, 30 * alcaF())) { congela(s); drag = { tipo: "larg", x0: rectSel().x }; }
  else if (R && perto(L.hAlt, 30 * alcaF())) { congela(s); drag = { tipo: "alt", y0: rectSel().y }; }
  else if (dentro(R, c)) { drag = { tipo: "mover", moveu: false, x0: c.x, y0: c.y }; }
  else {
    var hit = null;
    ["copia4", "copia3", "copia2", "copia1", "assinatura", "nota", "extra", "fecho", "subtitulo", "titulo", "rel"].forEach(function (id) { var r = rectAlvo(L, id); if (!hit && r && dentro(r, c)) hit = id; });
    if (!hit && L.logo && dentro(L.logo, c)) hit = "logo";
    if (!hit && L.rots) ["1", "2", "3"].forEach(function (n) { var r = L.rots[n]; if (!hit && r && dentro(r, c)) hit = "rot" + n; });
    if (!hit && L.tem && dentro(rectAlvo(L, "bloco"), c)) hit = "bloco";
    if (hit) { S.sel = hit; drag = ehRot(hit) ? null : { tipo: "mover", moveu: false, x0: c.x, y0: c.y }; atualizaPainel(); pedeRedesenho(); }
    else if (temFotoAlvo(s, p)) { var fX = fotoDe(s, p), imx = pegaImg(urlFoto(fX)), Dx = dimFoto(p, s); var Gx = imx ? normalizaFoto(fX, imx, Dx.w, Dx.h) : { fx: 0.5, fy: 0.5 }; drag = { tipo: "foto", x0: c.x, y0: c.y, fx: Gx.fx, fy: Gx.fy }; }
    else drag = null;
  }
  if (drag) { try { tela.setPointerCapture(e.pointerId); } catch (er) { /* ignora */ } pedeRedesenho(); }
}
function moveDrag(e) {
  var s = lamina(), p = atual(); if (!s) return;
  if (pts[e.pointerId]) pts[e.pointerId] = { x: e.clientX, y: e.clientY };
  if (drag && drag.tipo === "pinca") {
    var fP = fotoDe(s, p);
    if (Object.keys(pts).length < 2 || !fP) return;
    var imp = pegaImg(urlFoto(fP)); if (!imp) return;
    var Dp = dimFoto(p, s), g = geoPinca(), f = fP;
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
    tela.style.cursor = perto(L.hDel, 30 * alcaF()) ? "pointer" : perto(L.handle, 34 * alcaF()) ? "nwse-resize" : perto(L.hLarg, 30 * alcaF()) ? "ew-resize" : perto(L.hAlt, 30 * alcaF()) ? "ns-resize" : hit ? "move" : (s.fundo === "foto" ? "grab" : "default");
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
    var fM = fotoDe(s, atual()), im = pegaImg(urlFoto(fM)); if (!im) return;
    var Dm = dimFoto(atual(), s), f = fM, G = fotoGeom(im.naturalWidth || im.width, im.naturalHeight || im.height, f, Dm.w, Dm.h);
    var cs = Math.cos(G.rot), sn = Math.sin(G.rot), dx = c.x - drag.x0, dy = c.y - drag.y0;
    f.x = drag.fx - (dx * cs + dy * sn) / G.dw; f.y = drag.fy - (-dx * sn + dy * cs) / G.dh;
    normalizaFoto(f, im, Dm.w, Dm.h); pedeRedesenho();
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
var CAMPO_TXT = { titulo: "titulo", subtitulo: "subtitulo", rel: "rel", nota: "nota", extra: "extra", fecho: "fecho" };
function excluiTexto(id) {
  var s = lamina(); if (!s || !id) return;
  if (ehCopia(id) && s.cp && s.cp[id]) {
    var ac = JSON.parse(JSON.stringify({ cp: s.cp[id], el: s.el && s.el[id] || null, tp: s.tp && s.tp[id] || null, cor: s.cor && s.cor[id] || null })), sidc = s.id;
    delete s.cp[id]; if (s.el) delete s.el[id]; S.sel = "titulo"; atualizaPainel(); pedeRedesenho(); toqueProjeto();
    toastAcao("Texto excluído.", "Desfazer", function () {
      var p = atual(), l = p && p.slides.find(function (x) { return x.id === sidc; }); if (!l) return;
      l.cp = l.cp || {}; l.cp[id] = ac.cp; l.el = l.el || {}; if (ac.el) l.el[id] = ac.el; if (ac.tp) { l.tp = l.tp || {}; l.tp[id] = ac.tp; } if (ac.cor) { l.cor = l.cor || {}; l.cor[id] = ac.cor; }
      S.sel = id; atualizaPainel(); pedeRedesenho(); toqueProjeto();
    }); return;
  }
  if (ehRot(id)) {
    var antR = s[id], sidr = s.id; s[id] = ""; S.sel = "titulo"; atualizaPainel(); pedeRedesenho(); toqueProjeto();
    toastAcao("Rótulo excluído.", "Desfazer", function () {
      var p = atual(), l = p && p.slides.find(function (x) { return x.id === sidr; }); if (!l) return;
      if (antR === undefined) delete l[id]; else l[id] = antR; S.sel = id; atualizaPainel(); pedeRedesenho(); toqueProjeto();
    }); return;
  }
  var antes = { campo: null, valor: null, el: s.el && s.el[id] ? JSON.parse(JSON.stringify(s.el[id])) : null, id: id, sid: s.id };
  if (CAMPO_TXT[id]) { antes.campo = CAMPO_TXT[id]; antes.valor = s[antes.campo]; s[antes.campo] = ""; }
  else if (id === "assinatura") { antes.campo = "assinatura"; antes.valor = s.assinatura; s.assinatura = false; }
  else if (id === "logo") { antes.campo = "logo"; antes.valor = s.logo; s.logo = false; }
  else return;
  S.sel = "titulo"; atualizaPainel(); pedeRedesenho(); toqueProjeto();
  toastAcao((NOMES_ALVO[id] || "Texto") + " excluído.", "Desfazer", function () {
    var p = atual(), l = p && p.slides.find(function (x) { return x.id === antes.sid; }); if (!l) return;
    l[antes.campo] = antes.valor; if (antes.el) { l.el = l.el || {}; l.el[id] = antes.el; }
    S.sel = id; atualizaPainel(); pedeRedesenho(); toqueProjeto();
  });
}
function teclado(e) {
  var s = lamina(); if (!s || !ultimoL || S.sel === "foto") return;
  var passo = e.shiftKey ? 40 : 8, dx = 0, dy = 0;
  if (e.key === "ArrowLeft") dx = -passo; else if (e.key === "ArrowRight") dx = passo; else if (e.key === "ArrowUp") dy = -passo; else if (e.key === "ArrowDown") dy = passo;
  else if (e.key === "+" || e.key === "=") { escalaSel(1.08); e.preventDefault(); return; }
  else if (e.key === "-") { escalaSel(1 / 1.08); e.preventDefault(); return; }
  else if ((e.key === "Delete" || e.key === "Backspace") && S.sel !== "bloco") { e.preventDefault(); excluiTexto(S.sel); return; }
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
  if (s && temFotoAlvo(s, atual())) {
    var f = fotoDe(s, atual()), im = pegaImg(urlFoto(f)); if (!im) return;
    e.preventDefault();
    var D = dimFoto(atual(), s), dy = e.deltaY || e.deltaX;
    if (e.shiftKey || e.altKey) { f.rot = (f.rot || 0) - dy * 0.12; }
    else f.zoom = (f.zoom || 100) * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.002));
    normalizaFoto(f, im, D.w, D.h); sincFotoUI(s); pedeRedesenho(); toqueProjeto();
  }
}
// espelha zoom, giro e bordas nos controles
function sincFotoUI(s) {
  var f = s && fotoDe(s, atual()); if (!f) return;
  var z = f.zoom || 100; ["q-zoom", "f-zoom"].forEach(function (id) { if (document.activeElement !== $(id)) $(id).value = z; });
  if (document.activeElement !== $("q-rot")) $("q-rot").value = Math.round(f.rot || 0);
  $("q-rot-val").textContent = Math.round(f.rot || 0) + "°";
  $("q-livre").setAttribute("aria-pressed", f.livre ? "true" : "false");
  $("seg-fill").style.display = f.livre ? "" : "none";
  $("seg-fill").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", (f.fill || "desfoque") === b.dataset.fill ? "true" : "false"); });
}
function mudaFoto(fn) {
  var s = lamina(), fT = s && fotoDe(s, atual()); if (!s || !fT) return;
  fn(fT); var im = pegaImg(urlFoto(fT)), D = dimFoto(atual(), s);
  if (im) normalizaFoto(fT, im, D.w, D.h);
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
    var w = document.createElement("div"); w.className = "mini-wrap"; w.appendChild(b);
    var dp = document.createElement("button"); dp.type = "button"; dp.className = "aba-dup"; dp.title = "Duplicar esta lâmina"; dp.setAttribute("aria-label", "Duplicar a lâmina " + (i + 1));
    dp.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="1.5"/><path d="M15.5 8.5V5.5a1.5 1.5 0 0 0-1.5-1.5H5.5A1.5 1.5 0 0 0 4 5.5V14a1.5 1.5 0 0 0 1.5 1.5h3"/></svg>';
    dp.addEventListener("click", function (ev) { ev.stopPropagation(); duplicaLamina(i); });
    w.appendChild(dp); tira.appendChild(w);
  });
  var mais = document.createElement("button"); mais.className = "mais"; mais.type = "button"; mais.textContent = "+ lâmina";
  mais.addEventListener("click", function () { adicionaLamina(); });
  tira.appendChild(mais);
}
// ---------- editar direto no card e duplicar texto ----------
var edicao = { ta: null };
function textoDe(s, id) { return ehCopia(id) ? (s.cp && s.cp[id] && s.cp[id].txt) || "" : s[CAMPO_TXT[id]] || ""; }
function duplicaTexto() {
  var s = lamina(), L = ultimoL, sel = S.sel; if (!s || !L || !itemDe(L, sel) || sel === "assinatura") return;
  var livre = COPIAS.filter(function (id) { return !(s.cp && s.cp[id]); })[0];
  if (!livre) { toast("Cada lâmina aceita até 4 textos copiados."); return; }
  var it = itemDe(L, sel), de = ehCopia(sel) ? s.cp[sel].de : sel, tipo = de === "titulo" || de === "rel" ? de : "subtitulo", D = DIM[atual().formato];
  var h = it.rect.h, y = it.rect.y + it.rect.h + 36; if (y + h > D.h - 40) y = Math.max(40, it.rect.y - h - 36);
  s.cp = s.cp || {}; s.cp[livre] = { txt: textoDe(s, sel), de: tipo };
  s.el = s.el || {}; s.el[livre] = { x: Math.min(it.rect.x + 36, Math.max(20, D.w - it.rect.w - 20)), y: y, k: it.k, w: it.boxW * it.k, h: null, va: "topo", al: it.alinha };
  s.tp = s.tp || {}; s.tp[livre] = tpDe(s, ehCopia(sel) ? sel : de);
  if (s.cor && s.cor[sel]) { s.cor[livre] = s.cor[sel]; }
  S.sel = livre; atualizaPainel(); pedeRedesenho(); toqueProjeto(); toast("Texto duplicado. Arraste para onde quiser.");
}
function podeEditarNoCard(id) { return !!id && (ehCopia(id) || !!CAMPO_TXT[id]); }
function fechaEdicao() { if (edicao.ta) { var t = edicao.ta; edicao.ta = null; t.remove(); } posAbasTexto(); }
function editaNoCard(id) {
  var s = lamina(), L = ultimoL; if (!s || !L) return;
  if (id === "bloco") id = "titulo";
  if (!podeEditarNoCard(id)) return;
  var it = itemDe(L, id); if (!it) return;
  fechaEdicao(); S.sel = id;
  var sc = escalaTela(), R = it.rect, ta = document.createElement("textarea"); ta.className = "edita-card"; ta.value = textoDe(s, id); ta.setAttribute("aria-label", "Editar texto no card");
  var fs = Math.max(13, it.m.size * it.k * sc);
  ta.style.left = Math.max(0, R.x * sc - 8) + "px"; ta.style.top = Math.max(0, R.y * sc - 6) + "px"; ta.style.width = Math.max(150, R.w * sc + 16) + "px";
  ta.style.fontSize = fs + "px"; ta.style.lineHeight = ((it.m.lh || it.m.size * 1.1) * it.k * sc) + "px";
  ta.style.minHeight = Math.max(44, R.h * sc + 12) + "px";
  function aplica() {
    var v = ta.value;
    if (ehCopia(id)) { s.cp[id].txt = v; pedeRedesenho(); toqueProjeto(); }
    else { var f = $(CAMPO_DE[id]); if (f) { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); } else { s[CAMPO_TXT[id]] = v; pedeRedesenho(); toqueProjeto(); } }
    ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px";
  }
  ta.addEventListener("input", aplica);
  ta.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") { fechaEdicao(); tela.focus(); } });
  ta.addEventListener("blur", function () { setTimeout(fechaEdicao, 120); });
  $("moldura").appendChild(ta); edicao.ta = ta; ta.style.height = "auto"; ta.style.height = Math.max(ta.scrollHeight, 44) + "px";
  ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) { /* ignora */ }
  posAbasTexto();
}
function posAbasTexto() {
  var d = $("abas-texto"); if (!d || !tela) return;
  var sel = S.sel, R = ultimoL && secaoEditavel() ? rectAlvo(ultimoL, sel) : null;
  if (!R || edicao.ta || !(podeEditarNoCard(sel) || (ALVOS_TEXTO.indexOf(sel) >= 0 && sel !== "assinatura")) || !itemDe(ultimoL, sel)) { d.hidden = true; return; }
  var sc = escalaTela(), cw = tela.clientWidth, esq = (R.x - 17) * sc, topo = (R.y - 17) * sc;
  d.hidden = false; $("at-dup").hidden = sel === "assinatura"; $("at-editar").hidden = !podeEditarNoCard(sel);
  var horiz = esq < 40; d.classList.toggle("horiz", horiz);
  if (horiz) { d.style.left = Math.min(Math.max(2, esq + 2), Math.max(2, cw - 80)) + "px"; d.style.top = Math.max(2, topo - 36) + "px"; }
  else { d.style.left = Math.max(2, esq - 34) + "px"; d.style.top = Math.max(2, topo) + "px"; }
}
function duplicaLamina(i) {
  var p = atual(); if (!p || !p.slides[i]) return;
  var c = JSON.parse(JSON.stringify(p.slides[i])); c.id = uid("l");
  p.slides.splice(i + 1, 0, c); S.idx = i + 1;
  montaTira(); atualizaPainel(); pedeRedesenho(); toqueProjeto(); toast("Lâmina duplicada.");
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
function alvosCor() { return S.sel === "bloco" ? ["rel", "titulo", "subtitulo", "nota", "extra", "fecho", "assinatura"] : ALVOS_TEXTO.indexOf(S.sel) >= 0 ? [S.sel] : []; }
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
function alvosTexto() { return S.sel === "titulo" ? ["titulo"] : S.sel === "subtitulo" ? ["subtitulo"] : S.sel === "nota" ? ["nota"] : S.sel === "extra" ? ["extra"] : S.sel === "fecho" ? ["fecho"] : S.sel === "bloco" ? ["titulo", "subtitulo"] : ehCopia(S.sel) ? [S.sel] : []; }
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
  var s = lamina(), p = atual(); if (!s || !p) return; garanteAD(p, s);
  function set(id, v) { var el = $(id); if (document.activeElement !== el) el.value = v; }
  set("f-tipo", s.tipo); set("f-fundo", s.fundo); set("f-titulo", s.titulo); set("f-sub", s.subtitulo); set("f-rel", s.rel);
  set("f-esf-modo", s.esfModo); set("f-esf", Math.round(s.esf * 100)); if ($("o-esf")) $("o-esf").textContent = Math.round(s.esf * 100) + "%";
  $("f-ass").checked = !!s.assinatura; $("f-logo").checked = !!s.logo;
  $("g-foto").style.display = s.fundo === "foto" ? "" : "none";
  var fz = fotoDe(s, p); $("f-zoom").value = fz && fz.zoom ? fz.zoom : 100;
  pintaEsf(s);
  set("f-align", s.align || "esq"); set("f-valign", s.valign || "topo");
  if (ultimoL && document.activeElement !== $("f-bw")) $("f-bw").value = Math.round(ultimoL.w / DIM[p.formato].w * 100);
  if (ultimoL && document.activeElement !== $("f-bh")) $("f-bh").value = Math.round(ultimoL.h / DIM[p.formato].h * 100);
  if (document.activeElement !== $("f-tam")) $("f-tam").value = Math.round((s.bscale || 1) * 100);
  if (document.activeElement !== $("f-ltam")) $("f-ltam").value = Math.round((s.lscale || 1) * 100);
  $("grade-pos").querySelectorAll("button").forEach(function (b) {
    b.setAttribute("aria-pressed", b.dataset.pos === s.pos && b.dataset.lado === s.lado ? "true" : "false");
  });
  $("sel-estilo").value = p.estilo;
  pintaModelo(p, s); pintaSimples(p);
  var st = ehComp(p);
  $("g-story").style.display = st ? "" : "none";
  document.querySelector('.seg[data-for="f-fundo"]').style.display = st ? "none" : "";
  if (st) {
    var sc = $("f-comp"), lst = compsDe(p);
    if (sc.dataset.modelo !== modeloDe(p)) { sc.textContent = ""; lst.forEach(function (c2) { var o = document.createElement("option"); o.value = c2[0]; o.textContent = c2[1]; sc.appendChild(o); }); sc.dataset.modelo = modeloDe(p); }
    set("f-comp", compDe(s)); set("f-nota", s.nota || ""); set("f-extra", s.extra || ""); set("f-rodape", s.rodape || ""); set("f-fecho", s.fecho || "");
    set("f-passos", s.passos || 4); var dg = s.diag || {}; set("f-diag-tipo", dg.tipo || "fluxo"); set("f-diag-itens", dg.itens || ""); set("f-diag-sub", dg.sub || "");
    $("f-grao").checked = s.grao !== false; $("comp-ajuda").textContent = COMP_AJUDA[compDe(s)] || "";
    var pr = ehProc(p), cpa = compDe(s);
    $("g-st-only").style.display = pr ? "none" : "";
    $("f-grao").parentNode.style.display = ehStory(p) ? "" : "none";
    $("g-pr-passos").style.display = pr && (cpa === "p-capa" || cpa === "p-fechamento") ? "" : "none";
    $("g-pr-diag").style.display = pr && cpa === "p-diagrama" ? "" : "none";
    $("g-pr-fecho").style.display = pr || (s.fecho && s.fecho.trim()) ? "" : "none";
  }
  $("q-rel").setAttribute("aria-pressed", s.rel && s.rel.trim() ? "true" : "false");
  $("q-ass").setAttribute("aria-pressed", s.assinatura ? "true" : "false");
  $("q-logo").setAttribute("aria-pressed", s.logo ? "true" : "false");
  atualizaToolbar();
  $("nome-projeto").value = document.activeElement === $("nome-projeto") ? $("nome-projeto").value : p.nome;
}
function tarjaModo(p, s) { return (s && s.tarja) || (ehRotina(p) ? "sub" : "nenhuma"); }
function pintaSimples(p) {
  var st = !!(p && p.formato === "story");
  document.body.classList.toggle("eh-story", st);
  document.body.classList.toggle("simples", st && !S.storyAvancado);
  ["b-avancado", "b-avancado2"].forEach(function (id) { var b = $(id); if (b) b.textContent = S.storyAvancado ? "Menos opções" : "Mais opções"; });
  var s = lamina(), g = $("g-adesivo"); if (!g) return;
  g.hidden = !(st && s && s.adesivo);
  if (s && s.adesivo) $("adesivo-tx").textContent = "Neste story vai " + (NOME_ADESIVO[s.adesivo.tipo] || s.adesivo.tipo) + ((s.adesivo.opcoes || []).length ? ": " + s.adesivo.opcoes.join(" / ") : "") + ". Coloque no Instagram, na área tracejada.";
}
function pintaModelo(p, s) {
  $("g-modelo").style.display = "";
  var seg = $("seg-modelo"); seg.style.display = ehDerivado(p) ? "none" : "";
  if (!seg.firstChild) {
    MODELOS.forEach(function (m) {
      var b = document.createElement("button"); b.type = "button"; b.dataset.modelo = m[0]; b.textContent = m[1];
      b.addEventListener("click", function () { mudaModelo(m[0]); }); seg.appendChild(b);
    });
  }
  var md = modeloDe(p);
  seg.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.modelo === md ? "true" : "false"); });
  $("modelo-desc").textContent = MODELO_DESC[md];
  $("g-ad").style.display = ehADs(p, s) ? "" : "none";
  if (ehADs(p, s)) pintaAD(p, s);
  if (document.activeElement !== $("f-tarja")) $("f-tarja").value = tarjaModo(p, s);
  if (document.activeElement !== $("f-caixa")) $("f-caixa").value = s.caixa || "";
  if (ehComp(p)) { $("g-rel").style.display = ""; $("q-rel").hidden = false; return; }
  $("g-rel").style.display = ehRotina(p) ? "none" : "";
  $("q-rel").hidden = ehRotina(p);
}
function pintaAD(p, s) {
  var sl = slotsDe(p, s), nm = nomesSlot(p, s), at = slotAtivo(p, s), cp = ehADc(p) ? compDe(s) : "a-lado";
  [1, 2, 3].forEach(function (n) {
    var b = $("b-slot" + n); b.hidden = n > sl.length; b.textContent = nm[n - 1] || "Foto"; b.setAttribute("aria-pressed", n === at ? "true" : "false");
    var ri = $("f-rot" + n), rl = $("l-rot" + n), temR = sl.length > 1 && n <= sl.length && !(cp === "a-prova" && n === 1);
    ri.hidden = rl.hidden = !temR; rl.textContent = "Rótulo: " + (nm[n - 1] || "foto").toLowerCase();
    if (document.activeElement !== ri) ri.value = rotuloTxt(p, s, n);
  });
  $("l-div").style.display = cp === "a-lado" ? "" : "none";
  if (document.activeElement !== $("f-div")) $("f-div").value = divisaoDe(p, s);
  $("f-rot").checked = s.rotulos !== false; $("f-rot").parentNode.style.display = sl.length > 1 ? "" : "none";
  $("g-ad-rot").style.display = sl.length > 1 && s.rotulos !== false ? "" : "none";
}
function mudaModelo(m) {
  var p = atual(); if (!p || modeloDe(p) === m) return;
  var eraComp = ehComp(p);
  p.modelo = m;
  if (m === "storytelling" || m === "processo" || (m === "antes-depois" && p.formato !== "story")) {
    var sq = m === "processo" ? seqProc(p.slides.length) : m === "antes-depois" ? seqAD(p.slides.length) : seqComps(p.slides.length);
    p.slides.forEach(function (x, i) { var keep = { tipo: x.tipo, titulo: x.titulo, subtitulo: x.subtitulo, rel: x.rel, foto: x.foto }; aplicaComp(x, sq[i]); Object.assign(x, keep); x.assinatura = PRESET_COMP[sq[i]].ass; if (m === "processo") { x.rel = ""; x.foto = null; } if (m === "antes-depois" && sq[i] !== "a-autor") x.rel = ""; });
    S.sel = "titulo";
  } else if (eraComp) {
    p.slides.forEach(function (x, i) { x.comp = null; x.el = {}; x.cor = {}; x.tp = {}; x.tarja = null; x.fundo = x.foto && x.foto.url ? "foto" : (i % 2 ? "claro" : "escuro"); x.esfModo = "auto"; });
  }
  if (m === "rotina") p.slides.forEach(function (x) { x.rel = ""; });
  if (m === "antes-depois" && p.formato === "story") { var s = lamina(); if (s && s.fundo !== "foto") s.fundo = "foto"; if (s) s.slot = s.slot || 1; toast("Escolha a foto antes e a foto depois."); }
  montaTira(); atualizaPainel(); dimensionaTela(); pedeRedesenho(); toqueProjeto();
}
function pintaAlertas() {
  var p = atual(); if (!p) return;
  var ul = $("alertas"); ul.textContent = "";
  var av = conferir(p, S.idx);
  if (!av.length) { var li = document.createElement("li"); li.className = "ok"; li.textContent = "Dentro da identidade."; ul.appendChild(li); }
  av.forEach(function (a) { var li = document.createElement("li"); li.textContent = a; ul.appendChild(li); });
}
function ligaCampos() {
  $("b-desfazer").addEventListener("click", function () { aplicaHist(-1); });
  $("b-refazer").addEventListener("click", function () { aplicaHist(1); });
  document.addEventListener("keydown", function (e) {
    if (!(e.ctrlKey || e.metaKey) || !$("v-editor").classList.contains("ativa")) return;
    var tg = e.target && e.target.tagName; if (tg === "INPUT" || tg === "TEXTAREA" || tg === "SELECT") return;
    var k = String(e.key).toLowerCase();
    if (k === "z") { e.preventDefault(); aplicaHist(e.shiftKey ? 1 : -1); } else if (k === "y") { e.preventDefault(); aplicaHist(1); }
  });
  function ao(id, fn, ev) {
    $(id).addEventListener(ev || "input", function () { var s = lamina(); if (!s) return; fn(s, this); pedeRedesenho(); toqueProjeto(); });
  }
  ao("f-tipo", function (s, el) { s.tipo = el.value; if (el.value === "fechamento") { s.assinatura = true; s.logo = true; } atualizaPainel(); }, "change");
  ao("f-fundo", function (s, el) { s.fundo = el.value; atualizaPainel(); }, "change");
  ao("f-titulo", function (s, el) { s.titulo = el.value; });
  ao("f-sub", function (s, el) { s.subtitulo = el.value; });
  ao("f-rel", function (s, el) { s.rel = el.value; });
  ao("f-esf-modo", function (s, el) { s.esfModo = el.value; pintaEsf(s); if (el.value !== "off") mostraGuiaEsf(); }, "change");
  document.querySelectorAll("#seg-esf button").forEach(function (b) { b.addEventListener("click", function () { var el = $("f-esf-modo"); el.value = b.dataset.esf; el.dispatchEvent(new Event("change", { bubbles: true })); }); });
  ao("f-esf", function (s, el) { s.esf = Number(el.value) / 100; if (s.esfModo !== "manual") { s.esfModo = "manual"; $("f-esf-modo").value = "manual"; } $("o-esf").textContent = el.value + "%"; pintaEsf(s); mostraGuiaEsf(); });
  ["esfL", "esfA", "esfS", "esfX", "esfY"].forEach(function (k) { ao("f-" + k, function (s, el) { s[k] = Number(el.value); $("o-" + k).textContent = fmtEsf(k, s[k]); mostraGuiaEsf(); }); });
  $("b-adesivo-tira").addEventListener("click", function () { var s = lamina(); if (!s) return; s.adesivo = null; toqueProjeto(); pintaSimples(atual()); pedeRedesenho(); });
  ["b-avancado", "b-avancado2"].forEach(function (id) { $(id).addEventListener("click", function () { S.storyAvancado = !S.storyAvancado; pintaSimples(atual()); dimensionaTela(); pedeRedesenho(); }); });
  $("b-esf-pad").addEventListener("click", function () { var s = lamina(); if (!s) return; Object.keys(ESF_PAD).forEach(function (k) { delete s[k]; }); pintaEsf(s); mostraGuiaEsf(); pedeRedesenho(); toqueProjeto(); });
  $("q-esf-aj").addEventListener("click", function () { abreLateral("lamina"); var g = $("g-esf"); if (g) setTimeout(function () { g.scrollIntoView({ block: "center", behavior: "smooth" }); }, 60); mostraGuiaEsf(); });
  ao("f-ass", function (s, el) { s.assinatura = el.checked; }, "change");
  ao("f-logo", function (s, el) { s.logo = el.checked; }, "change");
  ao("f-ltam", function (s, el) { s.lscale = Number(el.value) / 100; });
  ao("f-zoom", function (s, el) { var fz = fotoDe(s, atual()); if (fz) { fz.zoom = Number(el.value); var im = pegaImg(urlFoto(fz)), D = dimFoto(atual(), s); if (im) normalizaFoto(fz, im, D.w, D.h); sincFotoUI(s); } });
  $("b-negrito").addEventListener("click", function () {
    var t = $("f-titulo"), a = t.selectionStart, b = t.selectionEnd;
    if (a === b) { toast("Selecione a palavra no título primeiro."); return; }
    t.value = t.value.slice(0, a) + "**" + t.value.slice(a, b) + "**" + t.value.slice(b);
    lamina().titulo = t.value; pedeRedesenho(); toqueProjeto();
  });
  $("b-limpar-neg").addEventListener("click", function () {
    var s = lamina(); s.titulo = s.titulo.replace(/\*\*/g, ""); s.subtitulo = s.subtitulo.replace(/\*\*/g, ""); atualizaPainel(); pedeRedesenho(); toqueProjeto();
  });
  [1, 2, 3].forEach(function (n) {
    $("f-rot" + n).addEventListener("input", function () { var s = lamina(); if (!s) return; s["rot" + n] = this.value; pedeRedesenho(); toqueProjeto(); });
    $("b-slot" + n).addEventListener("click", function () { var s = lamina(); s.slot = n; S.sel = "foto"; atualizaPainel(); pedeRedesenho(); toqueProjeto(); abreSeletorFoto(); });
  });
  $("f-div").addEventListener("change", function () { var s = lamina(); s.divisao = this.value; pedeRedesenho(); toqueProjeto(); });
  (function () {
    var sc = $("f-comp");
    sc.addEventListener("change", function () { var s = lamina(); if (!s) return; var tipo = s.tipo; aplicaComp(s, sc.value); s.tipo = tipo; S.sel = "titulo"; atualizaPainel(); montaTira(); pedeRedesenho(); toqueProjeto(); });
    $("f-comp-repor").addEventListener("click", function () { var s = lamina(); if (!s) return; var tipo = s.tipo, ass = s.assinatura; aplicaComp(s, compDe(s)); s.tipo = tipo; s.assinatura = ass; atualizaPainel(); pedeRedesenho(); toqueProjeto(); toast("Posições e cores da composição restauradas."); });
    $("f-nota").addEventListener("input", function () { var s = lamina(); if (!s) return; s.nota = this.value; pedeRedesenho(); toqueProjeto(); });
    $("f-extra").addEventListener("input", function () { var s = lamina(); if (!s) return; s.extra = this.value; pedeRedesenho(); toqueProjeto(); });
    $("f-rodape").addEventListener("input", function () { var s = lamina(); if (!s) return; s.rodape = this.value; pedeRedesenho(); toqueProjeto(); });
    function campoS(id, fn) { $(id).addEventListener("input", function () { var s = lamina(); if (!s) return; fn(s, this.value); pedeRedesenho(); toqueProjeto(); }); }
    campoS("f-fecho", function (s, v) { s.fecho = v; });
    campoS("f-passos", function (s, v) { s.passos = Math.min(8, Math.max(2, Number(v) || 4)); });
    campoS("f-diag-itens", function (s, v) { s.diag = s.diag || {}; s.diag.itens = v; });
    campoS("f-diag-sub", function (s, v) { s.diag = s.diag || {}; s.diag.sub = v; });
    $("f-diag-tipo").addEventListener("change", function () { var s = lamina(); if (!s) return; s.diag = s.diag || {}; s.diag.tipo = this.value; pedeRedesenho(); toqueProjeto(); });
    $("f-grao").addEventListener("change", function () { var s = lamina(); if (!s) return; s.grao = this.checked; pedeRedesenho(); toqueProjeto(); });
  })();
  $("f-caixa").addEventListener("change", function () { var s = lamina(); s.caixa = this.value || null; if (s.caixa) { s.cor = s.cor || {}; s.cor.titulo = /^#(EDF0F0|C7CDD3)$/i.test(s.caixa) ? "#1F2228" : "#EDF0F0"; } pedeRedesenho(); toqueProjeto(); });
  $("f-caixa-todas").addEventListener("click", function () { var p = atual(), v = $("f-caixa").value; p.slides.forEach(function (x) { x.caixa = v || null; if (v) { x.cor = x.cor || {}; x.cor.titulo = /^#(EDF0F0|C7CDD3)$/i.test(v) ? "#1F2228" : "#EDF0F0"; } }); pedeRedesenho(); toqueProjeto(); toast("Caixa aplicada em todas as lâminas."); });
  $("f-tarja").addEventListener("change", function () { var s = lamina(); s.tarja = this.value; pedeRedesenho(); toqueProjeto(); });
  $("f-tarja-todas").addEventListener("click", function () { var p = atual(), v = $("f-tarja").value; p.slides.forEach(function (x) { x.tarja = v; }); pedeRedesenho(); toqueProjeto(); toast("Tarja aplicada em todas as lâminas."); });
  $("f-rot").addEventListener("change", function () { var s = lamina(); s.rotulos = this.checked; atualizaPainel(); pedeRedesenho(); toqueProjeto(); });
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
function projetosDaSecao() { return S.projetos.filter(function (p) { return secaoDe(p) === S.secao; }); }
function selecionaProjeto(id) {
  S.atual = id; S.idx = 0;
  var p = atual(); if (!p) return;
  S.secao = secaoDe(p);
  mostraSecao(S.secao, true);
}
function preencheSelectProjeto() {
  var sel = $("sel-projeto"); sel.textContent = "";
  projetosDaSecao().forEach(function (p) { var o = document.createElement("option"); o.value = p.id; o.textContent = p.nome; sel.appendChild(o); });
  if (atual()) sel.value = S.atual;
}
function sementeModelo(modelo, formato) {
  if (modelo === "storytelling") return seqComps(6).map(laminaStory);
  if (modelo === "processo") return seqProc(4).map(laminaStory);
  if (modelo === "rotina") return [
    novaLamina({ tipo: "capa", fundo: "escuro", titulo: "o que eu **faço**", subtitulo: "quando **não** estou\natendendo", assinatura: true, pos: "baixo", lado: "esq" }),
    novaLamina({ fundo: "claro", titulo: "estudando", subtitulo: "quanto mais eu estudo,\nmais percebo que\npreciso **estudar mais.**", pos: "baixo", lado: "esq" }),
    novaLamina({ fundo: "escuro", titulo: "treinando", subtitulo: "nem só de atendimento\nvivemos por aqui.", pos: "topo", lado: "esq" }),
    novaLamina({ tipo: "fechamento", fundo: "escuro", titulo: "tempo de **qualidade**\ncom os meus", subtitulo: "e você, o que faz\nfora do consultório?", assinatura: true, pos: "baixo", lado: "esq" })
  ];
  if (modelo === "antes-depois" && formato !== "story") return seqAD(8).map(laminaStory);
  if (modelo === "antes-depois") return [
    novaLamina({ tipo: "capa", fundo: "foto", titulo: "a **diferença**", subtitulo: "em 8 semanas.", assinatura: true, pos: "baixo", lado: "esq", slot: 1 }),
    novaLamina({ fundo: "foto", titulo: "natural,\nsem **exagero**", pos: "baixo", lado: "dir", slot: 1 }),
    novaLamina({ tipo: "fechamento", fundo: "escuro", titulo: "quer saber o que\nfaria no seu **caso**?", subtitulo: "me chama no direct, sem pressa.", assinatura: true, pos: "centro", lado: "esq" })
  ];
  return null;
}
function criaProjeto(formato, modelo) {
  modelo = modelo || "padrao";
  var nomeM = modelo === "rotina" ? "Rotina" : modelo === "antes-depois" ? "Antes e depois" : modelo === "storytelling" ? "Storytelling" : modelo === "processo" ? "Processo" : "";
  var p = novoProjeto(formato, nomeM ? "Novo: " + nomeM.toLowerCase() : (formato === "story" ? "Novo story" : "Novo carrossel"), sementeModelo(modelo, formato));
  p.modelo = modelo;
  S.projetos.unshift(p); S.atual = p.id; S.idx = 0;
  agendaSalvar("projeto", p); mostraSecao(secaoDe(p), true);
  return p;
}

// ---------- derivados do carrossel: sequência de stories, roteiro e capa do reels ----------
// Cada carrossel gera (e mantém atualizados) uma sequência de stories resumida e, na aba Reels, um roteiro e uma capa.
// O que for editado à mão nos derivados é preservado: só campos ainda iguais ao último valor automático são atualizados.
function ehCapaReels(p) { return !!p && p.peca === "capa-reels"; }
function ehDerivado(p) { return !!p && !!p.origem && (p.peca === "stories" || p.peca === "capa-reels"); }
function origemDe(p) { return p && p.origem ? S.projetos.find(function (x) { return x.id === p.origem; }) || null : null; }
function txtPlano(t) { return String(t || "").replace(/\*\*/g, "").replace(/\s*\n\s*/g, " ").replace(/\s+/g, " ").replace(/\s*›\s*$/, "").trim(); }
function cortaEm(t, max) { t = String(t || "").trim(); if (t.length <= max) return t; var c = t.slice(0, max); var i = c.lastIndexOf(" "); if (i > max * 0.5) c = c.slice(0, i); return c.replace(/[,;:\s]+$/, "") + "…"; }
function primeiraFrase(t, max) { var s = txtPlano(t); if (!s) return ""; var m = s.match(/^.*?[.!?…](\s|$)/); var f = m && m[0].trim().length >= 24 ? m[0].trim() : s; return cortaEm(f, max); }
function conteudoLamina(s) {
  var tit = s.titulo || "", sub = s.subtitulo || "";
  if (compDe(s) === "a-autor") tit = [s.titulo, s.rel, s.extra].filter(function (x) { return txtPlano(x); }).join(" ");
  else if (!txtPlano(tit) && s.extra) tit = s.extra;
  if (!txtPlano(sub) && s.nota) sub = s.nota;
  if (!txtPlano(sub) && s.fecho) sub = s.fecho;
  if (!txtPlano(sub) && s.extra && compDe(s) !== "a-autor" && tit !== s.extra) sub = s.extra;
  return { titulo: String(tit || "").trim(), sub: String(sub || "").trim() };
}
function fotoCopia(f) { return f && f.url ? { id: f.id, url: f.url, zoom: 100, x: f.x != null ? f.x : 0.5, y: f.y != null ? f.y : 0.5 } : null; }
function ehLaminaAD(s) { return !!(s.foto && s.foto2) && /^(a-lado|a-comparacao|a-detalhe)$/.test(compDe(s) || "") || (!s.comp && !!(s.foto && s.foto2)); }
function escolheMeio(c) {
  var sl = c.slides, n = sl.length; if (n < 3) return [];
  var meio = sl.slice(1, n - 1).filter(function (s) { var k = conteudoLamina(s); return txtPlano(k.titulo) || txtPlano(k.sub); });
  if (meio.length <= 4) return meio;
  if (ehAD(c)) { var pr = ["a-lado", "a-fala", "a-resultado", "a-prova", "a-comparacao", "a-detalhe"], es = [];
    pr.forEach(function (cp) { if (es.length < 4) meio.forEach(function (s) { if (es.length < 4 && compDe(s) === cp && es.indexOf(s) < 0) es.push(s); }); });
    meio.forEach(function (s) { if (es.length < 4 && es.indexOf(s) < 0) es.push(s); });
    return meio.filter(function (s) { return es.indexOf(s) >= 0; }); }
  var fixo = meio.filter(function (s) { return compDe(s) === "a-lado"; }).slice(0, 1), resto = meio.filter(function (s) { return fixo.indexOf(s) < 0; }), alvo = 4 - fixo.length, esc = [];
  for (var i = 0; i < alvo; i++) esc.push(resto[Math.round(i * (resto.length - 1) / Math.max(1, alvo - 1))]);
  esc = esc.concat(fixo).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
  return meio.filter(function (s) { return esc.indexOf(s) >= 0; });
}
function fundoStory(s) { return s.foto && s.foto.url ? "foto" : (s.fundo === "claro" ? "claro" : "escuro"); }
function derivaStories(c) {
  var sl = c.slides, out = []; if (!sl.length) return out;
  var cap = sl[0], kc = conteudoLamina(cap), ad = ehAD(c);
  var subCapa = primeiraFrase(kc.sub || cap.extra, 70);
  out.push({ tipo: "capa", titulo: kc.titulo || "titulo da **capa**", subtitulo: subCapa, foto: fotoCopia(cap.foto), foto2: null, duasFotos: false, fundo: fundoStory(cap), assinatura: true, pos: "baixo", bw: 900, tarja: cap.tarja === "sub" && subCapa ? "sub" : "nenhuma" });
  escolheMeio(c).forEach(function (s) {
    var k = conteudoLamina(s), dois = ehLaminaAD(s);
    var sb = primeiraFrase(k.sub, dois ? 70 : 110), emCaixa = !!(s.nota && txtPlano(s.nota)) || s.tarja === "sub";
    out.push({ tipo: "conteudo", titulo: k.titulo, subtitulo: sb, foto: fotoCopia(s.foto), foto2: dois ? fotoCopia(s.foto2) : null, duasFotos: dois, fundo: dois ? "foto" : fundoStory(s), assinatura: false, pos: "baixo", bw: 900, tarja: emCaixa && sb ? "sub" : "nenhuma" });
  });
  if (sl.length > 1) {
    var fim = sl[sl.length - 1], kf = conteudoLamina(fim);
    out.push({ tipo: "fechamento", titulo: kf.titulo || (ad ? "Quer ver o caso **completo?**" : "quer ver com **calma?**"), subtitulo: ad ? "O caso completo está no meu perfil." : "o carrossel completo está no meu perfil.", foto: fotoCopia(fim.foto), foto2: null, duasFotos: false, fundo: fundoStory(fim), assinatura: true, pos: "baixo", bw: 900, tarja: "sub" });
  }
  return out;
}
var CAMPOS_AUTO = ["tipo", "titulo", "subtitulo", "foto", "foto2", "duasFotos", "fundo", "assinatura", "pos", "align", "bw", "tarja", "bscale"];
function valAuto(k, v) { if (v == null) return null; if (k === "foto" || k === "foto2") return v.id || null; return v; }
function aplicaAuto(s, novo, forcar) {
  var A = s.auto || (s.auto = {}), mudou = false;
  CAMPOS_AUTO.forEach(function (k) {
    if (!(k in novo)) return;
    var nv = novo[k] == null ? null : novo[k];
    var livre = forcar || !(k in A) || JSON.stringify(valAuto(k, s[k])) === JSON.stringify(A[k]);
    if (livre && JSON.stringify(valAuto(k, s[k])) !== JSON.stringify(valAuto(k, nv))) { s[k] = nv && typeof nv === "object" ? JSON.parse(JSON.stringify(nv)) : nv; mudou = true; }
    else if (livre && forcar && JSON.stringify(s[k]) !== JSON.stringify(nv)) { s[k] = nv && typeof nv === "object" ? JSON.parse(JSON.stringify(nv)) : nv; mudou = true; }
    A[k] = valAuto(k, nv);
  });
  return mudou;
}
function intocada(s) { var A = s.auto; if (!A) return false; return CAMPOS_AUTO.every(function (k) { return !(k in A) || JSON.stringify(valAuto(k, s[k])) === JSON.stringify(A[k]); }); }
function derivadoDe(c, peca) { return S.projetos.find(function (p) { return p.origem === c.id && p.peca === peca; }) || null; }
function sincronizaStories(c, forcar) {
  if (!c || c.formato !== "feed" || c.peca) return null;
  var st = derivadoDe(c, "stories");
  if (!st) { if (c.semStories && !forcar) return null; st = novoProjeto("story", "Stories: " + c.nome, []); st.origem = c.id; st.peca = "stories"; st.sync = true; st.nomeAuto = st.nome; S.projetos.push(st); c.semStories = false; }
  if (st.sync === false && !forcar) return st;
  if (forcar) st.sync = true;
  var specs = derivaStories(c), mudou = false;
  specs.forEach(function (sp, i) {
    var s = st.slides[i];
    if (!s) { s = novaLamina({}); st.slides.push(s); mudou = true; }
    if (aplicaAuto(s, sp, forcar)) mudou = true;
  });
  for (var j = st.slides.length - 1; j >= specs.length; j--) { if (forcar || intocada(st.slides[j])) { st.slides.splice(j, 1); mudou = true; } }
  var nm = "Stories: " + c.nome; if (st.nome === st.nomeAuto && st.nome !== nm) { st.nome = nm; mudou = true; } st.nomeAuto = nm;
  if (mudou) { st.atualizado = Date.now(); agendaSalvar("projeto", st); }
  return st;
}
function segundos(t) { var w = txtPlano(t).split(" ").filter(Boolean).length; return Math.max(3, Math.min(9, Math.round(w / 2.6))); }
function frase(t) { var s = txtPlano(t); if (!s) return ""; return /[.!?…:]$/.test(s) ? s : s + "."; }
function maiusculas(t) { return String(t).replace(/(^|[.!?…:]\s+)([a-zà-ú])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
function derivaRoteiro(c) {
  var sl = c.slides; if (!sl.length) return "";
  var ad = ehAD(c), cap = sl[0], kc = conteudoLamina(cap), t0 = 0, linhas = [], n = 1;
  function cena(rotulo, fala, tela, imagem) {
    var d = n === 1 ? 3 : segundos(fala);
    if (ad) fala = maiusculas(fala);
    linhas.push("cena " + n + (rotulo ? " · " + rotulo : "") + " · " + t0 + " a " + (t0 + d) + " s\nfala: " + fala + "\nna tela: " + cortaEm(tela, 48) + "\nimagem: " + imagem);
    t0 += d; n++;
  }
  var gancho = frase([kc.titulo, cap.extra && compDe(cap) === "a-capa" ? cap.extra : ""].filter(Boolean).join(" "));
  cena("gancho", gancho + (txtPlano(kc.sub) ? " " + frase(kc.sub) : ""), txtPlano(kc.titulo), "você perto da câmera, rosto bem iluminado, começando já na frase.");
  sl.slice(1, Math.max(1, sl.length - 1)).forEach(function (s, i) {
    var k = conteudoLamina(s); if (!txtPlano(k.titulo) && !txtPlano(k.sub)) return;
    var img = ehLaminaAD(s) ? (compDe(s) === "a-lado" ? "antes e depois na tela dividida, parado por 3 s." : "foto antes e foto depois em sequência, 2 s em cada.") : (s.foto && s.foto.url ? "corte para a foto da lâmina " + (i + 2) + ", com leve aproximação." : "você falando, plano médio, fundo neutro.");
    cena("", frase(k.titulo) + (txtPlano(k.sub) ? " " + frase(primeiraFrase(k.sub, 160)) : ""), txtPlano(k.titulo), img);
  });
  if (sl.length > 1) {
    var kf = conteudoLamina(sl[sl.length - 1]);
    cena("convite", (txtPlano(kf.titulo) ? frase(kf.titulo) + " " : "") + (ad ? "Se fez sentido para você, salva e me conta nos comentários." : "se fez sentido para você, salva e me conta nos comentários."), "salva para ver depois", "você sorrindo para a câmera, plano médio.");
  }
  return "reels de " + Math.max(15, t0) + " segundos, falado para a câmera. base: " + c.nome + ".\n\n" + linhas.join("\n\n") +
    "\n\ncapa: " + txtPlano(kc.titulo) + " (edite logo acima, em Capa sugerida).";
}
function derivaCapaReels(c) {
  var cap = c.slides[0] || {}, kc = conteudoLamina(cap);
  return { tipo: "capa", titulo: kc.titulo || "titulo do **reels**", subtitulo: "", foto: fotoCopia(cap.foto), foto2: null, duasFotos: false, fundo: fundoStory(cap), assinatura: false, pos: "baixo", align: "centro", bw: 940, bscale: 1.3 };
}
function sincronizaReels(c, forcar) {
  if (!c || c.formato !== "feed" || c.peca) return;
  if (c.semReels && !forcar) return;
  c.semReels = false;
  var tx = derivaRoteiro(c), t = S.textos.find(function (x) { return x.tipo === "roteiro" && x.projeto === c.id && x.auto != null; });
  if (!t) { t = { id: uid("t"), tipo: "roteiro", titulo: "Reels: " + c.nome, conteudo: tx, projeto: c.id, auto: tx, tituloAuto: "Reels: " + c.nome, criado: Date.now() }; S.textos.push(t); agendaSalvar("texto", t); }
  else {
    var mud = false;
    if ((forcar || t.conteudo === t.auto) && t.conteudo !== tx) { t.conteudo = tx; mud = true; }
    if (t.auto !== tx) { t.auto = tx; mud = true; }
    var nt = "Reels: " + c.nome; if (t.titulo === t.tituloAuto && t.titulo !== nt) { t.titulo = nt; mud = true; } t.tituloAuto = nt;
    if (mud) agendaSalvar("texto", t);
  }
  var cp = derivadoDe(c, "capa-reels");
  if (!cp) { cp = novoProjeto("story", "Capa do reels: " + c.nome, [novaLamina({})]); cp.origem = c.id; cp.peca = "capa-reels"; cp.sync = true; cp.nomeAuto = cp.nome; S.projetos.push(cp); }
  if (cp.sync === false && !forcar) return;
  if (forcar) cp.sync = true;
  var m2 = aplicaAuto(cp.slides[0] || (cp.slides[0] = novaLamina({})), derivaCapaReels(c), forcar);
  var nm = "Capa do reels: " + c.nome; if (cp.nome === cp.nomeAuto && cp.nome !== nm) { cp.nome = nm; m2 = true; } cp.nomeAuto = nm;
  if (m2) { cp.atualizado = Date.now(); agendaSalvar("projeto", cp); }
}
function carrosseisBase() { return S.projetos.filter(function (p) { return p.formato === "feed" && !p.peca; }); }
function garanteDerivados(tipo) {
  carrosseisBase().forEach(function (c) { if (tipo !== "reels") sincronizaStories(c, false); if (tipo !== "stories") sincronizaReels(c, false); });
}
var DERIV = { timer: null, fila: {} };
function agendaDerivados(c) {
  if (!c || c.formato !== "feed" || c.peca) return;
  DERIV.fila[c.id] = true; clearTimeout(DERIV.timer);
  DERIV.timer = setTimeout(function () {
    var ids = Object.keys(DERIV.fila); DERIV.fila = {};
    ids.forEach(function (id) { var c2 = S.projetos.find(function (x) { return x.id === id; }); if (!c2) return; if (derivadoDe(c2, "stories") || !c2.semStories) sincronizaStories(c2, false); sincronizaReels(c2, false); });
    if (S.secao === "stories" && $("v-projetos").classList.contains("ativa")) pintaProjetos();
    if (S.secao === "reels" && $("v-reels").classList.contains("ativa") && !document.activeElement.closest("#pg-reels")) pintaColecao("reels");
  }, 900);
}
function refazDoCarrossel(p) {
  var c = origemDe(p); if (!c) { toast("O carrossel de origem foi excluído."); return; }
  if (p.peca === "stories") sincronizaStories(c, true); else sincronizaReels(c, true);
  S.idx = Math.min(S.idx, p.slides.length - 1); toqueProjeto();
  montaTira(); atualizaPainel(); dimensionaTela(); pedeRedesenho(); pintaVinculo();
  toast("Refeito a partir do carrossel. Ctrl+Z desfaz.");
}
function pintaVinculo() {
  var el = $("vinculo"); if (!el) return; var p = atual(); el.textContent = "";
  if (!ehDerivado(p)) { el.hidden = true; return; }
  el.hidden = false; var c = origemDe(p);
  var t = document.createElement("span"); t.className = "vinc-t";
  t.textContent = !c ? "Carrossel de origem excluído" : (p.sync === false ? "Parado: não acompanha mais o carrossel" : "Acompanha o carrossel: " + c.nome);
  t.title = t.textContent; el.appendChild(t);
  if (!c) return;
  function bt(txt, fn, tit) { var b = document.createElement("button"); b.type = "button"; b.className = "btn suave peq"; b.textContent = txt; if (tit) b.title = tit; b.addEventListener("click", fn); el.appendChild(b); }
  bt("Refazer do carrossel", function () { refazDoCarrossel(p); }, "Traz de novo o conteúdo do carrossel, por cima das suas edições");
  bt(p.sync === false ? "Voltar a acompanhar" : "Parar de acompanhar", function () { p.sync = p.sync === false; if (p.sync) { if (p.peca === "stories") sincronizaStories(c, false); else sincronizaReels(c, false); montaTira(); pedeRedesenho(); } agendaSalvar("projeto", p); pintaVinculo(); toast(p.sync ? "Voltou a acompanhar o carrossel." : "Não acompanha mais o carrossel."); });
}

// ---------- sugestões de sequências de stories (adaptações do carrossel, não cópias) ----------
// Cada sugestão usa o conteúdo e as fotos do carrossel, mas em formato nativo de story: enquete, conversa, caixinha, contagem.
// Os adesivos (enquete, caixinha, contagem, link) são colocados no Instagram; no editor aparece só a área reservada.
var NOME_ADESIVO = { enquete: "enquete", caixinha: "caixinha de perguntas", contagem: "contagem regressiva", link: "compartilhar o post", quiz: "quiz" };
function materiaDe(c) {
  var sl = c.slides, ad = ehAD(c), M = { c: c, ad: ad, capa: sl[0], fim: sl.length > 1 ? sl[sl.length - 1] : null, ideias: [], fotos: [], lado: null, fala: null, detalhe: null };
  sl.forEach(function (s, i) {
    ["foto", "foto2", "foto3"].forEach(function (k) { if (s[k] && s[k].url && !M.fotos.some(function (f) { return f.id === s[k].id; })) M.fotos.push(s[k]); });
    if (i === 0 || i === sl.length - 1) return;
    var k = conteudoLamina(s);
    if (txtPlano(k.titulo) || txtPlano(k.sub)) M.ideias.push({ s: s, titulo: k.titulo, sub: k.sub });
    if (!M.lado && s.foto && s.foto2 && (compDe(s) === "a-lado" || !s.comp)) M.lado = s;
    if (!M.fala && s.nota && txtPlano(s.nota)) M.fala = s;
    if (!M.detalhe && compDe(s) === "a-detalhe") M.detalhe = s;
  });
  if (!M.lado) M.lado = sl.filter(function (s) { return s.foto && s.foto2; })[0] || null;
  M.tema = ad ? "esse caso" : cortaEm(txtPlano(conteudoLamina(M.capa).titulo).replace(/[?.!]+$/, ""), 34) || "harmonização";
  return M;
}
function casoTx(M, t) { return M.ad ? maiusculas(String(t).replace(/^(\**\s*)([a-zà-ú])/, function (m, a, b) { return a + b.toUpperCase(); })) : t; }
function storySug(M, o) {
  var f = o.foto && o.foto.url ? fotoCopia(o.foto) : null;
  return { tipo: o.tipo || "conteudo", titulo: casoTx(M, o.titulo || ""), subtitulo: o.sub ? casoTx(M, o.sub) : "", foto: f, foto2: o.foto2 ? fotoCopia(o.foto2) : null, duasFotos: !!o.foto2,
    fundo: f ? "foto" : (o.fundo || "escuro"), assinatura: !!o.ass, pos: o.adesivo ? "topo" : (o.pos || "baixo"), bw: 900, tarja: o.tarja || "nenhuma", adesivo: o.adesivo || null };
}
function fotoN(M, n) { return M.fotos.length ? M.fotos[Math.min(n, M.fotos.length - 1)] : null; }
function sugestoesStories(c) {
  var M = materiaDe(c), out = [], cf = M.capa.foto, ff = M.fim && M.fim.foto;
  var i1 = M.ideias[0], i2 = M.ideias[1] || M.ideias[0];
  // 1. enquete antes da revelação
  out.push({ id: "enquete", nome: "Enquete antes da revelação", objetivo: "Faz a pessoa votar antes de ver o resultado. Bom para alcance e respostas.",
    stories: M.ad ? [
      storySug(M, { titulo: "dá para ver\no que **mudou?**", ass: true, foto: M.lado ? M.lado.foto : cf, adesivo: { tipo: "enquete", opcoes: ["muita coisa", "quase nada"] } }),
      storySug(M, { titulo: "**pouca coisa,**\nno lugar certo.", foto: M.lado ? M.lado.foto : cf, foto2: M.lado ? M.lado.foto2 : null }),
      storySug(M, { tipo: "fechamento", titulo: "o caso completo\nestá no **feed.**", foto: ff || cf, ass: true, adesivo: { tipo: "link", opcoes: [] } })
    ] : [
      storySug(M, { titulo: "você já passou\npor **isso?**", ass: true, sub: txtPlano(conteudoLamina(M.capa).titulo), foto: cf, adesivo: { tipo: "enquete", opcoes: ["sim", "ainda não"] } }),
      storySug(M, { titulo: i1 ? i1.titulo : "o que eu **penso**", sub: i1 ? primeiraFrase(i1.sub, 110) : "", foto: i1 && i1.s.foto, tarja: "sub" }),
      storySug(M, { tipo: "fechamento", titulo: "o resto está\nno **carrossel.**", foto: ff || cf, ass: true, adesivo: { tipo: "link", opcoes: [] } })
    ] });
  // 2. bastidores da conversa
  var pergunta = M.fala ? primeiraFrase(M.fala.nota, 130) : (i1 ? txtPlano(i1.titulo) : txtPlano(conteudoLamina(M.capa).titulo));
  var resposta = !M.ad && i2 && (!M.fala || i2.s !== M.fala) ? primeiraFrase(i2.sub || i2.titulo, 130) : "";
  out.push({ id: "conversa", nome: "Bastidores da conversa", objetivo: "Conta o caso como uma conversa de consultório, sem cara de anúncio.",
    stories: [
      storySug(M, { titulo: M.ad ? "uma conversa\nde **consultório**" : "uma dúvida\nque eu **sempre** escuto", ass: true, foto: M.fala ? M.fala.foto : cf }),
      storySug(M, { titulo: M.ad ? "ela me perguntou:" : "a pergunta:", sub: pergunta, foto: M.fala ? M.fala.foto : fotoN(M, 1), tarja: "sub" }),
      storySug(M, { titulo: "o que eu\n**respondi:**", sub: resposta || "[escreva a sua resposta em 1 ou 2 frases]", foto: fotoN(M, 2), tarja: "sub" }),
      storySug(M, { titulo: "e você, o que\nme **perguntaria?**", foto: ff || cf, adesivo: { tipo: "caixinha", opcoes: ["me pergunta aqui"] } })
    ] });
  // 3. caixinha de perguntas
  out.push({ id: "caixinha", nome: "Caixinha de perguntas", objetivo: "Abre espaço para dúvidas sobre o tema. As respostas viram os próximos stories.",
    stories: [
      storySug(M, { titulo: "me pergunta\n**tudo** sobre\n" + M.tema, ass: true, foto: ff || cf, adesivo: { tipo: "caixinha", opcoes: ["sua dúvida aqui"] } }),
      storySug(M, { titulo: "pergunta\nque **chegou:**", sub: "[cole aqui uma pergunta que chegou]", fundo: "escuro", tarja: "sub" }),
      storySug(M, { titulo: "minha\n**resposta:**", sub: "[responda em 1 ou 2 frases, sem prometer resultado]", foto: fotoN(M, 1) })
    ] });
  // 4. contagem para o post
  out.push({ id: "contagem", nome: "Contagem para o post", objetivo: "Avisa antes de postar o carrossel e cria expectativa.",
    stories: [
      storySug(M, { titulo: M.ad ? "amanhã sai um caso\nque eu **amo** contar" : "amanhã sai um\nconteúdo **especial**", ass: true, foto: M.detalhe ? M.detalhe.foto : cf, adesivo: { tipo: "contagem", opcoes: ["novo post"] } }),
      storySug(M, { titulo: "um **spoiler:**", sub: txtPlano(conteudoLamina(M.capa).titulo), foto: fotoN(M, 1), tarja: "sub" }),
      storySug(M, { titulo: "ativa o lembrete\npara **não perder.**", foto: ff || cf, ass: true })
    ] });
  // 5. uma ideia por dia (só quando há bastante conteúdo)
  if (!M.ad && M.ideias.length >= 3) out.push({ id: "serie", nome: "Uma ideia por dia", objetivo: "Divide o carrossel em 3 dias de stories, uma ideia em cada, com pergunta no fim.",
    stories: M.ideias.slice(0, 3).map(function (k, i) {
      return storySug(M, { titulo: k.titulo, sub: primeiraFrase(k.sub, 100), foto: k.s.foto, foto2: k.s.foto && k.s.foto2 && compDe(k.s) === "a-lado" ? k.s.foto2 : null, tarja: "sub", adesivo: i === 2 ? { tipo: "enquete", opcoes: ["faz sentido", "quero saber mais"] } : null });
    }) });
  return out;
}
function criaSequenciaSug(c, sg) {
  var lams = sg.stories.map(function (sp) { var s = novaLamina({}); Object.keys(sp).forEach(function (k) { s[k] = sp[k] && typeof sp[k] === "object" ? JSON.parse(JSON.stringify(sp[k])) : sp[k]; }); return s; });
  var p = novoProjeto("story", sg.nome + ": " + c.nome, lams); p.origem = c.id; p.peca = "sugestao";
  S.projetos.unshift(p); S.atual = p.id; S.idx = 0; agendaSalvar("projeto", p); mostraSecao("stories", true);
  toast("Sequência criada. Os adesivos você coloca no Instagram, na área marcada.");
}
function desenhaAdesivo(ctx, s, W, H) {
  var a = s.adesivo; if (!a) return;
  var x = 150, y = 1250, w = W - 300, h = 230;
  ctx.save(); ctx.fillStyle = "rgba(237,240,240,.16)"; ctx.fillRect(x, y, w, h);
  ctx.setLineDash([12, 10]); ctx.strokeStyle = "rgba(237,240,240,.9)"; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h); ctx.setLineDash([]);
  ctx.fillStyle = "#EDF0F0"; ctx.textAlign = "center"; ctx.font = "700 36px Manrope, sans-serif";
  ctx.fillText("adesivo: " + (NOME_ADESIVO[a.tipo] || a.tipo), W / 2, y + 92);
  ctx.font = "500 32px Manrope, sans-serif";
  var op = (a.opcoes || []).join("  ·  "); if (op) ctx.fillText(op, W / 2, y + 140);
  ctx.font = "400 26px Manrope, sans-serif"; ctx.fillStyle = "rgba(237,240,240,.85)"; ctx.fillText("coloque no Instagram (não sai na imagem)", W / 2, y + 186);
  ctx.restore();
}
async function maisSugestoesClaude(c, botao) {
  if (!cap.sample) { toast("O Claude não está disponível nesta visualização."); return; }
  botao.disabled = true; botao.textContent = "O Claude está pensando…";
  try {
    var M = materiaDe(c);
    var resumo = c.slides.map(function (s, i) { var k = conteudoLamina(s); return (i + 1) + ". " + txtPlano(k.titulo) + (txtPlano(k.sub) ? " | " + txtPlano(k.sub) : ""); }).join("\n");
    var r = await cap.sample.json(REGRAS_IDENTIDADE + "\n\nCrie 2 sequências de stories (3 ou 4 stories cada) ADAPTADAS deste carrossel. Não repita o carrossel: use formatos nativos de story (enquete, caixinha de perguntas, quiz, bastidores, contagem, conversa). Frases curtas, " + (M.ad ? "com inicial maiúscula" : "em minúsculas") + ", destaque com **palavra**, sem emoji, sem promessa de resultado.\nCarrossel:\n" + resumo +
      "\n\nResponda só JSON: {\"sequencias\":[{\"nome\":\"\",\"objetivo\":\"\",\"stories\":[{\"titulo\":\"\",\"subtitulo\":\"\",\"foto\":0,\"adesivo\":{\"tipo\":\"enquete|caixinha|quiz|contagem|link|\",\"opcoes\":[\"\"]}}]}]}. foto = número da lâmina do carrossel de onde vem a foto (0 = sem foto).", { cache: false });
    var extra = (r.sequencias || []).slice(0, 3).map(function (q, j) {
      return { id: "ia" + Date.now() + j, nome: limpaEmoji(q.nome || "Ideia do Claude"), objetivo: limpaEmoji(q.objetivo || ""), ia: true,
        stories: (q.stories || []).slice(0, 5).map(function (x) { var ls = c.slides[(Number(x.foto) || 0) - 1]; var ad0 = x.adesivo && x.adesivo.tipo ? { tipo: x.adesivo.tipo, opcoes: (x.adesivo.opcoes || []).map(limpaEmoji).filter(Boolean).slice(0, 4) } : null;
          return storySug(M, { titulo: limpaEmoji(x.titulo || ""), sub: limpaEmoji(x.subtitulo || ""), foto: ls ? ls.foto : null, adesivo: ad0 }); }) };
    }).filter(function (q) { return q.stories.length; });
    S.sugIA = S.sugIA || {}; S.sugIA[c.id] = (S.sugIA[c.id] || []).concat(extra);
    pintaProjetos();
  } catch (e) { toast("Não consegui gerar agora."); botao.disabled = false; botao.textContent = "Mais ideias com o Claude"; }
}
function painelSugestoes(pg) {
  var base = carrosseisBase(); if (!base.length) return;
  var sec = document.createElement("section"); sec.className = "sug-stories";
  var h = document.createElement("h3"); h.textContent = "Sugestões de sequências"; sec.appendChild(h);
  var p0 = document.createElement("p"); p0.className = "ajuda"; p0.textContent = "Adaptações do carrossel para stories, em formatos próprios de story."; sec.appendChild(p0);
  if (!S.sugBase || !base.some(function (c) { return c.id === S.sugBase; })) S.sugBase = base.slice().sort(function (a, b) { return (b.atualizado || 0) - (a.atualizado || 0); })[0].id;
  var c = base.find(function (x) { return x.id === S.sugBase; });
  var l = document.createElement("div"); l.className = "linha";
  var sel = document.createElement("select"); sel.setAttribute("aria-label", "Carrossel de base");
  base.forEach(function (x) { var o = document.createElement("option"); o.value = x.id; o.textContent = "Base: " + x.nome; sel.appendChild(o); }); sel.value = c.id;
  sel.addEventListener("change", function () { S.sugBase = sel.value; pintaProjetos(); });
  var bi = document.createElement("button"); bi.type = "button"; bi.className = "btn peq"; bi.textContent = "Mais ideias com o Claude"; bi.disabled = !cap.sample;
  if (!cap.sample) bi.title = "Disponível quando o Claude estiver ligado ao estúdio";
  bi.addEventListener("click", function () { maisSugestoesClaude(c, bi); });
  l.appendChild(sel); l.appendChild(bi); sec.appendChild(l);
  var gr = document.createElement("div"); gr.className = "sug-grade";
  sugestoesStories(c).concat((S.sugIA && S.sugIA[c.id]) || []).forEach(function (sg) {
    var cd = document.createElement("div"); cd.className = "sug-cartao";
    var tr = document.createElement("div"); tr.className = "sug-tira";
    var fake = novoProjeto("story", "", []);
    sg.stories.slice(0, 4).forEach(function (sp) {
      var cv = document.createElement("canvas"), esc = 64 / 1080; cv.width = Math.round(1080 * esc * 2); cv.height = Math.round(1920 * esc * 2); tr.appendChild(cv);
      var s = novaLamina({}); Object.keys(sp).forEach(function (k) { s[k] = sp[k]; });
      var dz = function () { if (cv.isConnected || !tr.isConnected) desenhaLamina(cv.getContext("2d"), s, fake, { escala: esc * 2, selecao: true }); };
      dz(); setTimeout(dz, 700);
    });
    cd.appendChild(tr);
    var t = document.createElement("strong"); t.textContent = sg.nome + (sg.ia ? " · Claude" : ""); cd.appendChild(t);
    var o = document.createElement("p"); o.className = "ajuda"; o.textContent = sg.objetivo; cd.appendChild(o);
    var ol = document.createElement("ol"); ol.className = "sug-lista";
    sg.stories.forEach(function (sp) { var li = document.createElement("li"); li.textContent = cortaEm(txtPlano(sp.titulo), 60) + (sp.adesivo ? " (" + (NOME_ADESIVO[sp.adesivo.tipo] || sp.adesivo.tipo) + ")" : ""); ol.appendChild(li); });
    cd.appendChild(ol);
    var b = document.createElement("button"); b.type = "button"; b.className = "btn cheio peq"; b.textContent = "Criar sequência";
    b.addEventListener("click", function () { criaSequenciaSug(c, sg); }); cd.appendChild(b);
    gr.appendChild(cd);
  });
  sec.appendChild(gr); pg.appendChild(sec);
}

// ---------- seções ----------
function mostraSecao(sec, editar) {
  S.secao = sec;
  document.querySelectorAll(".aba").forEach(function (a) { a.setAttribute("aria-selected", a.dataset.sec === sec ? "true" : "false"); });
  var emPeca = ehSecaoPeca(sec) || (sec === "reels" && !!editar && ehCapaReels(atual()));
  var abrirEditor = emPeca && (editar || false);
  ["v-editor", "v-projetos", "v-textos", "v-fotos", "v-criar", "v-reels", "v-ideia"].forEach(function (id) { $(id).classList.remove("ativa"); });
  $("corpo").classList.toggle("sem-tira", !abrirEditor);
  $("tira").style.display = abrirEditor ? "" : "none";
  if (emPeca) {
    var doTipo = projetosDaSecao();
    if (abrirEditor && atual() && secaoDe(atual()) === sec) {
      $("v-editor").classList.add("ativa");
      preencheSelectProjeto(); montaTira(); atualizaPainel(); dimensionaTela(); redesenha(); histDe(atual()); pintaHist(); pintaVinculo(); pintaVideoEd(sec);
    } else { if (sec === "stories") garanteDerivados("stories"); $("v-projetos").classList.add("ativa"); pintaProjetos(); }
  } else if (sec === "ideia") { $("v-ideia").classList.add("ativa"); pintaIdeia(); }
  else if (sec === "criar") { $("v-criar").classList.add("ativa"); pintaCriar(); }
  else if (sec === "legendas") { $("v-textos").classList.add("ativa"); pintaColecao("legendas"); }
  else if (sec === "reels") { garanteDerivados("reels"); $("v-reels").classList.add("ativa"); pintaColecao("reels"); }
  else { $("v-fotos").classList.add("ativa"); pintaFotos(); }
  $("lateral").style.display = ""; $("lateral").classList.toggle("sem-editor", !(emPeca && abrirEditor && atual() && secaoDe(atual()) === sec));
}
function pintaProjetos() {
  var pg = $("pg-projetos"); pg.textContent = "";
  var story = S.secao === "stories", st = S.secao === "storytelling";
  var h = document.createElement("h2"); h.textContent = story ? "Stories" : st ? "Storytelling" : "Carrosséis"; pg.appendChild(h);
  var sub = document.createElement("p"); sub.className = "sub";
  sub.textContent = story ? "Cada carrossel vira uma sequência de stories resumida, que se atualiza sozinha quando o carrossel muda. O que você editar aqui fica." : st ? "Carrosséis de história pessoal (quem é), em 1080 × 1350. Uma ideia por lâmina, cada uma com uma composição diferente." : "Carrosséis em 1080 × 1350 (4:5). Abra um para editar, ou peça ao Claude no chat.";
  pg.appendChild(sub);
  if (!st) pg.appendChild(painelVideo(story ? "story" : "feed"));
  if (st) {
    var bS = document.createElement("div"); bS.className = "linha"; bS.style.marginBottom = "16px";
    var nS = document.createElement("button"); nS.className = "btn cheio"; nS.style.flex = "0 0 auto"; nS.textContent = "Novo storytelling";
    nS.addEventListener("click", function () { criaProjeto("feed", "storytelling"); });
    bS.appendChild(nS); bS.appendChild(document.createElement("span")); pg.appendChild(bS);
    var dS = document.createElement("p"); dS.className = "ajuda"; dS.style.margin = "-6px 0 16px"; dS.textContent = "Começa com 6 lâminas de exemplo: capa, quem sou, de onde vim, o que me move, como trabalho e convite. Troque os textos e escolha as fotos."; pg.appendChild(dS);
  }
  var barra = document.createElement("div"); barra.className = "linha"; barra.style.marginBottom = "16px";
  var nb = document.createElement("button"); nb.className = "btn cheio"; nb.style.flex = "0 0 auto"; nb.textContent = story ? "Novo story" : "Novo carrossel";
  var segN = document.createElement("div"); segN.className = "seg-simples"; segN.setAttribute("role", "group"); segN.setAttribute("aria-label", "Estilo do novo projeto");
  MODELOS.forEach(function (m) {
    var bt = document.createElement("button"); bt.type = "button"; bt.textContent = m[1]; bt.setAttribute("aria-pressed", (S.novoModelo || "padrao") === m[0] ? "true" : "false");
    bt.addEventListener("click", function () { S.novoModelo = m[0]; segN.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === bt ? "true" : "false"); }); dm.textContent = MODELO_DESC[m[0]]; });
    segN.appendChild(bt);
  });
  nb.addEventListener("click", function () { criaProjeto(story ? "story" : "feed", S.novoModelo || "padrao"); });
  if (!story) barra.appendChild(segN); barra.appendChild(nb); var esp = document.createElement("span"); barra.appendChild(esp); if (!st) pg.appendChild(barra);
  var dm = document.createElement("p"); if (st || story) dm.hidden = true; dm.className = "ajuda"; dm.style.margin = "-6px 0 16px"; dm.textContent = MODELO_DESC[S.novoModelo || "padrao"]; pg.appendChild(dm);
  if (story) painelSugestoes(pg);
  var lista = projetosDaSecao();
  if (story && lista.length) { var h3 = document.createElement("h3"); h3.className = "tit-lista"; h3.textContent = "Suas sequências"; pg.appendChild(h3); }
  if (!lista.length) { var v = document.createElement("div"); v.className = "vazio"; v.textContent = "Nenhum projeto ainda. Crie um ou peça ao Claude."; pg.appendChild(v); return; }
  var gr = document.createElement("div"); gr.className = "cartoes";
  lista.forEach(function (p) {
    var c = document.createElement("div"); c.className = "cartao";
    var cv = document.createElement("canvas"), D = DIM[p.formato], esc = 220 / D.w;
    cv.width = Math.round(D.w * esc * 2); cv.height = Math.round(D.h * esc * 2);
    c.appendChild(cv);
    var t = document.createElement("div"); t.className = "t"; t.textContent = p.nome;
    var m = document.createElement("div"); m.className = "m"; m.textContent = p.slides.length + (p.slides.length === 1 ? " lâmina" : " lâminas") + (modeloDe(p) !== "padrao" ? " · " + MODELOS.filter(function (x) { return x[0] === modeloDe(p); })[0][1] : "");
    if (ehDerivado(p)) { var oc = origemDe(p); m.textContent += oc ? (p.sync === false ? " · parado" : " · acompanha o carrossel") : " · origem excluída"; }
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
    sub: "Cada carrossel vira um roteiro de reels e uma capa sugerida, que acompanham o carrossel. O que você editar fica.",
    vazio: "Nenhum roteiro de reels ainda. Na aba Ideia, conte o que quer gravar." }
};
function nomeProjeto(id) { var p = S.projetos.find(function (x) { return x.id === id; }); return p ? p.nome : ""; }
function pintaColecao(chave) {
  var C = COLECOES[chave], pg = $(C.pg); pg.textContent = "";
  var h = document.createElement("h2"); h.textContent = C.titulo; pg.appendChild(h);
  var sub = document.createElement("p"); sub.className = "sub"; sub.textContent = C.sub; pg.appendChild(sub);
  if (chave === "reels") pg.appendChild(painelVideo("reels"));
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
    if (chave === "reels" && t.projeto) ed.appendChild(blocoCapaReels(t));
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
    if (chave === "reels" && t.auto != null && t.projeto && nomeProjeto(t.projeto)) btn("Refazer do carrossel", function () { var c0 = S.projetos.find(function (x) { return x.id === t.projeto; }); var antes = t.conteudo; sincronizaReels(c0, true); pintaColecao("reels"); toastAcao("Roteiro refeito a partir do carrossel.", "Desfazer", function () { t.conteudo = antes; agendaSalvar("texto", t); pintaColecao("reels"); }); });
    btn("Excluir", function () { if (t.auto != null && t.projeto) { var c1 = S.projetos.find(function (x) { return x.id === t.projeto; }); if (c1) { c1.semReels = true; agendaSalvar("projeto", c1); } }
      S.textos = S.textos.filter(function (x) { return x.id !== t.id; }); apagarRegistro("texto", t.id); S.textoSel = null; pintaColecao(chave); }, "suave");
    ed.appendChild(l2);
  } else { var v2 = document.createElement("div"); v2.className = "vazio"; v2.textContent = "Escolha um item na lista ou crie um novo."; ed.appendChild(v2); }
  grade.appendChild(lista); grade.appendChild(ed); pg.appendChild(grade);
}
function blocoCapaReels(t) {
  var c = S.projetos.find(function (x) { return x.id === t.projeto; }), cp = c ? derivadoDe(c, "capa-reels") : null;
  var box = document.createElement("div"); box.className = "capa-reels";
  var h = document.createElement("div"); h.className = "cr-info";
  var tt = document.createElement("strong"); tt.textContent = "Capa sugerida"; h.appendChild(tt);
  var ds = document.createElement("p"); ds.className = "ajuda"; ds.textContent = cp ? "1080 × 1920. No feed aparece só o miolo (4:5)." : "Sem capa: o carrossel de origem foi excluído."; h.appendChild(ds);
  if (cp) {
    var cv = document.createElement("canvas"), esc = 132 / 1080; cv.width = Math.round(1080 * esc * 2); cv.height = Math.round(1920 * esc * 2); cv.className = "cr-tela";
    box.appendChild(cv); desenhaLamina(cv.getContext("2d"), cp.slides[0], cp, { escala: esc * 2 });
    setTimeout(function () { if (cv.isConnected) desenhaLamina(cv.getContext("2d"), cp.slides[0], cp, { escala: esc * 2 }); }, 700);
    var l = document.createElement("div"); l.className = "linha";
    var b1 = document.createElement("button"); b1.type = "button"; b1.className = "btn cheio peq"; b1.textContent = "Editar capa"; b1.addEventListener("click", function () { selecionaProjeto(cp.id); });
    var b2 = document.createElement("button"); b2.type = "button"; b2.className = "btn peq"; b2.textContent = "Baixar capa";
    b2.addEventListener("click", async function () { if (!cap.downloads) { toast("Download indisponível nesta visualização."); return; } try { await cap.downloads.save({ filename: nomeArq(cp, 0), data: await renderPng(cp, cp.slides[0]) }); toast("Capa salva."); } catch (e) { if (!e || e.code !== "declined") toast("Não foi possível salvar."); } });
    l.appendChild(b1); l.appendChild(b2); h.appendChild(l);
  }
  box.appendChild(h); return box;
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
// Modelo: f.url = original. f.versoes = { base:{url,assetId}, mediano:{url,assetId} } (tratadas pelo Claude no Claude Code,
// com o método de região da identidade). f.versao = versão em uso. f.status = "fila" (aguardando tratamento) | "pronta".
var VERSOES = [["original", "Original"], ["base", "Base"], ["mediano", "Mediano"]];
var VER_DESC = { original: "Sem tratamento.", base: "Leve: esfria o ambiente de leve e doma cores vivas.", mediano: "Completo: fundo quente vira cinza frio da paleta; pele e lábios intactos." };
function urlVer(f, v) { if (v === "original") return f.url; var x = f.versoes && f.versoes[v]; return x && x.url ? x.url : null; }
function versaoDe(f) { var v = f && f.versao; return v && v !== "original" && urlVer(f, v) ? v : "original"; }
function urlDe(f) { return urlVer(f, versaoDe(f)) || f.url; }
function urlFoto(sf) { var f = sf && fotoPorId(sf.id); return f ? urlDe(f) : (sf && sf.url); }
function temVersoes(f) { return !!(f.versoes && (f.versoes.base || f.versoes.mediano)); }

// ajustes manuais (não destrutivos, por cima da versão escolhida)
var AJ_CAMPOS = [["luz", "Luz", "mais escura", "mais clara"], ["contraste", "Contraste", "mais suave", "mais marcado"], ["temp", "Temperatura", "mais fria", "mais quente"], ["sombras", "Sombras", "mais fundas", "mais abertas"], ["realces", "Realces", "recupera o claro", "mais brilho"], ["sat", "Saturação", "mais neutra", "mais cor"]];
var ajCache = {};
function ajusteDe(f) { var a = (f && f.ajuste) || {}, o = {}; AJ_CAMPOS.forEach(function (c) { o[c[0]] = Math.max(-100, Math.min(100, Number(a[c[0]]) || 0)); }); return o; }
function temAjuste(a) { return AJ_CAMPOS.some(function (c) { return a[c[0]]; }); }
function chaveAj(a) { return AJ_CAMPOS.map(function (c) { return a[c[0]]; }).join(","); }
function temProc(f) { return temAjuste(ajusteDe(f)); }
function processa(im, a, maxLado) {
  var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(1, (maxLado || 2400) / Math.max(w, h));
  var cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
  var cx = cv.getContext("2d"); cx.drawImage(im, 0, 0, cv.width, cv.height);
  if (!temAjuste(a)) return cv;
  var id; try { id = cx.getImageData(0, 0, cv.width, cv.height); } catch (e) { return cv; }
  var d = id.data, lut = new Uint8ClampedArray(256);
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
  cx.putImageData(id, 0, 0);
  return cv;
}
function imgAjustada(im, sf) {
  var f = fotoPorId(sf.id), a = ajusteDe(f);
  if (!temAjuste(a)) return im;
  var u = urlFoto(sf), k = chaveAj(a), c = ajCache[u];
  if (!c || c.k !== k) { c = ajCache[u] = { k: k, cv: processa(im, a, 2400) }; }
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
function usosFoto(f) { var n = 0; S.projetos.forEach(function (p) { p.slides.forEach(function (s) { if ((s.foto && s.foto.id === f.id) || (s.foto2 && s.foto2.id === f.id) || (s.foto3 && s.foto3.id === f.id)) n++; }); }); return n; }
function estadoFoto(f) {
  if ((f.pedidos || []).some(function (p) { return p.status === "pendente"; })) return ["Ajuste pedido", "pedido"];
  if (temVersoes(f)) { var v = versaoDe(f); return [v === "original" ? "Original" : "Tratada · " + (v === "base" ? "Base" : "Mediano"), v === "original" ? "original" : "tratada"]; }
  if (f.status === "fila") return ["Aguardando tratamento", "fila"];
  if (temAjuste(ajusteDe(f))) return ["Ajustada", "ajustada"];
  return ["Original", "original"];
}
function thumbFoto(f) {
  var u = urlDe(f), a = ajusteDe(f);
  if (!temAjuste(a)) { var im = document.createElement("img"); im.src = u; im.alt = f.nome || "foto"; im.loading = "lazy"; return im; }
  var cv = document.createElement("canvas"); cv.className = "thumb";
  carregaImg(u).then(function (img) { var p = processa(img, a, 420); cv.width = p.width; cv.height = p.height; cv.getContext("2d").drawImage(p, 0, 0); }).catch(function () {});
  return cv;
}
var PEDIDO_TRATAR = "trate as fotos novas do persin studio";
// ---------- data da foto (metadados EXIF) e retrospectiva ----------
function exifData(v, base) {
  var le = v.getUint16(base) === 0x4949;
  function u16(o) { return v.getUint16(base + o, le); } function u32(o) { return v.getUint32(base + o, le); }
  function texto(e) { var n = u32(e + 4), off = n > 4 ? u32(e + 8) : e + 8, r = ""; for (var i = 0; i < n - 1; i++) r += String.fromCharCode(v.getUint8(base + off + i)); return r; }
  var achou = {};
  function ifd(off, ptr) {
    var n = u16(off);
    for (var i = 0; i < n; i++) {
      var e = off + 2 + i * 12, tag = u16(e);
      if (tag === 0x9003 || tag === 0x9004 || tag === 0x0132) achou[tag] = texto(e);
      else if (tag === 0x8769 && ptr) achou.sub = u32(e + 8);
    }
  }
  ifd(u32(4), true); if (achou.sub) ifd(achou.sub, false);
  var t = achou[0x9003] || achou[0x9004] || achou[0x0132], m = t && /^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(t);
  return m && Number(m[1]) > 1990 ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime() : null;
}
async function dataDaFoto(arq) {
  try {
    var v = new DataView(await arq.slice(0, 262144).arrayBuffer());
    if (v.getUint16(0) === 0xFFD8) {
      var o = 2;
      while (o + 4 < v.byteLength) {
        var m = v.getUint16(o), len = v.getUint16(o + 2);
        if (m === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) { var t = exifData(v, o + 10); if (t) return { t: t, origem: "exif" }; }
        if ((m & 0xFF00) !== 0xFF00 || m === 0xFFDA) break; o += 2 + len;
      }
    }
  } catch (e) { /* sem metadados */ }
  return { t: arq.lastModified || null, origem: "arquivo" };
}
var MESES_ABR = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
function rotuloData(t) { var d = new Date(t); return MESES_ABR[d.getMonth()] + " " + d.getFullYear(); }
// retrospectiva: tela dividida com duas fotos por card, do ano mais novo para o mais antigo
// gravações de tela vêm com faixas pretas em cima e embaixo: detecta e corta
async function cortaFaixas(f) {
  try {
    var im = await new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = f.url; });
    var w = im.naturalWidth, h = im.naturalHeight, sc = Math.min(1, 400 / w), cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
    var cv = document.createElement("canvas"); cv.width = cw; cv.height = ch; var cx = cv.getContext("2d"); cx.drawImage(im, 0, 0, cw, ch);
    var d = cx.getImageData(0, 0, cw, ch).data;
    function preta(y) { var m = 0; for (var x = 0; x < cw; x += 3) { var k = (y * cw + x) * 4; m = Math.max(m, d[k], d[k + 1], d[k + 2]); if (m > 24) return false; } return true; }
    var t = 0, b = ch - 1; while (t < ch * 0.45 && preta(t)) t++; while (b > ch * 0.55 && preta(b)) b--;
    if (t < ch * 0.03 && ch - 1 - b < ch * 0.03) return f;
    var sy = Math.round(t / sc), sh = Math.round((b - t + 1) / sc), o = document.createElement("canvas"); o.width = w; o.height = sh;
    o.getContext("2d").drawImage(im, 0, sy, w, sh, 0, 0, w, sh);
    var blob = await new Promise(function (res) { o.toBlob(res, "image/jpeg", 0.92); });
    if (!blob) return f;
    var arq = new File([blob], (f.nome || "foto") + "-corte.jpg", { type: "image/jpeg" }), r = null;
    var nf = { id: uid("f"), nome: arq.name.replace(/\.[^.]+$/, ""), assetId: null, url: null, status: "nova", versao: "original", criado: Date.now(), data: f.data, dataOrigem: f.dataOrigem, pasta: f.pasta };
    if (cap.assets) { r = await cap.assets.upload(arq); nf.assetId = r.id; nf.url = r.url; } else nf.url = URL.createObjectURL(arq);
    S.fotos.unshift(nf); if (nf.assetId) agendaSalvar("foto", nf);
    return nf;
  } catch (e) { return f; }
}
async function montaRetrospectiva(fotos) {
  var com = fotos.filter(function (f) { return f.url && f.data; }).sort(function (a, b) { return b.data - a.data; });
  if (com.length < 2) { toast("Preciso de pelo menos 2 fotos com data."); return null; }
  var sobra = com.length % 2 ? com[com.length - 1] : null; if (sobra) com = com.slice(0, -1);
  for (var q = 0; q < com.length; q++) { com[q] = await cortaFaixas(com[q]); }
  var n = com.length / 2, lams = [];
  for (var i = 0; i < n; i++) {
    var a = com[i * 2], b = com[i * 2 + 1], ya = new Date(a.data).getFullYear(), yb = new Date(b.data).getFullYear();
    lams.push(novaLamina({
      tipo: i === 0 ? "capa" : i === n - 1 ? "fechamento" : "conteudo", fundo: "foto", duasFotos: true, divisao: "colunas", rotulos: true,
      foto: fotoCopia(a), foto2: fotoCopia(b), rot1: rotuloData(a.data), rot2: rotuloData(b.data),
      titulo: "", rel: "",
      pos: "baixo", align: "centro", assinatura: i === 0 || i === n - 1
    }));
  }
  var anoMax = new Date(com[0].data).getFullYear();
  var p = novoProjeto("feed", "Retrospectiva " + anoMax, lams); p.modelo = "padrao";
  S.projetos.unshift(p); S.atual = p.id; S.idx = 0; agendaSalvar("projeto", p); mostraSecao("carrosseis", true);
  mandarTratar([fotoPorId(com[0].id), fotoPorId(com[1].id)].filter(Boolean)); // a capa (ano mais novo) passa pelo tratamento de imagem
  var avisos = []; if (sobra) avisos.push("1 foto ficou de fora por falta de par"); if (n > 10) avisos.push("o Instagram aceita 10 cards; apague alguns");
  var apr = com.filter(function (f) { return f.dataOrigem === "arquivo"; }).length; if (apr) avisos.push(apr + " sem data na foto (usei a data do arquivo)");
  toast("Retrospectiva montada: " + n + " cards, de " + anoMax + " para trás." + (avisos.length ? " Atenção: " + avisos.join("; ") + "." : ""));
  return p;
}
// ---------- pastas e arquivo ----------
function pastasFotos() { return S.textos.filter(function (t) { return t.tipo === "pasta"; }); }
function pastaDe(id) { return pastasFotos().find(function (p) { return p.id === id; }) || null; }
function fotosAtivas() { return S.fotos.filter(function (f) { return !f.arquivada; }); }
function marcaFoto(f, mudanca) { Object.keys(mudanca).forEach(function (k) { if (mudanca[k] === null) delete f[k]; else f[k] = mudanca[k]; }); agendaSalvar("foto", f); }
function mandarTratar(lista) {
  var n = 0; lista.forEach(function (f) { if (!temVersoes(f) && f.status !== "fila") { marcaFoto(f, { status: "fila" }); n++; } });
  toast(n ? (n === 1 ? "1 foto foi para tratamento." : n + " fotos foram para tratamento.") : "Essas fotos já estão na fila ou já foram tratadas.");
}
function filtraFotos() {
  var pf = S.pastaFiltro || "todas", sf = S.filtroFotos || "todas";
  return S.fotos.filter(function (f) {
    if (pf === "arq") { if (!f.arquivada) return false; }
    else {
      if (f.arquivada) return false;
      if (pf === "sem" && f.pasta && pastaDe(f.pasta)) return false;
      if (pf !== "todas" && pf !== "sem" && f.pasta !== pf) return false;
    }
    return sf === "todas" || (sf === "fila" ? (f.status === "fila" && !temVersoes(f)) : temVersoes(f));
  });
}
function pintaFotos() {
  var fa = S.fotoAberta && fotoPorId(S.fotoAberta);
  if (fa) { pintaEditorFoto(fa); return; }
  S.fotoAberta = null; S.marcadas = S.marcadas || {};
  var pg = $("pg-fotos"); pg.textContent = "";
  var cab = document.createElement("div"); cab.className = "fb-cab";
  var h = document.createElement("h2"); h.textContent = "Fotos"; cab.appendChild(h);
  var up = document.createElement("input"); up.type = "file"; up.accept = "image/*"; up.multiple = true; up.hidden = true;
  var bu = document.createElement("button"); bu.className = "btn cheio"; bu.type = "button";
  bu.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M5 19h14"/></svg><span>Subir fotos</span>';
  bu.addEventListener("click", function () { up.click(); });
  up.addEventListener("change", function () { subirFotos(Array.prototype.slice.call(up.files)); up.value = ""; });
  var br = document.createElement("button"); br.className = "btn"; br.type = "button"; br.textContent = "Retrospectiva"; br.title = "Escolha as fotos: eu leio a data de cada uma e monto o carrossel, do ano mais novo para o mais antigo";
  var upr = document.createElement("input"); upr.type = "file"; upr.accept = "image/*"; upr.multiple = true; upr.hidden = true;
  br.addEventListener("click", function () { upr.click(); });
  upr.addEventListener("change", async function () { var arqs = Array.prototype.slice.call(upr.files); upr.value = ""; if (arqs.length < 2) { toast("Escolha pelo menos 2 fotos."); return; } toast("Lendo as datas das fotos..."); var novas = await subirFotos(arqs, true); if (novas.length) montaRetrospectiva(novas); });
  var gb0 = document.createElement("div"); gb0.className = "fb-cab-bt"; gb0.appendChild(br); gb0.appendChild(bu); gb0.appendChild(upr);
  cab.appendChild(gb0); cab.appendChild(up); pg.appendChild(cab);
  var sub = document.createElement("p"); sub.className = "sub"; sub.textContent = "Seu banco de imagens. As fotos entram sem tratamento: marque as que você quer mandar para tratamento. Organize em pastas e arquive o que não usa mais."; pg.appendChild(sub);

  var fila = S.fotos.filter(function (f) { return f.status === "fila" && !temVersoes(f) && !f.arquivada; });
  if (fila.length) {
    var bn = document.createElement("div"); bn.className = "fb-aviso";
    var tx = document.createElement("div"); tx.className = "tx";
    var b1 = document.createElement("b"); b1.textContent = fila.length + (fila.length === 1 ? " foto aguardando tratamento" : " fotos aguardando tratamento"); tx.appendChild(b1);
    var s1 = document.createElement("span"); s1.textContent = "O tratamento de qualidade é feito pelo Claude no Claude Code. Diga lá: \"" + PEDIDO_TRATAR + "\". Enquanto isso você já pode usar o original."; tx.appendChild(s1);
    var bc = document.createElement("button"); bc.className = "btn peq"; bc.type = "button"; bc.textContent = "Copiar pedido";
    bc.addEventListener("click", function () { copiar(PEDIDO_TRATAR); });
    bn.appendChild(tx); bn.appendChild(bc); pg.appendChild(bn);
  }
  if (!cap.assets) { var av = document.createElement("p"); av.className = "ajuda"; av.style.marginBottom = "12px"; av.textContent = "O envio permanente de fotos não está disponível nesta visualização. As fotos valem só até você fechar a página."; pg.appendChild(av); }

  if (!S.fotos.length) {
    var dz = document.createElement("button"); dz.type = "button"; dz.className = "fb-vazio";
    dz.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4.5 18l5-5 4 4 3-3 3.5 3.5"/></svg><strong>Solte as fotos aqui ou clique para subir</strong>';
    dz.addEventListener("click", function () { up.click(); }); pg.appendChild(dz); ligaSoltar(pg); return;
  }
  // pastas
  var pf = S.pastaFiltro || "todas";
  if (pf !== "todas" && pf !== "sem" && pf !== "arq" && !pastaDe(pf)) pf = S.pastaFiltro = "todas";
  var ativas = fotosAtivas(), arq = S.fotos.filter(function (f) { return f.arquivada; });
  var barra = document.createElement("div"); barra.className = "fb-pastas"; pg.appendChild(barra);
  function chipPasta(id, rot, n) {
    var b = document.createElement("button"); b.type = "button"; b.className = "chip-pasta"; b.textContent = rot + " (" + n + ")"; b.setAttribute("aria-pressed", pf === id ? "true" : "false");
    b.addEventListener("click", function () { S.pastaFiltro = id; S.marcadas = {}; pintaFotos(); }); barra.appendChild(b);
  }
  chipPasta("todas", "Todas", ativas.length);
  pastasFotos().forEach(function (p) { chipPasta(p.id, p.titulo, ativas.filter(function (f) { return f.pasta === p.id; }).length); });
  chipPasta("sem", "Sem pasta", ativas.filter(function (f) { return !f.pasta || !pastaDe(f.pasta); }).length);
  chipPasta("arq", "Arquivadas", arq.length);
  var np = document.createElement("button"); np.type = "button"; np.className = "chip-pasta nova"; np.textContent = "+ Nova pasta";
  np.addEventListener("click", function () {
    var nome = (prompt("Nome da pasta:") || "").trim(); if (!nome) return;
    var t = { id: uid("t"), tipo: "pasta", titulo: nome.slice(0, 40), criado: Date.now() }; S.textos.push(t); agendaSalvar("texto", t); S.pastaFiltro = t.id; pintaFotos();
  });
  barra.appendChild(np);
  var pAt = pastaDe(pf);
  if (pAt) {
    var ger = document.createElement("div"); ger.className = "fb-pasta-acoes";
    var rn = document.createElement("button"); rn.type = "button"; rn.className = "btn peq suave"; rn.textContent = "Renomear pasta";
    rn.addEventListener("click", function () { var n = (prompt("Novo nome:", pAt.titulo) || "").trim(); if (n) { pAt.titulo = n.slice(0, 40); agendaSalvar("texto", pAt); pintaFotos(); } });
    var dl = document.createElement("button"); dl.type = "button"; dl.className = "btn peq suave"; dl.textContent = "Excluir pasta";
    dl.addEventListener("click", function () {
      if (!confirm("Excluir a pasta \"" + pAt.titulo + "\"? As fotos ficam no banco, sem pasta.")) return;
      S.fotos.forEach(function (f) { if (f.pasta === pAt.id) marcaFoto(f, { pasta: null }); });
      S.textos = S.textos.filter(function (x) { return x.id !== pAt.id; }); apagarRegistro("texto", pAt.id); S.pastaFiltro = "todas"; pintaFotos();
    });
    ger.appendChild(rn); ger.appendChild(dl); pg.appendChild(ger);
  }
  // filtro por tratamento
  var filtro = S.filtroFotos || "todas";
  var fl = document.createElement("div"); fl.className = "fb-filtros";
  var seg = document.createElement("div"); seg.className = "seg-simples"; seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Filtrar fotos");
  var nT = ativas.filter(temVersoes).length;
  [["todas", "Todas"], ["fila", "Aguardando (" + fila.length + ")"], ["tratadas", "Tratadas (" + nT + ")"]].forEach(function (o) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = o[1]; b.setAttribute("aria-pressed", filtro === o[0] ? "true" : "false");
    b.addEventListener("click", function () { S.filtroFotos = o[0]; pintaFotos(); }); seg.appendChild(b);
  });
  fl.appendChild(seg); pg.appendChild(fl);
  var lista = filtraFotos();
  // barra de ações das marcadas
  var ids = Object.keys(S.marcadas).filter(function (id) { return lista.some(function (f) { return f.id === id; }); }), marc = lista.filter(function (f) { return S.marcadas[f.id]; });
  var acoes = document.createElement("div"); acoes.className = "fb-acoes"; pg.appendChild(acoes);
  var bt = document.createElement("button"); bt.type = "button"; bt.className = "btn peq suave"; bt.textContent = marc.length === lista.length && lista.length ? "Desmarcar todas" : "Marcar todas";
  bt.addEventListener("click", function () { if (marc.length === lista.length) S.marcadas = {}; else lista.forEach(function (f) { S.marcadas[f.id] = true; }); pintaFotos(); });
  acoes.appendChild(bt);
  if (marc.length) {
    acoes.appendChild(Object.assign(document.createElement("span"), { className: "estado", textContent: marc.length + (marc.length === 1 ? " marcada" : " marcadas") }));
    if (pf !== "arq") {
      var tr = document.createElement("button"); tr.type = "button"; tr.className = "btn peq cheio"; tr.textContent = "Mandar para tratamento";
      tr.addEventListener("click", function () { mandarTratar(marc); S.marcadas = {}; pintaFotos(); }); acoes.appendChild(tr);
      var sp = document.createElement("select"); sp.setAttribute("aria-label", "Mover para a pasta"); sp.className = "fb-sel";
      var o0 = document.createElement("option"); o0.value = ""; o0.textContent = "Mover para..."; sp.appendChild(o0);
      var o1 = document.createElement("option"); o1.value = "__sem"; o1.textContent = "Sem pasta"; sp.appendChild(o1);
      pastasFotos().forEach(function (p) { var o = document.createElement("option"); o.value = p.id; o.textContent = p.titulo; sp.appendChild(o); });
      var o2 = document.createElement("option"); o2.value = "__nova"; o2.textContent = "Nova pasta..."; sp.appendChild(o2);
      sp.addEventListener("change", function () {
        var v = sp.value; if (!v) return;
        if (v === "__nova") { var nome = (prompt("Nome da nova pasta:") || "").trim(); if (!nome) { sp.value = ""; return; } var t = { id: uid("t"), tipo: "pasta", titulo: nome.slice(0, 40), criado: Date.now() }; S.textos.push(t); agendaSalvar("texto", t); v = t.id; }
        marc.forEach(function (f) { marcaFoto(f, { pasta: v === "__sem" ? null : v }); }); toast("Fotos movidas."); S.marcadas = {}; pintaFotos();
      });
      acoes.appendChild(sp);
    }
    if (pf !== "arq" && marc.length >= 2) {
      var rt = document.createElement("button"); rt.type = "button"; rt.className = "btn peq"; rt.textContent = "Montar retrospectiva";
      rt.addEventListener("click", function () { montaRetrospectiva(marc); S.marcadas = {}; }); acoes.appendChild(rt);
    }
    var ar = document.createElement("button"); ar.type = "button"; ar.className = "btn peq suave"; ar.textContent = pf === "arq" ? "Desarquivar" : "Arquivar";
    ar.addEventListener("click", function () { marc.forEach(function (f) { marcaFoto(f, { arquivada: pf === "arq" ? null : true }); }); toast(pf === "arq" ? "Fotos desarquivadas." : "Fotos arquivadas. Ficam em Arquivadas."); S.marcadas = {}; pintaFotos(); });
    acoes.appendChild(ar);
  }
  var gr = document.createElement("div"); gr.className = "grade-fotos fb-grade";
  if (!lista.length) { var v = document.createElement("div"); v.className = "vazio"; v.textContent = pf === "arq" ? "Nada arquivado." : "Nenhuma foto aqui."; gr.appendChild(v); }
  lista.forEach(function (f) {
    var c = document.createElement("div"); c.className = "fb-card" + (S.marcadas[f.id] ? " marcada" : "");
    var abre = function () { S.fotoAberta = f.id; pintaFotos(); window.scrollTo(0, 0); };
    var vis = document.createElement("button"); vis.type = "button"; vis.className = "foto-vis"; vis.title = "Abrir para ajustar";
    vis.appendChild(thumbFoto(f)); vis.addEventListener("click", abre);
    var es = estadoFoto(f), bd = document.createElement("span"); bd.className = "selo selo-" + es[1]; bd.textContent = es[0]; vis.appendChild(bd);
    c.appendChild(vis);
    var lm = document.createElement("label"); lm.className = "fb-marca"; lm.title = "Marcar";
    var ck = document.createElement("input"); ck.type = "checkbox"; ck.checked = !!S.marcadas[f.id]; ck.setAttribute("aria-label", "Marcar " + (f.nome || "foto"));
    ck.addEventListener("change", function () { if (ck.checked) S.marcadas[f.id] = true; else delete S.marcadas[f.id]; pintaFotos(); });
    lm.appendChild(ck); c.appendChild(lm);
    var rod = document.createElement("div"); rod.className = "fb-rod";
    var t = document.createElement("span"); t.className = "t"; t.textContent = f.nome || "foto"; if (f.data) { var dsp = document.createElement("small"); dsp.className = "fb-data"; dsp.textContent = rotuloData(f.data) + (f.dataOrigem === "arquivo" ? " (arquivo)" : ""); t.appendChild(dsp); } rod.appendChild(t);
    var u = document.createElement("button"); u.type = "button"; u.className = "btn peq"; u.textContent = "Usar"; u.title = "Usar no card aberto";
    u.addEventListener("click", function () { usarFoto(f); }); rod.appendChild(u);
    c.appendChild(rod); gr.appendChild(c);
  });
  pg.appendChild(gr); ligaSoltar(pg);
}
function ligaSoltar(el) {
  ["dragover", "dragenter"].forEach(function (ev) { el.addEventListener(ev, function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") >= 0) { e.preventDefault(); el.classList.add("soltando"); } }); });
  ["dragleave", "drop"].forEach(function (ev) { el.addEventListener(ev, function () { el.classList.remove("soltando"); }); });
  el.addEventListener("drop", function (e) {
    var fs = Array.prototype.filter.call((e.dataTransfer && e.dataTransfer.files) || [], function (x) { return /^image\//.test(x.type); });
    if (fs.length) { e.preventDefault(); subirFotos(fs); }
  });
}

function pintaEditorFoto(f) {
  var pg = $("pg-fotos"); pg.textContent = "";
  var top = document.createElement("div"); top.className = "fe-topo";
  var volta = document.createElement("button"); volta.className = "btn peq"; volta.type = "button"; volta.textContent = "‹ Todas as fotos";
  volta.addEventListener("click", function () { S.fotoAberta = null; pintaFotos(); });
  var nome = document.createElement("input"); nome.type = "text"; nome.value = f.nome || ""; nome.setAttribute("aria-label", "Nome da foto"); nome.className = "fe-nome";
  nome.addEventListener("input", function () { f.nome = nome.value; agendaSalvar("foto", f); });
  var es0 = estadoFoto(f), bd = document.createElement("span"); bd.className = "selo selo-" + es0[1]; bd.textContent = es0[0];
  top.appendChild(volta); top.appendChild(nome); top.appendChild(bd);
  var esp = document.createElement("span"); esp.style.flex = "1"; top.appendChild(esp);
  var usar = document.createElement("button"); usar.type = "button"; usar.className = "btn cheio"; usar.textContent = "Usar no card"; usar.addEventListener("click", function () { usarFoto(f); });
  top.appendChild(usar); pg.appendChild(top);
  function atualizaSelo() { var e = estadoFoto(f); bd.className = "selo selo-" + e[1]; bd.textContent = e[0]; }

  var grade = document.createElement("div"); grade.className = "foto-editor"; pg.appendChild(grade);
  // ---- esquerda: versões + prévia ----
  var esq = document.createElement("div"); esq.className = "fe-esq"; grade.appendChild(esq);
  var vers = document.createElement("div"); vers.className = "seg-simples fe-versoes"; vers.setAttribute("role", "group"); vers.setAttribute("aria-label", "Versão da foto"); esq.appendChild(vers);
  var tela2 = document.createElement("div"); tela2.className = "fe-tela";
  var cv = document.createElement("canvas"); cv.setAttribute("aria-label", "Prévia da foto"); tela2.appendChild(cv);
  var dica = document.createElement("div"); dica.className = "fe-dica";
  var comp = document.createElement("button"); comp.type = "button"; comp.className = "btn peq"; comp.textContent = "Segure para ver o original";
  var nu = usosFoto(f), us = document.createElement("span"); us.className = "ajuda"; us.textContent = nu ? "Usada em " + nu + (nu === 1 ? " card" : " cards") : "Ainda não usada em nenhum card";
  dica.appendChild(comp); dica.appendChild(us); tela2.appendChild(dica); esq.appendChild(tela2);
  var info = document.createElement("p"); info.className = "ajuda fe-info"; esq.appendChild(info);

  var base = null, original = false, pend = 0;
  function desenha() {
    pend = 0; if (!base) return;
    var src = processa(base, original ? ajusteDe({}) : ajusteDe(f), 1100);
    cv.width = src.width; cv.height = src.height; cv.getContext("2d").drawImage(src, 0, 0);
  }
  function agenda() { if (!pend) pend = requestAnimationFrame(desenha); }
  function carrega(u) { return carregaImg(u).then(function (im) { base = im; desenha(); }).catch(function () { toast("Não consegui abrir esta foto."); }); }
  carrega(urlDe(f));
  comp.addEventListener("pointerdown", function () { original = true; carregaImg(f.url).then(function (im) { if (original) { base = im; desenha(); } }); comp.classList.add("ativo"); });
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { comp.addEventListener(ev, function () { if (original) { original = false; comp.classList.remove("ativo"); carrega(urlDe(f)); } }); });

  function pintaVersoes() {
    vers.textContent = "";
    VERSOES.forEach(function (o) {
      var ok = urlVer(f, o[0]), b = document.createElement("button"); b.type = "button"; b.textContent = o[1];
      b.setAttribute("aria-pressed", versaoDe(f) === o[0] ? "true" : "false");
      if (!ok) { b.disabled = true; b.title = "Ainda não tratada pelo Claude"; }
      else b.title = VER_DESC[o[0]];
      b.addEventListener("click", function () { f.versao = o[0]; agendaSalvar("foto", f); montaTira(); pedeRedesenho(); pintaVersoes(); atualizaSelo(); carrega(urlDe(f)); });
      vers.appendChild(b);
    });
    info.textContent = temVersoes(f) ? VER_DESC[versaoDe(f)] : (f.status === "fila" ? "Aguardando o Claude tratar esta foto. Enquanto isso, o original está em uso." : "Foto original, sem tratamento.");
  }
  pintaVersoes();

  // ---- direita: painel ----
  var dir = document.createElement("div"); dir.className = "fe-painel"; grade.appendChild(dir);
  function bloco(tit, txt) { var s = document.createElement("section"); s.className = "fe-bloco"; var h = document.createElement("h3"); h.textContent = tit; s.appendChild(h); if (txt) { var p = document.createElement("p"); p.className = "ajuda"; p.textContent = txt; s.appendChild(p); } dir.appendChild(s); return s; }
  function salvaAj() { f.ajuste = ajusteDe(f); delete ajCache[urlDe(f)]; agendaSalvar("foto", f); agenda(); montaTira(); pedeRedesenho(); atualizaSelo(); }

  // status do tratamento
  if (!temVersoes(f)) {
    var naFila = f.status === "fila";
    var bs = bloco("Tratamento", naFila ? "Esta foto está na fila. O tratamento usa o método de região da sua identidade (fundo para cinza frio, pele e lábios intactos) e gera duas versões: Base e Mediano." : "Esta foto não vai para tratamento a menos que você peça. Quando quiser, mande para a fila.");
    var lbs = document.createElement("div"); lbs.className = "linha fe-acoes";
    var bcp = document.createElement("button"); bcp.type = "button"; bcp.className = "btn peq cheio";
    if (naFila) { bcp.textContent = "Copiar pedido para o Claude"; bcp.addEventListener("click", function () { copiar(PEDIDO_TRATAR); }); }
    else { bcp.textContent = "Mandar para tratamento"; bcp.addEventListener("click", function () { mandarTratar([f]); pintaEditorFoto(f); }); }
    lbs.appendChild(bcp);
    if (naFila) { var bnf = document.createElement("button"); bnf.type = "button"; bnf.className = "btn peq suave"; bnf.textContent = "Tirar da fila"; bnf.addEventListener("click", function () { marcaFoto(f, { status: "nova" }); pintaEditorFoto(f); }); lbs.appendChild(bnf); }
    bs.appendChild(lbs);
  }
  // pasta e arquivo
  var bo = bloco("Organizar", null);
  var lpo = document.createElement("div"); lpo.className = "linha fe-acoes";
  var sP = document.createElement("select"); sP.setAttribute("aria-label", "Pasta");
  [["", "Sem pasta"]].concat(pastasFotos().map(function (p) { return [p.id, p.titulo]; })).forEach(function (o) { var op = document.createElement("option"); op.value = o[0]; op.textContent = o[1]; sP.appendChild(op); });
  sP.value = f.pasta && pastaDe(f.pasta) ? f.pasta : ""; sP.addEventListener("change", function () { marcaFoto(f, { pasta: sP.value || null }); toast("Foto movida."); });
  var bAr = document.createElement("button"); bAr.type = "button"; bAr.className = "btn peq suave"; bAr.textContent = f.arquivada ? "Desarquivar" : "Arquivar";
  bAr.addEventListener("click", function () { marcaFoto(f, { arquivada: f.arquivada ? null : true }); toast(f.arquivada ? "Foto arquivada." : "Foto desarquivada."); S.fotoAberta = null; pintaFotos(); });
  lpo.appendChild(sP); lpo.appendChild(bAr); bo.appendChild(lpo);

  // pedir alteração
  var bp = bloco("Pedir uma alteração", "Escreva ou dite o que quer mudar nesta foto.");
  var ped = document.createElement("textarea"); ped.rows = 2; ped.placeholder = "Ex.: o rosto está escuro, clareia sem estourar a pele"; ped.setAttribute("aria-label", "Pedido de alteração"); bp.appendChild(ped);
  var cps = document.createElement("div"); cps.className = "fe-chips";
  ["clarear o rosto", "tirar o tom amarelado", "fundo mais cinza", "suavizar sombras", "mais natural", "recorte mais fechado"].forEach(function (t) {
    var c = document.createElement("button"); c.type = "button"; c.className = "chip"; c.textContent = t;
    c.addEventListener("click", function () { ped.value = ped.value.trim() ? ped.value.trim().replace(/[.,;]$/, "") + ", " + t : t; ped.focus(); });
    cps.appendChild(c);
  });
  bp.appendChild(cps);
  var la = document.createElement("div"); la.className = "linha fe-acoes";
  var bTr = document.createElement("button"); bTr.type = "button"; bTr.className = "btn cheio peq"; bTr.textContent = "Pedir ao Claude";
  bTr.title = "Fica guardado na foto; eu faço no Claude Code, com recorte por região";
  var bAj = document.createElement("button"); bAj.type = "button"; bAj.className = "btn peq"; bAj.textContent = "Ajuste rápido"; bAj.disabled = !cap.sample;
  bAj.title = "O Claude olha a foto e mexe nos ajustes finos abaixo, na hora";
  la.appendChild(bTr); la.appendChild(bAj); bp.appendChild(la);
  var msg = document.createElement("p"); msg.className = "ajuda fe-msg"; bp.appendChild(msg);
  var lp = document.createElement("div"); lp.className = "fe-pedidos"; bp.appendChild(lp);
  bTr.addEventListener("click", function () {
    var t = ped.value.trim(); if (!t) { toast("Escreva ou dite o que quer mudar."); ped.focus(); return; }
    f.pedidos = f.pedidos || []; f.pedidos.unshift({ id: uid("p"), texto: t, quando: Date.now(), status: "pendente" });
    agendaSalvar("foto", f); ped.value = ""; pintaPedidos(); atualizaSelo();
    toast("Pedido guardado. No Claude Code, diga: veja os pedidos das fotos.");
  });
  function pintaPedidos() {
    lp.textContent = "";
    (f.pedidos || []).forEach(function (p) {
      var it = document.createElement("div"); it.className = "fe-pedido" + (p.status === "feito" ? " feito" : "");
      var tx = document.createElement("div"); tx.className = "tx"; tx.textContent = p.texto;
      var mt = document.createElement("div"); mt.className = "mt"; mt.textContent = (p.status === "feito" ? "feito" : "aguardando o Claude") + " · " + new Date(p.quando).toLocaleDateString("pt-BR");
      var bt = document.createElement("button"); bt.type = "button"; bt.className = "btn peq suave"; bt.textContent = p.status === "feito" ? "Excluir" : "Marcar feito";
      bt.addEventListener("click", function () {
        if (p.status === "feito") f.pedidos = f.pedidos.filter(function (x) { return x.id !== p.id; }); else p.status = "feito";
        agendaSalvar("foto", f); pintaPedidos(); atualizaSelo();
      });
      var w = document.createElement("div"); w.appendChild(tx); w.appendChild(mt); it.appendChild(w); it.appendChild(bt); lp.appendChild(it);
    });
  }
  pintaPedidos();
  bAj.addEventListener("click", async function () {
    var t = ped.value.trim(); if (!t) { toast("Escreva ou dite o que quer mudar."); ped.focus(); return; }
    bAj.disabled = true; bAj.textContent = "Olhando a foto..."; msg.textContent = "";
    try {
      var blob = await miniBlob({ url: urlDe(f) });
      var r = await cap.sample.json("Você ajusta fotos de um dentista que faz harmonização facial, para o Instagram. Identidade: tons neutros, cinzas predominando, pele natural, nada amarelado, nada exagerado.\nAjustes globais disponíveis, de -100 a 100: luz, contraste, sombras (positivo abre as sombras), realces (negativo recupera áreas claras), temp (negativo mais fria, positivo mais quente), sat (negativo mais neutra).\nValores atuais: " + JSON.stringify(ajusteDe(f)) + "\nPedido: " + t + "\nDevolva os NOVOS valores totais, moderados (em geral entre -40 e 40). Se o pedido exigir edição localizada (só o rosto, só o fundo, recorte, remover algo), faça o melhor possível com ajustes globais e marque precisaTratamento como true.\nResponda apenas JSON: {\"luz\":0,\"contraste\":0,\"sombras\":0,\"realces\":0,\"temp\":0,\"sat\":0,\"comentario\":\"frase curta em português\",\"precisaTratamento\":false}", { images: [blob], cache: false });
      var n = {}; AJ_CAMPOS.forEach(function (c) { n[c[0]] = Math.max(-100, Math.min(100, Math.round(Number(r[c[0]]) || 0))); });
      f.ajuste = n; salvaAj(); sincroniza();
      msg.textContent = (r.comentario ? limpaEmoji(String(r.comentario)) : "Ajustado.") + (r.precisaTratamento ? " Para ficar perfeito, use \"Pedir ao Claude\"." : "");
    } catch (e) { msg.textContent = "Não consegui ajustar agora. " + ((e && e.message) || ""); }
    bAj.disabled = !cap.sample; bAj.textContent = "Ajuste rápido";
  });

  // ajustes
  var ba = bloco("Ajustar", "Valem em todos os cards onde a foto aparece. Duplo clique numa barra zera.");
  var atal = document.createElement("div"); atal.className = "fe-chips";
  [["Mais clara", { luz: 12 }], ["Mais escura", { luz: -12 }], ["Menos amarelada", { temp: -12 }], ["Mais neutra", { sat: -15 }], ["Mais contraste", { contraste: 12 }]].forEach(function (o) {
    var c = document.createElement("button"); c.type = "button"; c.className = "chip"; c.textContent = o[0];
    c.addEventListener("click", function () { var n = ajusteDe(f); for (var k in o[1]) n[k] = Math.max(-100, Math.min(100, n[k] + o[1][k])); f.ajuste = n; salvaAj(); sincroniza(); });
    atal.appendChild(c);
  });
  ba.appendChild(atal);
  var barras = {}, mais = document.createElement("details"); mais.className = "fe-mais"; var sm = document.createElement("summary"); sm.textContent = "Mais ajustes"; mais.appendChild(sm);
  AJ_CAMPOS.forEach(function (c, idx) {
    var a = ajusteDe(f), w = document.createElement("div"); w.className = "fe-barra";
    var l = document.createElement("label"); l.textContent = c[1];
    var v = document.createElement("span"); v.className = "val";
    var r = document.createElement("input"); r.type = "range"; r.min = -100; r.max = 100; r.step = 1; r.value = a[c[0]]; r.setAttribute("aria-label", c[1]);
    var ext = document.createElement("div"); ext.className = "ext"; ext.innerHTML = "<span></span><span></span>"; ext.children[0].textContent = c[2]; ext.children[1].textContent = c[3];
    function txt() { var n = Number(r.value); v.textContent = n > 0 ? "+" + n : String(n); }
    r.addEventListener("input", function () { var n = ajusteDe(f); n[c[0]] = Number(r.value); f.ajuste = n; txt(); salvaAj(); });
    r.addEventListener("dblclick", function () { r.value = 0; r.dispatchEvent(new Event("input")); });
    txt(); barras[c[0]] = { r: r, txt: txt };
    var cab = document.createElement("div"); cab.className = "cab"; cab.appendChild(l); cab.appendChild(v);
    w.appendChild(cab); w.appendChild(r); w.appendChild(ext); (idx < 3 ? ba : mais).appendChild(w);
  });
  ba.appendChild(mais);
  function sincroniza() { var n = ajusteDe(f); AJ_CAMPOS.forEach(function (c) { barras[c[0]].r.value = n[c[0]]; barras[c[0]].txt(); }); }
  var z = document.createElement("button"); z.type = "button"; z.className = "btn peq suave"; z.textContent = "Zerar ajustes";
  z.addEventListener("click", function () { f.ajuste = {}; salvaAj(); sincroniza(); });
  ba.appendChild(z);

  // ações
  var bx = document.createElement("div"); bx.className = "linha fe-acoes fe-fim"; dir.appendChild(bx);
  function bt2(t, fn, cls) { var b = document.createElement("button"); b.type = "button"; b.className = "btn " + (cls || ""); b.textContent = t; b.addEventListener("click", fn); bx.appendChild(b); return b; }
  var bb = bt2("Baixar", function () { baixaFoto(f); }, "peq"); bb.disabled = !cap.downloads;
  var up = document.createElement("input"); up.type = "file"; up.accept = "image/*"; up.hidden = true; bx.appendChild(up);
  bt2("Subir versão tratada", function () { up.click(); }, "peq suave").title = "Se você mesmo tratou a foto em outro lugar, suba aqui: ela vira a versão Mediano";
  up.addEventListener("change", function () { if (up.files[0]) substituiFoto(f, up.files[0]); up.value = ""; });
  bt2("Excluir", function () { if (confirm("Excluir esta foto do banco?")) { S.fotoAberta = null; removeFoto(f); } }, "peq suave");
}
async function baixaFoto(f) {
  if (!cap.downloads) { toast("Download indisponível nesta visualização."); return; }
  try {
    var im = await carregaImg(urlDe(f)), cv = processa(im, ajusteDe(f), 6000);
    var blob = await new Promise(function (res) { cv.toBlob(res, "image/jpeg", 0.93); });
    await cap.downloads.save({ filename: (f.nome || "foto").replace(/[^\w\-]+/g, "-") + ".jpg", data: blob });
    toast("Foto salva.");
  } catch (e) { if (!e || e.code !== "declined") toast("Não foi possível salvar: " + ((e && e.message) || "erro")); }
}
async function substituiFoto(f, arq) {
  setStatus("enviando foto");
  try {
    var url, aid = null;
    if (cap.assets) { var r = await cap.assets.upload(arq); url = r.url; aid = r.id; } else url = URL.createObjectURL(arq);
    f.versoes = f.versoes || {}; f.versoes.mediano = { url: url, assetId: aid }; f.versao = "mediano"; f.status = "pronta"; f.ajuste = {};
    (f.pedidos || []).forEach(function (p) { p.status = "feito"; });
    agendaSalvar("foto", f); toast("Versão tratada aplicada em todos os cards.");
  } catch (e) { toast("Não consegui enviar: " + ((e && e.message) || "erro")); }
  setStatus("salvo"); pintaFotos(); pedeRedesenho(); montaTira();
}
async function subirFotos(arquivos, silencioso) {
  var novas = [];
  for (var i = 0; i < arquivos.length; i++) {
    var arq = arquivos[i];
    var f = { id: uid("f"), nome: arq.name.replace(/\.[^.]+$/, ""), assetId: null, url: null, status: "nova", versao: "original", criado: Date.now() };
    var dd = await dataDaFoto(arq); f.data = dd.t; f.dataOrigem = dd.origem;
    if (S.pastaFiltro && S.pastaFiltro !== "todas" && S.pastaFiltro !== "sem" && S.pastaFiltro !== "arq" && pastaDe(S.pastaFiltro)) f.pasta = S.pastaFiltro;
    try {
      if (cap.assets) { var r = await cap.assets.upload(arq); f.assetId = r.id; f.url = r.url; }
      else { f.url = URL.createObjectURL(arq); }
    } catch (e) { toast("Não consegui enviar " + arq.name + (e && e.message ? ": " + e.message : "")); continue; }
    S.fotos.unshift(f); novas.push(f); if (f.assetId) agendaSalvar("foto", f);
  }
  if (S.secao === "fotos") pintaFotos();
  if (novas.length && !silencioso) toast(novas.length === 1 ? "Foto adicionada. Marque as que quiser tratar." : novas.length + " fotos adicionadas. Marque as que quiser tratar.");
  return novas;
}
async function removeFoto(f) {
  S.fotos = S.fotos.filter(function (x) { return x.id !== f.id; });
  if (cap.assets) {
    var ids = [f.assetId].concat(Object.keys(f.versoes || {}).map(function (k) { return f.versoes[k].assetId; })).filter(Boolean);
    for (var i = 0; i < ids.length; i++) { try { await cap.assets.delete(ids[i]); } catch (e) { /* ignora */ } }
  }
  apagarRegistro("foto", f.id); pintaFotos();
}
function usarFoto(f) {
  var p = atual(), s = lamina();
  if (!p || !s) { toast("Abra um carrossel ou story primeiro."); return; }
  if (ehProc(p)) { toast("O estilo Processo não usa foto. Troque o estilo para usar fotos."); return; }
  if (!ehStory(p)) s.fundo = "foto"; var objF = { id: f.id, url: urlDe(f), zoom: 100, x: 0.5, y: 0.5 };
  if (ehADs(p, s)) s[fotoKey(slotAtivo(p, s))] = objF; else s.foto = objF;
  S.sel = "foto";
  mostraSecao(secaoDe(p), true);
  toast("Foto aplicada. Arraste para enquadrar.");
  toqueProjeto();
}
function abreSeletorFoto(modo) {
  S.selFotos = {}; pintaSeletor();
  $("sel-foto").classList.add("ativo");
}
function pintaSeletor() {
  var g = $("grade-sel"); g.textContent = "";
  if (!fotosAtivas().length) { var v = document.createElement("div"); v.className = "vazio"; v.textContent = "O banco está vazio. Use \"Subir fotos\" abaixo."; g.appendChild(v); }
  fotosAtivas().forEach(function (f) {
    var c = document.createElement("div"); c.className = "foto" + (S.selFotos[f.id] ? " escolhida" : "");
    var im = document.createElement("img"); im.src = urlDe(f); im.alt = f.nome; im.title = "Usar neste card";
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
  if (!s.comp) s.fundo = "foto"; s.foto = { id: f.id, url: urlDe(f), zoom: 100, x: 0.5, y: 0.5 };
  if (enq) {
    if (typeof enq.cx === "number") s.foto.x = Math.min(1, Math.max(0, enq.cx));
    if (typeof enq.cy === "number") s.foto.y = Math.min(1, Math.max(0, enq.cy + 0.08));
    if (enq.lado === "esq" || enq.lado === "dir") s.lado = enq.lado;
    if (POS.indexOf(enq.pos) >= 0) s.pos = enq.pos;
    if (!s.comp) { s.bx = null; s.by = null; }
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
    im.src = urlDe(f);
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
  $("sel-todas").addEventListener("click", function () { fotosAtivas().forEach(function (f) { S.selFotos[f.id] = true; }); pintaSeletor(); });
  $("sel-distribuir").addEventListener("click", async function () {
    var fs = S.fotos.filter(function (f) { return S.selFotos[f.id]; });
    $("sel-foto").classList.remove("ativo"); await distribuirFotos(fs);
  });
  $("q-foto-banco").addEventListener("click", function () { abreSeletorFoto(); });
  $("q-foto-todas").addEventListener("click", function () { abreSeletorFoto(); fotosAtivas().forEach(function (f) { S.selFotos[f.id] = true; }); pintaSeletor(); });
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
// ---------- ideia (pedido) -> roteiro pronto -> peça ----------
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function pedidos() { return S.textos.filter(function (t) { return t.tipo === "pedido"; }); }
function pedidoSel() { var l = pedidos(); return l.find(function (t) { return t.id === S.ideia.sel; }) || l[0] || null; }
var FORMATOS_IDEIA = [["auto", "O Claude decide"], ["reels", "Reels"], ["story", "Story"], ["feed", "Carrossel"]];
function miniRef(arq) {
  return new Promise(function (res, rej) {
    var u = URL.createObjectURL(arq), im = new Image();
    im.onload = function () {
      var k = Math.min(1, 768 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement("canvas");
      cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
      cv.toBlob(function (b) { b ? res(b) : rej(new Error("falha")); }, "image/jpeg", 0.82);
    };
    im.onerror = function () { URL.revokeObjectURL(u); rej(new Error("não consegui abrir a imagem")); };
    im.src = u;
  });
}
function quadrosDoVideo(arq, n) {
  return new Promise(function (res, rej) {
    var u = URL.createObjectURL(arq), v = document.createElement("video"), out = [], feito = false, i = 0;
    v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; v.src = u;
    var to = setTimeout(function () { fim(new Error("o vídeo demorou demais para abrir")); }, 45000);
    function fim(err) { if (feito) return; feito = true; clearTimeout(to); URL.revokeObjectURL(u); err ? rej(err) : res({ dur: v.duration, quadros: out }); }
    v.onerror = function () { fim(new Error("não consegui abrir o vídeo")); };
    function prox() { if (i >= n) return fim(); v.currentTime = Math.max(0, Math.min(v.duration - 0.1, v.duration * (i + 0.5) / n)); }
    v.onseeked = function () {
      var k = Math.min(1, 768 / Math.max(v.videoWidth, v.videoHeight)), cv = document.createElement("canvas");
      cv.width = Math.round(v.videoWidth * k); cv.height = Math.round(v.videoHeight * k);
      try { cv.getContext("2d").drawImage(v, 0, 0, cv.width, cv.height); } catch (e) { return fim(e); }
      cv.toBlob(function (b) { if (b) out.push(b); i++; prox(); }, "image/jpeg", 0.8);
    };
    v.onloadedmetadata = function () { if (!isFinite(v.duration) || v.duration <= 0) return fim(new Error("vídeo sem duração")); prox(); };
    v.load();
  });
}
function fmtDur(s) { s = Math.round(s || 0); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
async function adicionaVideos(arqs) {
  var I = S.ideia, lista = Array.prototype.slice.call(arqs || [], 0, Math.max(0, 2 - I.videos.length));
  if (!lista.length) { toast("Dá para usar até 2 vídeos por vez."); return; }
  for (var i = 0; i < lista.length; i++) {
    setStatus("lendo o vídeo"); toast("Lendo o vídeo. Leva alguns segundos.");
    try {
      var r = await quadrosDoVideo(lista[i], I.videos.length ? 4 : 6);
      if (!r.quadros.length) throw new Error("não consegui ler os quadros");
      I.videos.push({ id: uid("v"), nome: lista[i].name.replace(/\.[^.]+$/, ""), dur: r.dur, quadros: r.quadros, thumb: URL.createObjectURL(r.quadros[0]) });
    } catch (e) { toast("Não consegui ler " + lista[i].name + ": " + ((e && e.message) || "erro")); }
  }
  setStatus("salvo"); repintaVideos();
}
function repintaVideos() { if ($("v-editor").classList.contains("ativa")) { pintaVideoEd(S.secao); return; } if (S.secao === "ideia") pintaIdeia(); else if (S.secao === "carrosseis") pintaProjetos(); else if (S.secao === "stories") pintaProjetos(); else if (S.secao === "reels") pintaColecao("reels"); }
function escolheVideo(cb) {
  var inp = document.createElement("input"); inp.type = "file"; inp.accept = "video/*"; inp.multiple = true; inp.style.display = "none";
  inp.addEventListener("change", function () { adicionaVideos(inp.files); inp.remove(); }); document.body.appendChild(inp); inp.click();
}
function imagensDoPedido(opts) {
  var I = S.ideia, out = I.refs.map(function (r) { return r.blob; });
  var vs = opts && opts.videoId ? I.videos.filter(function (v) { return v.id === opts.videoId; }) : I.videos;
  vs.forEach(function (v) { out = out.concat(v.quadros); });
  return out.slice(0, 8);
}
function descVideos(opts) {
  var I = S.ideia, vs = opts && opts.videoId ? I.videos.filter(function (v) { return v.id === opts.videoId; }) : I.videos;
  return vs.length ? vs.map(function (v, i) { return "vídeo " + (i + 1) + " (" + fmtDur(v.dur) + ", " + v.quadros.length + " quadros em ordem cronológica)"; }).join("; ") : "";
}
// gera a peça a partir de um roteiro: carrossel, stories ou roteiro em Reels
function montaPeca(t, tipo) {
  var B = S.brief; B.tipo = tipo; B.pedidoId = t.id; if (t.legenda) B.legenda = true;
  B.base = (t.formato === "feed" ? (t.laminas || []).map(function (l) { return [l.titulo, l.subtitulo].filter(Boolean).join(". "); }).join("\n") : (t.cenas || []).map(function (c) { return c.fala; }).join("\n")) || t.titulo;
  return gerarConteudo();
}
function pintaVideoEd(sec) {
  var d = $("video-ed"); if (!d) return; var fmt = sec === "stories" ? "story" : sec === "carrosseis" ? "feed" : null;
  d.hidden = !fmt; if (!fmt) return; var c = $("video-ed-corpo"); c.textContent = ""; c.appendChild(painelVideo(fmt));
}
function painelVideo(fmt) {
  var I = S.ideia, w = el("div", "painel-video"), nome = fmt === "feed" ? "carrossel" : fmt === "story" ? "stories" : "reels";
  w.appendChild(el("b", null, "A partir de um vídeo"));
  if (!I.videos.length) {
    w.appendChild(el("span", "ajuda", "Envie um vídeo e eu gero " + (fmt === "feed" ? "um carrossel" : fmt === "story" ? "uma sequência de stories" : "um roteiro de reels") + " com ele. O vídeo fica só nesta página."));
    var bu = el("button", "btn peq", "Enviar vídeo"); bu.type = "button"; bu.addEventListener("click", function () { escolheVideo(); }); w.appendChild(bu); return w;
  }
  var sel = document.createElement("select"); sel.setAttribute("aria-label", "Vídeo");
  I.videos.forEach(function (v) { var o = document.createElement("option"); o.value = v.id; o.textContent = v.nome + " (" + fmtDur(v.dur) + ")"; sel.appendChild(o); });
  var g = el("button", "btn cheio peq", "Gerar " + nome); g.type = "button"; g.disabled = !cap.sample || I.gerando;
  g.addEventListener("click", function () { gerarDoVideo(fmt, sel.value); });
  var mais = el("button", "btn suave peq", "Outro vídeo"); mais.type = "button"; mais.addEventListener("click", function () { escolheVideo(); });
  w.appendChild(sel); w.appendChild(g); w.appendChild(mais);
  if (!cap.sample) w.appendChild(el("span", "ajuda", "O Claude não está disponível nesta visualização."));
  return w;
}
async function gerarDoVideo(fmt, videoId) {
  if (S.ideia.gerando) return;
  toast("Montando a partir do vídeo. Leva alguns segundos.");
  await criarTudo({ videoId: videoId, irPara: fmt === "feed" ? "carrosseis" : fmt === "story" ? "stories" : "reels" });
}
function pintaIdeia() {
  var pg = $("pg-ideia"); pg.textContent = ""; var I = S.ideia;
  pg.appendChild(el("h2", null, "Ideia"));
  pg.appendChild(el("p", "sub", "Mande a ideia, uma foto ou um vídeo. Eu monto o roteiro, o carrossel, os stories e o reels."));
  var box = el("div", "criar"); pg.appendChild(box);
  var f = el("div", "cartao-form"); box.appendChild(f);
  var txt = el("textarea", "grande"); txt.rows = 5; txt.value = I.texto;
  txt.placeholder = "Escreva ou dite a ideia. Ou só envie uma foto ou um vídeo.";
  txt.setAttribute("aria-label", "Sua ideia"); txt.addEventListener("input", function () { I.texto = txt.value; });
  f.appendChild(txt);
  var anexos = I.refs.length + I.videos.length;
  if (anexos) {
    var gr = el("div", "refs-grade"); f.appendChild(gr);
    I.refs.forEach(function (r) {
      var w = el("div", "ref"); var im = document.createElement("img"); im.src = r.url; im.alt = "Foto"; w.appendChild(im);
      var x = el("button", "ref-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Remover foto");
      x.addEventListener("click", function () { URL.revokeObjectURL(r.url); I.refs = I.refs.filter(function (y) { return y.id !== r.id; }); pintaIdeia(); });
      w.appendChild(x); gr.appendChild(w);
    });
    I.videos.forEach(function (v) {
      var w = el("div", "ref video"); var im = document.createElement("img"); im.src = v.thumb; im.alt = v.nome; w.appendChild(im); w.appendChild(el("span", "ref-dur", fmtDur(v.dur)));
      var x = el("button", "ref-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Remover vídeo");
      x.addEventListener("click", function () { URL.revokeObjectURL(v.thumb); I.videos = I.videos.filter(function (y) { return y.id !== v.id; }); pintaIdeia(); });
      w.appendChild(x); gr.appendChild(w);
    });
  }
  var rod = el("div", "rodape"); f.appendChild(rod);
  var inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.multiple = true; inp.style.display = "none";
  inp.addEventListener("change", async function () {
    var arqs = Array.prototype.slice.call(inp.files || [], 0, Math.max(0, 6 - I.refs.length)); inp.value = "";
    for (var i = 0; i < arqs.length; i++) { try { var b = await miniRef(arqs[i]); I.refs.push({ id: uid("r"), nome: arqs[i].name, blob: b, url: URL.createObjectURL(b) }); } catch (e) { toast("Não consegui abrir " + arqs[i].name + "."); } }
    pintaIdeia();
  });
  var bf = el("button", "btn peq", "Foto"); bf.type = "button"; bf.addEventListener("click", function () { inp.click(); });
  var bv = el("button", "btn peq", "Vídeo"); bv.type = "button"; bv.addEventListener("click", function () { escolheVideo(); });
  var gb = el("button", "btn cheio grande-btn", I.gerando ? "Montando..." : "Enviar"); gb.type = "button"; gb.disabled = I.gerando || !cap.sample;
  gb.addEventListener("click", function () { criarTudo(); });
  rod.appendChild(bf); rod.appendChild(inp); rod.appendChild(bv); rod.appendChild(botaoDitar(txt)); rod.appendChild(gb);
  rod.appendChild(el("span", "estado", !cap.sample ? "O Claude não está disponível nesta visualização." : (I.msg || "")));
  if (anexos) box.appendChild(el("p", "ajuda", "Fotos e vídeos ficam só nesta página e não são salvos. O Claude vê a imagem e alguns quadros do vídeo, mas não ouve o som."));
}
// uma ideia entra; sai o roteiro, o carrossel, os stories e o reels prontos
async function criarTudo(opts) {
  opts = opts || {}; var I = S.ideia, B = S.brief;
  if (!I.texto.trim() && !I.refs.length && !I.videos.length) { toast("Escreva, dite ou envie uma foto ou vídeo."); return; }
  if (!cap.sample || I.gerando) return;
  I.gerando = true; I.msg = "Escrevendo o roteiro..."; if (S.secao === "ideia") pintaIdeia(); setStatus("Claude escrevendo");
  var imgs = imagensDoPedido(opts), lim; try { lim = await cap.sample.limits(); } catch (e) { lim = {}; }
  var prompt = REGRAS_IDENTIDADE + "\n\nO Moisés trouxe uma ideia" + (imgs.length ? " com imagens anexadas (fotos e/ou quadros de vídeo, em ordem)" : "") + ". Use só para analisar clima, assunto e composição; não copie imagem nem marca de ninguém." + (descVideos(opts) ? " Você não ouve o som do vídeo: não invente o que é falado." : "") +
    "\nIdeia dele:\n" + (I.texto.trim() || "(sem texto: crie a partir do que aparece nas imagens)") +
    "\n\nEntregue o roteiro de um carrossel de Instagram de 5 a 8 lâminas, no tom dele, com as palavras dele sempre que possível, sem emoji, sem promessa de resultado nem antes e depois falsos. Divida em: gancho (a ideia central em 1 frase, que vira a capa), e por lâmina: titulo (minúsculas, linhas curtas separadas por \\n, **palavra** para o destaque), subtitulo (opcional, 1 a 2 linhas) e imagem (que foto ou cena entra nessa lâmina). Escreva também a legenda do post (curta, convite suave no fim)." +
    "\nResponda apenas JSON: {\"titulo\":\"\",\"gancho\":\"\",\"laminas\":[{\"titulo\":\"\",\"subtitulo\":\"\",\"imagem\":\"\"}],\"legenda\":\"\"}";
  try {
    var opc = { cache: false }; if (imgs.length && lim.images) opc.images = imgs;
    var r = await cap.sample.json(prompt, opc);
    var lm = (r.laminas || []).map(function (x) { return { titulo: limpaEmoji(x.titulo || ""), subtitulo: limpaEmoji(x.subtitulo || ""), imagem: limpaEmoji(x.imagem || "") }; });
    if (!lm.length) throw new Error("o roteiro veio vazio");
    var t = { id: uid("t"), tipo: "pedido", titulo: limpaEmoji(r.titulo || I.texto.trim().slice(0, 40) || "Nova ideia"), formato: "feed", pedido: I.texto, gancho: limpaEmoji(r.gancho || ""), cenas: [], laminas: lm, legenda: limpaEmoji(r.legenda || ""), criado: Date.now() };
    S.textos.unshift(t); agendaSalvar("texto", t); I.sel = t.id;
    I.msg = "Montando o carrossel, os stories e o reels..."; if (S.secao === "ideia") pintaIdeia(); setStatus("Claude montando");
    B.msg = ""; await montaPeca(t, "feed");
    if (B.msg) { I.gerando = false; I.msg = B.msg; if (S.secao === "ideia") pintaIdeia(); return; }
    garanteDerivados();
    I.gerando = false; I.msg = ""; I.texto = ""; I.refs.forEach(function (x) { URL.revokeObjectURL(x.url); }); I.refs = [];
    mostraSecao(opts.irPara || "criar", opts.irPara === "carrosseis" || opts.irPara === "stories" ? true : false);
    toast("Pronto: roteiro, carrossel, stories e reels.");
  } catch (e) {
    I.gerando = false; I.msg = e && e.code === "rate_limited" ? "Muitos pedidos seguidos. Espere um instante." : "Não consegui montar agora. " + ((e && e.message) || "");
    if (S.secao === "ideia") pintaIdeia(); else toast(I.msg);
  }
  setStatus("salvo");
}
function roteiroTexto(t) {
  var o = [t.titulo, ""];
  if (t.gancho) o.push("Gancho: " + t.gancho, "");
  (t.laminas || []).forEach(function (l, i) { o.push("Lâmina " + (i + 1), "Texto: " + textoCard(l), "Imagem: " + (l.imagem || ""), ""); });
  return o.join("\n").trim();
}
function textoCard(l) { return (l.titulo || "") + (l.subtitulo ? "\n\n" + l.subtitulo : ""); }
function pintaCriar() {
  var pg = $("pg-criar"); pg.textContent = ""; var t = pedidoSel();
  pg.appendChild(el("h2", null, "Roteiro"));
  if (!t) {
    pg.appendChild(el("p", "sub", "Ainda não há roteiro. Mande uma ideia na aba Ideia."));
    var ir = el("button", "btn cheio", "Ir para Ideia"); ir.type = "button"; ir.addEventListener("click", function () { mostraSecao("ideia", false); }); pg.appendChild(ir); return;
  }
  var box = el("div", "criar roteiro-pronto"); pg.appendChild(box);
  var bar = el("div", "rodape"); box.appendChild(bar);
  var lista = pedidos();
  if (lista.length > 1) {
    var sel = document.createElement("select"); sel.setAttribute("aria-label", "Roteiro"); sel.style.width = "auto"; sel.style.minWidth = "200px";
    lista.forEach(function (p) { var o = document.createElement("option"); o.value = p.id; o.textContent = p.titulo || "Sem título"; sel.appendChild(o); });
    sel.value = t.id; sel.addEventListener("change", function () { S.ideia.sel = sel.value; pintaCriar(); }); bar.appendChild(sel);
  }
  var cp = el("button", "btn peq", "Copiar"); cp.type = "button"; cp.addEventListener("click", function () { copiar(roteiroTexto(t)); });
  var novo = el("button", "btn suave peq", "Nova ideia"); novo.type = "button"; novo.addEventListener("click", function () { mostraSecao("ideia", false); });
  var ex = el("button", "btn suave peq", "Excluir"); ex.type = "button";
  ex.addEventListener("click", function () { if (!confirm("Excluir este roteiro?")) return; S.textos = S.textos.filter(function (x) { return x.id !== t.id; }); apagarRegistro("texto", t.id); S.ideia.sel = null; pintaCriar(); });
  bar.appendChild(cp); bar.appendChild(novo); bar.appendChild(ex);
  var cartao = el("div", "cartao-form"); box.appendChild(cartao);
  var ti = document.createElement("input"); ti.type = "text"; ti.className = "rot-nome"; ti.value = t.titulo || ""; ti.setAttribute("aria-label", "Título");
  ti.addEventListener("input", function () { t.titulo = ti.value; agendaSalvar("texto", t); }); cartao.appendChild(ti);
  function ajusta(a) { a.style.height = "auto"; a.style.height = Math.max(a.scrollHeight, 40) + "px"; }
  function campo(rot, valor, aoMudar, linhas) {
    var w = el("div", "rot-campo"); w.appendChild(el("label", null, rot)); var a = document.createElement("textarea"); a.rows = linhas || 2; a.value = valor || "";
    a.addEventListener("input", function () { aoMudar(a.value); ajusta(a); agendaSalvar("texto", t); }); w.appendChild(a); setTimeout(function () { ajusta(a); }, 0); return w;
  }
  cartao.appendChild(campo("Gancho", t.gancho, function (v) { t.gancho = v; }, 2));
  (t.laminas || []).forEach(function (l, i) {
    var cd = el("div", "rot-cena"); cd.appendChild(el("div", "rot-n", (i === 0 ? "Capa" : "Lâmina " + (i + 1))));
    var par = el("div", "rot-par");
    par.appendChild(campo("Texto", textoCard(l), function (v) { var k = v.indexOf("\n\n"); l.titulo = k < 0 ? v : v.slice(0, k); l.subtitulo = k < 0 ? "" : v.slice(k + 2).trim(); }, 3));
    par.appendChild(campo("Imagem", l.imagem, function (v) { l.imagem = v; }, 3));
    cd.appendChild(par); cartao.appendChild(cd);
  });
  // alterações: peça em uma frase e o Claude ajusta
  var al = el("div", "rodape pedir"); box.appendChild(al);
  var ia = document.createElement("input"); ia.type = "text"; ia.placeholder = "Quer mudar algo? Peça aqui. Ex.: deixe a capa mais curta."; ia.setAttribute("aria-label", "Pedir alteração");
  var ib = el("button", "btn cheio peq", "Pedir"); ib.type = "button"; ib.disabled = !cap.sample;
  function pedir() { var v = ia.value.trim(); if (!v) return; ia.value = ""; abreLateral("claude"); enviarChat("Sobre o roteiro \"" + t.titulo + "\" e o carrossel montado dele: " + v + "\n\nRoteiro atual:\n" + roteiroTexto(t)); }
  ib.addEventListener("click", pedir); ia.addEventListener("keydown", function (e) { if (e.key === "Enter") pedir(); });
  al.appendChild(ia); al.appendChild(botaoDitar(ia)); al.appendChild(ib);
}
async function gerarConteudo() {
  var B = S.brief;
  if (B.tipo === "reels") return gerarReels();
  if (!B.base.trim()) { toast("Escreva ou cole o seu texto primeiro."); return; }
  if (!cap.sample || B.gerando) return;
  B.gerando = true; B.msg = "O Claude está escrevendo. Leva alguns segundos."; pintaCriar(); setStatus("Claude escrevendo");
  var story = B.tipo === "story";
  var prompt = REGRAS_IDENTIDADE + "\n\nCrie um " + (story ? "conjunto de stories (1080x1920)" : "carrossel de Instagram (4:5)") + " " +
    (B.n === "auto" ? (B.modelo === "antes-depois" && !story ? "com exatamente 8 lâminas" : "com 5 a 7 lâminas") : "com exatamente " + B.n + " lâminas") + ".\nO texto abaixo é do Moisés e pode ser uma ideia curta ou um texto corrido. Use as palavras dele sempre que possível; organize, enxugue e divida em lâminas, e só complete se faltar. Texto:\n" + B.base.trim() +
    "\n\nCada lâmina tem: tipo (capa|conteudo|fechamento), fundo (escuro|claro, alternando nas de conteúdo), titulo (minúsculas, linhas curtas separadas por \\n, **palavra** para o destaque em negrito), subtitulo (opcional, 1 a 2 linhas), rel (palavra em Relationship; deixe vazio na maioria, use em no máximo uma lâmina), pos (topo|centro|baixo) e lado (esq|dir) variando entre lâminas. A capa tem assinatura true; o fechamento tem assinatura true, logo true e termina com uma pergunta suave. Nada de emoji." +
    (B.legenda ? " Escreva também a legenda do post (curta, no meu tom, sem emoji, com convite suave no fim)." : "") +
    (B.modelo === "rotina" ? " ESTILO ROTINA: cada lâmina é um momento do dia (ex.: estudando, treinando, família). titulo curtíssimo (1 a 3 palavras, ou uma frase curta), subtitulo com 2 a 4 linhas curtas separadas por \\n (cada linha vira uma tarja); rel sempre vazio; fundo alternando escuro e claro." : "") +
    (B.modelo === "processo" ? " ESTILO PROCESSO (passo a passo, ensinando): capa com a promessa (ex.: 'o processo da sua **harmonização** em 4 passos') e subtitulo curto; uma lâmina por passo com o número em negrito DENTRO do título (ex.: '**3.** o diagnóstico na **conversa**', nunca 'PASSO 3' acima); subtitulo com 2 a 3 linhas curtas (perguntas ou frases-chave, viram tarjas) ou com '**Como fazer:** ...\\n**Erro comum:** ...'; fechamento 'em qual passo você está **hoje?**' com convite para comentar o número. rel sempre vazio." : "") +
    (B.modelo === "storytelling" ? " ESTILO STORYTELLING (história pessoal, quem é): 6 lâminas em sequência: capa (rel = 'quem é', titulo = nome em duas linhas com o sobrenome em **negrito**), quem sou, de onde vim, o que me move, como trabalho, convite (titulo curtíssimo em 3 linhas, ex.: **se**\\n**você**\\n**quer**). titulo curto com palavras-chave em **negrito**; subtitulo de 1 a 3 frases curtas em primeira pessoa; rel só na capa e no máximo em mais uma lâmina (palavra ou expressão curta). Sem emoji." : "") +
    (B.modelo === "antes-depois" ? (story ? " ESTILO ANTES E DEPOIS: as lâminas de conteúdo mostram duas fotos (antes e depois); titulo curto e subtitulo de uma linha no máximo; rel vazio; sem promessa de resultado." : textoIA_AD(B.n)) : "") +
    "\nResponda apenas JSON: {\"nome\":\"nome curto do projeto\",\"laminas\":[{\"tipo\":\"capa\",\"fundo\":\"escuro\",\"titulo\":\"\",\"subtitulo\":\"\",\"rel\":\"\",\"pos\":\"baixo\",\"lado\":\"esq\",\"assinatura\":true,\"logo\":false}]" + (B.legenda ? ",\"legenda\":\"\"" : "") + "}";
  try {
    var r = await cap.sample.json(prompt, { cache: false });
    var p = criaProjetoIA({ nome: r.nome || B.base.trim().slice(0, 40), formato: B.tipo, estilo: B.estilo, modelo: B.modelo, laminas: r.laminas });
    if (B.pedidoId) { p.pedido = B.pedidoId; B.pedidoId = null; var pd = pedidoDe(p.pedido); if (pd && B.tipo === "feed") { var antigas = pd.laminas || []; pd.laminas = p.slides.map(function (x, i) { return { titulo: x.titulo || "", subtitulo: x.subtitulo || "", imagem: (antigas[i] && antigas[i].imagem) || "" }; }); agendaSalvar("texto", pd); } }
    if (B.legenda && r.legenda) {
      var t = { id: uid("t"), tipo: "legenda", titulo: "Legenda: " + p.nome, conteudo: limpaEmoji(p.pedido && pedidoDe(p.pedido) && pedidoDe(p.pedido).legenda ? pedidoDe(p.pedido).legenda : r.legenda), projeto: p.id, criado: Date.now() };
      S.textos.unshift(t); agendaSalvar("texto", t);
    }
    B.gerando = false; B.msg = "";
    toast("Pronto. Agora é só editar.");
    if (B.fotos && fotosAtivas().length) await distribuirFotos(fotosAtivas());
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
  desenhaLamina(ctx, s, p, { escala: 1, exportar: true });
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
    if (cap.downloads.saveMany) { await cap.downloads.saveMany(arqs.map(function (a) { return { filename: a.nome, data: new Blob([a.dados], { type: "image/png" }) }; })); toast("Carrossel pronto (" + arqs.length + " imagens)."); setStatus("salvo"); return; }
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
  var im = pegaImg(urlFoto(s.foto)); if (!im) { toast("Aguarde a foto carregar."); return; }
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
    nome: p.nome, formato: p.formato, estilo: p.estilo, modelo: modeloDe(p), laminaSelecionada: S.idx + 1,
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
function aplicaProjetoVivo() { if (secaoEditavel()) { montaTira(); atualizaPainel(); dimensionaTela(); redesenha(); } }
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
  if ((inp.modelo === "storytelling" || inp.modelo === "processo" || inp.modelo === "antes-depois") && p.formato === "feed") {
    p.modelo = inp.modelo; var sq = inp.modelo === "processo" ? seqProc(p.slides.length) : inp.modelo === "antes-depois" ? seqAD(p.slides.length) : seqComps(p.slides.length);
    p.slides.forEach(function (x, i) { var keep = { tipo: x.tipo, titulo: x.titulo, subtitulo: x.subtitulo, rel: x.rel }; aplicaComp(x, sq[i]); Object.assign(x, keep); x.assinatura = PRESET_COMP[sq[i]].ass; if (inp.modelo === "storytelling" && i === 0) x.rel = x.rel || "quem é"; if (inp.modelo === "processo") { x.rel = ""; x.passos = Math.max(2, p.slides.length - 2); }
      if (inp.modelo === "antes-depois") {
        if (sq[i] !== "a-autor") x.rel = "";
        if (sq[i] === "a-fala") { x.extra = x.titulo; x.nota = x.subtitulo; x.titulo = ""; x.subtitulo = ""; }
        if (sq[i] === "a-autor") { var pa = String(x.titulo || "").split("\n"); if (pa.length > 2) { x.extra = pa.slice(2).join("\n"); x.titulo = pa.slice(0, 2).join("\n"); } }
      } });
  } else if (inp.modelo === "rotina" || inp.modelo === "antes-depois") {
    p.modelo = inp.modelo;
    p.slides.forEach(function (x) {
      if (inp.modelo === "rotina") x.rel = "";
      else if (x.tipo !== "fechamento") { x.fundo = "foto"; x.slot = 1; }
    });
  }
  S.projetos.unshift(p); S.atual = p.id; S.idx = 0; S.sel = "titulo"; agendaSalvar("projeto", p);
  mostraSecao(secaoDe(p), true);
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
var dit = { btn: null, alvo: null, rec: null, ativo: false, quer: false };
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
  var ini = el.selectionStart == null ? el.value.length : el.selectionStart, fim = el.selectionEnd == null ? ini : el.selectionEnd;
  var d = { antes: el.value.slice(0, ini), depois: el.value.slice(fim), tx: "", ultimo: 0, rapidos: 0 };
  dit.quer = true;
  function escreve(tx) {
    d.tx = tx;
    var sep = d.antes && tx && !/\s$/.test(d.antes) ? " " : "", sep2 = d.depois && tx && !/^\s/.test(d.depois) ? " " : "";
    el.value = d.antes + sep + tx + sep2 + d.depois;
    var pos = (d.antes + sep + tx).length; try { el.setSelectionRange(pos, pos); } catch (e) { /* ignora */ }
    el.scrollTop = el.scrollHeight;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function visual(lig) {
    document.querySelectorAll(".btn-ditar").forEach(function (x) { x.classList.toggle("gravando", lig); if (x.lastChild && x.lastChild.nodeType === 1) x.lastChild.textContent = lig ? "Parar" : "Ditar"; });
    if (dit.btn) { dit.btn.classList.toggle("gravando", lig); dit.btn.title = lig ? "Parar o ditado" : "Ditar por voz"; }
    el.classList.toggle("ditando", lig);
  }
  function abre() {
    var r = new RecVoz(); r.lang = "pt-BR"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    d.ultimo = Date.now();
    r.onresult = function (ev) {
      // remonta tudo o que foi dito nesta escuta, a cada resultado (evita repetir palavras)
      var tx = ""; for (var i = 0; i < ev.results.length; i++) tx += " " + ev.results[i][0].transcript;
      escreve(tx.replace(/\s+/g, " ").trim());
    };
    r.onerror = function (e) {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { dit.quer = false; toast("Sem permissão para o microfone aqui. Libere o microfone no navegador ou use o microfone do teclado do celular."); }
      else if (e.error === "audio-capture") { dit.quer = false; toast("Não encontrei um microfone."); }
      else if (e.error === "network") { dit.quer = false; toast("O ditado precisa de internet."); }
    };
    r.onend = function () {
      // o navegador encerra a escuta quando você faz uma pausa: religa sozinho enquanto você não tocar em Parar
      var sep = d.antes && d.tx && !/\s$/.test(d.antes) ? " " : "";
      d.antes = d.antes + sep + d.tx; d.tx = "";
      if (dit.quer && document.body.contains(el)) {
        d.rapidos = Date.now() - d.ultimo < 700 ? d.rapidos + 1 : 0;
        if (d.rapidos < 3) { setTimeout(function () { if (!dit.quer) return; var n = abre(); try { n.start(); dit.rec = n; } catch (e) { fimDit(); } }, 120); return; }
        toast("O ditado parou. Toque em Ditar para continuar.");
      }
      fimDit();
    };
    return r;
  }
  function fimDit() { dit.quer = false; dit.ativo = false; dit.rec = null; visual(false); el.dispatchEvent(new Event("change", { bubbles: true })); }
  var r0 = abre();
  try { r0.start(); } catch (e) { toast("Não consegui ligar o microfone."); dit.quer = false; return; }
  dit.rec = r0; dit.ativo = true; visual(true);
}
function paraDitado() { dit.quer = false; if (dit.rec) { try { dit.rec.stop(); } catch (e) { /* ignora */ } } }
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
  ["carrossel sobre bico de pato", "legenda deste carrossel", "roteiro de reels", "melhora a legenda"].forEach(function (t) {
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

// recebe do banco as versões tratadas que o Claude grava (sem recarregar a página)
function ligaSyncFotos() {
  if (!cap.db || !cap.db.collection) return;
  try {
    cap.db.collection("estudio/fotos/itens").onSnapshot(function (snap) {
      if (snap.metadata && snap.metadata.hasPendingWrites) return;
      var mudou = false, chegou = false;
      snap.docs.forEach(function (d) {
        var r = d.data(); if (!r || !r.id || !r.url) return;
        var loc = S.fotos.find(function (x) { return x.id === r.id; });
        if (!loc) { S.fotos.unshift(JSON.parse(JSON.stringify(r))); mudou = true; return; }
        if (r.versoes && JSON.stringify(r.versoes) !== JSON.stringify(loc.versoes || null)) {
          var tinha = temVersoes(loc); loc.versoes = JSON.parse(JSON.stringify(r.versoes)); loc.status = r.status || "pronta";
          if (!tinha && r.versao) loc.versao = r.versao;
          mudou = true; if (!tinha) chegou = true;
        }
      });
      if (mudou) { montaTira(); pedeRedesenho(); if (S.secao === "fotos") pintaFotos(); if (chegou) toast("Fotos tratadas chegaram no banco."); }
    }, function () { /* sem tempo real: segue com o que carregou */ });
  } catch (e) { /* ignora */ }
}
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
      if (ehSecaoPeca(sec) && atual() && secaoDe(atual()) === sec) mostraSecao(sec, true);
      else mostraSecao(sec, false);
    });
  });
  document.querySelectorAll(".lateral-abas button").forEach(function (b) { b.addEventListener("click", function () { abreLateral(b.dataset.lat); }); });
  $("at-editar").addEventListener("click", function () { editaNoCard(S.sel); });
  $("at-dup").addEventListener("click", function () { duplicaTexto(); });
  ["pointerdown", "mousedown"].forEach(function (ev) { $("abas-texto").addEventListener(ev, function (e) { e.preventDefault(); e.stopPropagation(); }); });
  tela.addEventListener("pointerdown", iniciaDrag); tela.addEventListener("pointermove", moveDrag);
  tela.addEventListener("pointerup", fimDrag); tela.addEventListener("pointercancel", function (e) { fimPonto(e); drag = null; });
  tela.addEventListener("wheel", roda, { passive: false }); tela.addEventListener("keydown", teclado);
  tela.addEventListener("dblclick", function () { if (podeEditarNoCard(S.sel) || (S.sel === "bloco" && lamina() && lamina().titulo)) { editaNoCard(S.sel); return; } var campo = CAMPO_DE[S.sel]; if (campo) { abreLateral("lamina"); setTimeout(function () { $(campo).focus(); }, 30); } });
  window.addEventListener("resize", function () { if ($("v-editor").classList.contains("ativa")) { dimensionaTela(); redesenha(); } });
  $("sel-projeto").addEventListener("change", function () { S.atual = this.value; S.idx = 0; montaTira(); atualizaPainel(); dimensionaTela(); redesenha(); });
  $("nome-projeto").addEventListener("input", function () { var p = atual(); p.nome = this.value; toqueProjeto(); var o = $("sel-projeto").selectedOptions[0]; if (o) o.textContent = p.nome; });
  $("sel-estilo").addEventListener("change", function () { atual().estilo = this.value; pedeRedesenho(); toqueProjeto(); });
  $("guias").addEventListener("change", function () { S.guias = this.checked; pedeRedesenho(); });
  $("novo-projeto").addEventListener("click", function () { criaProjeto(atual() && atual().formato === "story" ? "story" : "feed", atual() ? modeloDe(atual()) : "padrao"); });
  $("dup-projeto").addEventListener("click", function () {
    var c = JSON.parse(JSON.stringify(atual())); c.id = uid("p"); c.nome += " (cópia)"; c.slides.forEach(function (s) { s.id = uid("l"); });
    S.projetos.unshift(c); S.atual = c.id; S.idx = 0; agendaSalvar("projeto", c); mostraSecao(secaoDe(c), true);
  });
  $("del-projeto").addEventListener("click", function () {
    var p = atual(); if (!p) return;
    if (S.projetos.length < 2) { toast("Mantenha ao menos um projeto."); return; }
    if (!window.confirmaExclusao) { window.confirmaExclusao = p.id; toast("Clique em Excluir de novo para confirmar."); setTimeout(function () { window.confirmaExclusao = null; }, 3500); return; }
    window.confirmaExclusao = null;
    var orig = origemDe(p); if (orig && p.peca === "stories") { orig.semStories = true; agendaSalvar("projeto", orig); }
    if (orig && p.peca === "capa-reels") { orig.semReels = true; agendaSalvar("projeto", orig); }
    S.projetos.filter(function (x) { return x.origem === p.id; }).forEach(function (x) { x.sync = false; agendaSalvar("projeto", x); });
    S.projetos = S.projetos.filter(function (x) { return x.id !== p.id; }); apagarRegistro("projeto", p.id);
    if (p.peca === "capa-reels") { S.atual = (carrosseisBase()[0] || S.projetos[0]).id; S.idx = 0; mostraSecao("reels", false); return; }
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
var NOMES_ALVO = { copia1: "Texto copiado", copia2: "Texto copiado", copia3: "Texto copiado", copia4: "Texto copiado", rot1: "Rótulo", rot2: "Rótulo", rot3: "Rótulo", bloco: "Bloco todo", titulo: "Título", rel: "Destaque", subtitulo: "Subtítulo", nota: "Nota", extra: "Texto extra", fecho: "Frase final", assinatura: "Assinatura", logo: "Logo", foto: "Foto de fundo" };
function alvoDisponivel(s, id) {
  if (id === "bloco") return !!(ultimoL && ultimoL.tem);
  if (id === "titulo") return !!(s.titulo && s.titulo.trim());
  if (id === "rel") return !!(s.rel && s.rel.trim()) && !ehRotina(atual());
  if (id === "subtitulo") return !!(s.subtitulo && s.subtitulo.trim());
  if (id === "nota") return ehComp(atual()) && !!(s.nota && s.nota.trim());
  if (id === "extra") return ehComp(atual()) && !!(s.extra && s.extra.trim());
  if (id === "fecho") return ehComp(atual()) && !!(s.fecho && s.fecho.trim());
  if (id === "assinatura") return !!s.assinatura;
  if (ehCopia(id)) return !!(s.cp && s.cp[id] && s.cp[id].txt && s.cp[id].txt.trim());
  if (ehRot(id)) return !!(ultimoL && ultimoL.rots && ultimoL.rots[id.slice(3)]);
  if (id === "logo") return !!s.logo;
  if (id === "foto") return true;
  return false;
}
function atualizaToolbar() {
  var s = lamina(), p = atual(); if (!s || !p) return;
  if (!alvoDisponivel(s, S.sel)) {
    var ordem = ["titulo", "bloco", "rel", "subtitulo", "nota", "extra", "fecho", "assinatura", "logo", "foto"];
    S.sel = ordem.filter(function (id) { return alvoDisponivel(s, id); })[0] || "titulo";
  }
  var rap = $("rapidas"); rap.dataset.alvo = S.sel;
  rap.classList.toggle("e-texto", S.sel === "bloco" || ALVOS_TEXTO.indexOf(S.sel) >= 0);
  document.querySelectorAll("[data-alvo-btn]").forEach(function (b) {
    var id = b.dataset.alvoBtn, ok = alvoDisponivel(s, id);
    if (id === "nota") b.hidden = !(ehStory(p) || ehADc(p));
    if (id === "extra" || id === "fecho") b.hidden = !ehComp(p);
    if (id === "bloco") b.hidden = ehComp(p);
    if (id === "logo") b.hidden = ehComp(p) && !ehADc(p);
    if (id === "foto") b.hidden = ehProc(p);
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
  j.hidden = !att || ehComp(p);
  var linhaBloco = $("q-pos") && $("q-pos").closest(".tg"); if (linhaBloco) linhaBloco.style.display = ehComp(p) ? "none" : "";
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
  if (fotoDe(s, atual())) sincFotoUI(s);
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
  mostraSecao("ideia", false);
  setStatus("salvo neste navegador");
  await iniciaCapacidades();
  if (S.secao === "ideia") pintaIdeia(); else if (S.secao === "criar") pintaCriar();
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
    mostraSecao(S.secao, ehSecaoPeca(S.secao));
    ligaSyncFotos();
  }
}
main();
