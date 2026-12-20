{
const ACC = "260334934836463";
const SERVERS = ["Windsor.ai", "Windsor_ai", "Windsor ai", "Windsor"];
const ADS_URL = "https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=" + ACC;
const CIDADES = [
  {n:"Assú", lat:-5.57644, lng:-36.92147}, {n:"Mossoró", lat:-5.18156, lng:-37.36129},
  {n:"Natal", lat:-5.81726, lng:-35.21781}, {n:"Patos (PB)", lat:-7.01833, lng:-37.28261}, {n:"Apodi", lat:-5.66458, lng:-37.79623}
];
const IDADES = [["18–24",18,24],["25–34",25,34],["35–44",35,44],["45–55",45,55],["25–45",25,45],["25–55",25,55]];
const SUGESTOES = ["Harmonização facial","Preenchimento labial","Botox","Estética","Beleza","Skincare","Autoestima"];
const AD_FIELDS = ["campaign","campaign_id","campaign_effective_status","campaign_objective","campaign_daily_budget","adset_name","adset_id","adset_effective_status","adset_daily_budget","ad_name","ad_id","ad_effective_status","spend","impressions","reach","frequency","clicks","link_clicks","ctr","actions_lead","actions_onsite_conversion_messaging_conversation_started_7d"];
const CAMP_FIELDS = ["campaign","campaign_id","campaign_status","campaign_effective_status","campaign_objective","campaign_daily_budget"];
const DEMO_FIELDS = ["age","gender","spend","impressions","link_clicks","actions_onsite_conversion_messaging_conversation_started_7d"];

const I = {
  pause:'<path d="M8 5v14M16 5v14"/>', play:'<path d="M7 4.5v15l12-7.5z"/>', plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>',
  more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  coin:'<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.6-.8-1.6-1.2-2.6-1.2-1.5 0-2.6.8-2.6 2s1 1.7 2.7 2 2.7.8 2.7 2-1.1 2-2.7 2c-1.1 0-2.100-.4-2.800-1.300M12 6.500v1.500M12 16v1.500"/>',
  users:'<circle cx="9" cy="9" r="3.5"/><path d="M3 20c0-3.5 3-6 6-6s6 2.5 6 6M16 5.5a3.5 3.5 0 0 1 0 7M18 14c2 .8 3 3 3 6"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7"/>', alert:'<path d="M12 8v5M12 16.500h.01M10.300 4l-8 14a2 2 0 0 0 1.700 3h16a2 2 0 0 0 1.700-3l-8-14a2 2 0 0 0-3.400 0z"/>',
  repeat:'<path d="M4 12a8 8 0 0 1 13.500-5.800L20 9M20 4v5h-5M20 12a8 8 0 0 1-13.500 5.800L4 15M4 20v-5h5"/>',
  heart:'<path d="M12 20s-7-4.500-7-10a4.200 4.200 0 0 1 7-3 4.200 4.200 0 0 1 7 3c0 5.500-7 10-7 10z"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.400-1 .9-1 1.700M12 17h.01"/>', gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>',
  moon:'<path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z"/>',
  eye:'<path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  chat:'<path d="M4 5h16v11H9l-5 4z"/>', wallet:'<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l2-3h12M16 14h2"/>',
  up:'<path d="M4 16l6-6 4 4 6-7M15 7h5v5"/>', link:'<path d="M14 5h5v5M19 5l-8 8M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4"/>',
  pin:'<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
  spark:'<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM18 16l.8 2.200L21 19l-2.200.8L18 22l-.8-2.200L15 19l2.200-.8z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.500-6.500 8-6.500s8 2.500 8 6.500"/>', grid:'<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
  list:'<path d="M5 7h14M5 12h14M5 17h9"/>', insta:'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.500"/><circle cx="16.800" cy="7.200" r=".6"/>'
};
const ic = (n, g) => `<svg class="ic${g ? " g" : ""}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

const $ = id => document.getElementById(id);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const brl = v => (v ?? 0).toLocaleString("pt-BR", {style:"currency", currency:"BRL"});
const brl0 = v => (v ?? 0).toLocaleString("pt-BR", {style:"currency", currency:"BRL", minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits:2});
const int = v => Math.round(v ?? 0).toLocaleString("pt-BR");
const pct = v => ((v ?? 0) * 100).toLocaleString("pt-BR", {maximumFractionDigits:2}) + "%";
const num = v => Number(v) || 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const limpa = s => String(s || "").replace(/^(Post do Instagram|Publicação do Instagram|Instagram post|Anúncio de Visitas ao perfil do Instagram):\s*/i, "").replace(/\s+/g, " ").trim() || "Post sem texto";
const curto = (s, n) => { const a = Array.from(s); return a.length > n ? a.slice(0, n - 1).join("").trim() + "…" : s; };

let mcp = null, sample = null, server = null;
let periodo = 30, tela = "anuncios", filtro = "ligados", busca = "", limite = 12, subPub = "menu";
let ADS = [], CAMPLIST = [], DEMO = [], AUDS = null, SNAP = null, CAMPS = [], media = {cpv:0, ctr:0, tot:{spend:0,visitas:0,msgs:0,imp:0,leads:0}};
let DEC = [], CRE = {};
const CTA = {VIEW_INSTAGRAM_PROFILE:"abre o seu perfil do Instagram", WHATSAPP_MESSAGE:"abre uma conversa no WhatsApp", INSTAGRAM_MESSAGE:"abre o Direct do Instagram", MESSAGE_PAGE:"abre uma mensagem", LEARN_MORE:"abre o seu site", SIGN_UP:"abre o seu formulário"};
const sel = {cidade:0, raio:15, idade:5, genero:"todos", interesses:[], incluir:[], salvo:null, base:""};
let achados = [];

/* ---------- interface básica ---------- */
let toastT;
function toast(msg){ const t = $("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 4500); }
function estado(msg){ $("estado").textContent = msg; }
function sheet({titulo, corpo = "", botoes = [{t:"Cancelar", v:null, c:"suave"}, {t:"Confirmar", v:true, c:"cheio"}], abrir}){
  return new Promise(res => {
    const d = $("sheet"); let val = null;
    $("sh-t").textContent = titulo; $("sh-b").innerHTML = corpo; $("sh-b").onclick = null;
    $("sh-a").innerHTML = botoes.map((b, i) => `<button class="btn ${b.c || ""}" data-i="${i}">${esc(b.t)}</button>`).join("");
    const fechar = v => { val = v; if (d.open) d.close(); };
    const fim = () => { d.removeEventListener("close", fim); res(val); };
    d.addEventListener("close", fim);
    $("sh-a").onclick = e => { const b = e.target.closest("[data-i]"); if (b) fechar(botoes[+b.dataset.i].v); };
    $("sh-x").onclick = () => fechar(null);
    d.onclick = e => { if (e.target === d) fechar(null); };
    if (!d.open) d.showModal();
    if (abrir) abrir($("sh-b"), fechar);
    $("sh-b").scrollTop = 0;
  });
}
const aviso = txt => sheet({titulo:"Não deu certo", corpo:`<p class="txt">${esc(txt)}</p>`, botoes:[{t:"Entendi", v:true, c:"cheio"}]});

/* ---------- conexão com o Windsor ---------- */
async function conectar(){
  try { mcp = await window.claude?.use?.("mcp"); } catch { mcp = null; }
  if (!mcp) return false;
  try {
    const lt = await mcp.listTools();
    const s = (lt.servers || []).find(x => (x.tools || []).some(t => t.name === "get_data") && (x.tools || []).some(t => t.name === "execute_action"));
    server = s ? s.server : null;
  } catch { server = null; }
  if (!server) server = SERVERS[0];
  return true;
}
function desembrulha(res){
  let p = res && res.payload !== undefined ? res.payload : res;
  if (p && typeof p === "object" && !Array.isArray(p) && "result" in p && Object.keys(p).length <= 2) p = p.result;
  if (typeof p === "string") { try { p = JSON.parse(p); } catch {} }
  if (p && typeof p === "object" && typeof p.result === "string" && p.status === undefined) p = p.result;
  return p;
}
function dadosDaAcao(p){
  if (p && typeof p === "object") return p.data ? p.data : p;
  const s = String(p || ""), i = s.indexOf("data:");
  if (i >= 0) { try { return JSON.parse(s.slice(i + 5).trim()); } catch {} }
  return null;
}
function textoDaAcao(p){
  if (typeof p === "string") return p.split("\n\ndata:")[0];
  if (p && typeof p === "object") return String(p.result ?? p.message ?? p.summary ?? JSON.stringify(p)).split("\n\ndata:")[0];
  return "";
}
function erroTxt(e){
  const m = String(e?.message || e || "");
  if (/paused because/i.test(m)) return "O Windsor pausou a leitura porque há mais contas conectadas do que o plano permite. Deixe só esta conta no Windsor.";
  if (/30 days/i.test(m)) return "O plano gratuito do Windsor só lê os últimos 30 dias.";
  if (e?.code === "not_granted" || e?.code === "not_in_manifest") return "A página ainda não tem permissão para usar o seu Windsor. Abra no Claude e aceite o pedido de acesso.";
  if (e?.code === "needs_reauth") return "O Windsor pede para você entrar de novo na conta.";
  const meta = m.match(/Meta API error:\s*([\s\S]*?)(?:\s*\(code\s*\d+|$)/i);
  if (meta) {
    const t = meta[1].trim();
    if (/targeting_optimization/i.test(t)) return "O Meta não aceita mais copiar esse anúncio do jeito antigo. O app agora cria o teste de outra forma. Tente de novo.";
    if (/budget|orçamento/i.test(t) && /minimum|mínimo/i.test(t)) return "O valor está abaixo do mínimo que o Meta aceita por dia. Aumente a verba.";
    if (/permission|permiss/i.test(t)) return "O Meta diz que a sua conta não tem permissão para essa mudança. Confira o acesso no Gerenciador de Negócios.";
    return "O Meta recusou: " + t.slice(0, 380);
  }
  try { const j = JSON.parse(m); return j?.error?.message || m; } catch {}
  return m.replace(/^Error calling tool '\w+':\s*/i, "").slice(0, 500) || "Não foi possível falar com o Meta agora.";
}
async function chamar(tool, input){ return desembrulha(await mcp.callTool(server, tool, input, {cache:false})); }
async function lerDados(fields, dias, extra = {}){
  const input = {connector:"facebook", accounts:[ACC], fields, date_preset:`last_${dias}d`, ...extra};
  for (let i = 0; i < 40; i++) {
    const p = await chamar("get_data", input);
    if (p && p.status === "pending") { estado(`preparando os dados… (${i + 1})`); await sleep(((p.poll_after_seconds || 20) * 1000) / 2); continue; }
    if (p && Array.isArray(p.data)) return p.data;
    if (Array.isArray(p)) return p;
    throw new Error(typeof p === "string" ? p : "Resposta inesperada do Windsor");
  }
  throw new Error("O Windsor demorou demais. Tente atualizar em alguns minutos.");
}
/* executa uma ação no Meta. Se o Meta mostrar uma prévia (gasto), pede a confirmação antes. */
let LOC = {};
try { LOC = JSON.parse(localStorage.getItem("pa-loc") || "{}"); } catch {}
function lembrar(action, p){
  const m = {pause_campaign:["c", {s:"PAUSED"}], enable_campaign:["c", {s:"ACTIVE"}], archive_campaign:["c", {s:"ARCHIVED"}], pause_adset:["j", {s:"PAUSED"}], enable_adset:["j", {s:"ACTIVE"}], archive_adset:["j", {s:"ARCHIVED"}], pause_ad:["a", {s:"PAUSED"}], enable_ad:["a", {s:"ACTIVE"}], archive_ad:["a", {s:"ARCHIVED"}]}[action];
  let k, id, v;
  if (m) { k = m[0]; id = p[{c:"campaign_id", j:"adset_id", a:"ad_id"}[k]]; v = m[1]; }
  else if (action === "set_campaign_budget") { k = "c"; id = p.campaign_id; v = {o:p.daily_budget}; }
  else if (action === "set_adset_budget") { k = "j"; id = p.adset_id; v = {o:p.daily_budget}; }
  if (!id) return;
  LOC[k + id] = {...(LOC[k + id] || {}), ...v, t:Date.now()};
  try { localStorage.setItem("pa-loc", JSON.stringify(LOC)); } catch {}
}
function aplicarLocal(){
  const lim = Date.now() - 40 * 60 * 1000, L = (k, id) => { const x = LOC[k + id]; return x && x.t > lim ? x : null; };
  for (const c of CAMPS) {
    const lc = L("c", c.id); if (lc) { if (lc.s) c.status = lc.s; if (lc.o) c.orc = lc.o; }
    for (const cj of c.cjs) {
      const lj = L("j", cj.id); if (lj) { if (lj.s) cj.status = lj.s; if (lj.o) cj.orc = lj.o; }
      for (const ad of cj.ads) { const la = L("a", ad.id); if (la && la.s) ad.status = la.s; }
    }
    recalc(c);
  }
}
let ULT_ERRO = "";
async function acao(action, params, rotulo, quieto){
  const falha = async e => { ULT_ERRO = erroTxt(e); if (!quieto) await aviso(ULT_ERRO); return null; };
  if (!mcp) { toast("Abra esta página dentro do Claude para mexer nos anúncios."); return null; }
  const base = {connector:"facebook", action, account:ACC, params};
  let p;
  toast("Enviando ao Meta…");
  try { p = await chamar("execute_action", base); } catch (e) { return falha(e); }
  const s = typeof p === "string" ? p : JSON.stringify(p);
  if (p && typeof p === "object" && !p.confirmation_token && (p.error || p.success === false || p.status === "error")) { return falha(new Error(typeof (p.error || p.message) === "string" ? (p.error || p.message) : JSON.stringify(p.error || p.message || p))); }
  if (typeof p === "string" && /^\s*(error|erro|failed|falha)\b/i.test(p)) { return falha(new Error(p)); }
  const tok = (p && typeof p === "object" && p.confirmation_token) || (s.match(/confirmation_token\\?["']?\s*[:=]\s*\\?["']?([A-Za-z0-9._~\-]{8,})/) || [])[1];
  if (tok) {
    const ok = await sheet({titulo: rotulo || "Confirme no Meta", corpo:`<p class="txt">${esc(textoDaAcao(p))}</p>`, botoes:[{t:"Cancelar", v:null, c:"suave"}, {t:"Confirmar e aplicar", v:true, c:"cheio"}]});
    if (!ok) { toast("Nada foi alterado."); return null; }
    try { p = await chamar("execute_action", {...base, confirmation_token: tok}); } catch (e) { return falha(e); }
  }
  lembrar(action, params);
  return p ?? "ok";
}

/* ---------- carregar ---------- */
async function carregarSnapshot(){
  if (SNAP) return SNAP;
  try { SNAP = await (await fetch("snapshot.json")).json(); } catch { SNAP = null; }
  return SNAP;
}
async function carregar(){
  estado("buscando no Meta…");
  $("aviso-geral").innerHTML = "";
  if (mcp) {
    try {
      const [a, c, d] = await Promise.all([
        lerDados(AD_FIELDS, periodo, {options:{include_objects_without_insights:true}}),
        lerDados(CAMP_FIELDS, 30, {options:{include_objects_without_insights:true}}),
        lerDados(DEMO_FIELDS, periodo)
      ]);
      try {
        const cr = await lerDados(["ad_id", "body", "call_to_action_type", "instagram_permalink_url", "thumbnail_url"], 30, {options:{include_objects_without_insights:true}});
        CRE = {}; for (const r of cr) if (r.ad_id) CRE[r.ad_id] = {b:r.body || "", u:r.instagram_permalink_url || "", c:r.call_to_action_type || "", t:String(r.thumbnail_url || "").replace(/&amp;/g, "&")};
      } catch { /* sem prévias: segue só com o nome */ }
      ADS = a; CAMPLIST = c; DEMO = d.map(r => ({...r, msgs: num(r.actions_onsite_conversion_messaging_conversation_started_7d)}));
      estado(`ao vivo · ${new Date().toLocaleTimeString("pt-BR", {hour:"2-digit", minute:"2-digit"})}`);
      montar(); return;
    } catch (e) { $("aviso-geral").innerHTML = `<div class="aviso ruim">${esc(erroTxt(e))} Mostrando a última foto salva.</div>`; }
  }
  const s = await carregarSnapshot();
  if (s) {
    CRE = s.criativos || {};
    ADS = s.ads; DEMO = s.demo; CAMPLIST = Object.entries(s.campsExtra || {}).map(([id, [n, st, b]]) => ({campaign_id:id, campaign:n, campaign_effective_status:st, campaign_daily_budget:b}));
    const dt = s.gerado.split("-").reverse().join("/");
    estado(`foto de ${dt}`);
    if (!mcp) $("aviso-geral").innerHTML = `<div class="aviso">Você está vendo uma foto de ${esc(dt)}. Abra no Claude para ver ao vivo e para os botões funcionarem.</div>`;
    montar();
  } else $("ola-sub").textContent = "Não consegui carregar os dados.";
}

/* ---------- modelo ---------- */
const st = s => String(s || "").toUpperCase();
function recalc(c){
  const ads = c.cjs.flatMap(x => x.ads);
  c.problema = ads.some(a => ["WITH_ISSUES", "DISAPPROVED"].includes(a.status));
  c.arquivada = c.status === "ARCHIVED" || c.status === "DELETED" || (!c.status && ads.length > 0 && ads.every(a => a.status === "ARCHIVED"));
  c.ligada = c.status === "ACTIVE";
  c.noAr = c.ligada && ads.some(a => a.status === "ACTIVE");
  c.cpv = c.visitas ? c.spend / c.visitas : null;
  c.ctr = c.imp ? c.visitas / c.imp : 0;
  return c;
}
function montar(){
  const camps = new Map(), info = new Map(CAMPLIST.map(c => [c.campaign_id, c]));
  for (const r of ADS) {
    const cid = r.campaign_id; if (!cid) continue;
    const ci = info.get(cid) || {};
    if (!camps.has(cid)) camps.set(cid, {id:cid, nome:r.campaign || ci.campaign || r.ad_name || "Anúncio",
      status: st(ci.campaign_effective_status || r.campaign_effective_status || (r.ad_effective_status === "CAMPAIGN_PAUSED" ? "PAUSED" : r.ad_effective_status === "ARCHIVED" ? "ARCHIVED" : "")),
      objetivo: ci.campaign_objective || r.campaign_objective || "", orc: ci.campaign_daily_budget ?? r.campaign_daily_budget ?? null,
      conjuntos:new Map(), spend:0, imp:0, visitas:0, msgs:0, leads:0, freqMax:0});
    const c = camps.get(cid);
    if (!c.conjuntos.has(r.adset_id)) c.conjuntos.set(r.adset_id, {id:r.adset_id, nome:r.adset_name || c.nome, status:st(r.adset_effective_status), orc:r.adset_daily_budget, ads:[]});
    const ad = {id:r.ad_id, nome:r.ad_name || c.nome, status:st(r.ad_effective_status), spend:num(r.spend), imp:num(r.impressions), visitas:num(r.link_clicks), msgs:num(r.actions_onsite_conversion_messaging_conversation_started_7d), leads:num(r.actions_lead), freq:num(r.frequency), cr:CRE[r.ad_id] || null};
    c.conjuntos.get(r.adset_id).ads.push(ad);
    c.spend += ad.spend; c.imp += ad.imp; c.visitas += ad.visitas; c.msgs += ad.msgs; c.leads += ad.leads; c.freqMax = Math.max(c.freqMax, ad.freq);
  }
  for (const ci of CAMPLIST) if (!camps.has(ci.campaign_id)) camps.set(ci.campaign_id, {id:ci.campaign_id, nome:ci.campaign || "Anúncio", status:st(ci.campaign_effective_status), objetivo:ci.campaign_objective, orc:ci.campaign_daily_budget, conjuntos:new Map(), spend:0, imp:0, visitas:0, msgs:0, leads:0, freqMax:0});
  CAMPS = [...camps.values()].map(c => { c.cjs = [...c.conjuntos.values()]; return recalc(c); });
  aplicarLocal();
  const t = CAMPS.reduce((a, c) => ({spend:a.spend + c.spend, visitas:a.visitas + c.visitas, msgs:a.msgs + c.msgs, imp:a.imp + c.imp, leads:a.leads + c.leads}), {spend:0, visitas:0, msgs:0, imp:0, leads:0});
  media = {cpv: t.visitas ? t.spend / t.visitas : 0, ctr: t.imp ? t.visitas / t.imp : 0, tot:t};
  desenhar();
}
function veredito(c){
  if (c.spend < 5) return {k:"neutra", t: c.spend > 0 ? "Poucos dados" : "Sem gasto"};
  if (!c.visitas) return {k:"ruim", t:"Sem resultado"};
  const r = c.cpv / (media.cpv || c.cpv);
  if (r <= .85) return {k:"ok", t:"Indo muito bem"};
  if (r <= 1.15) return {k:"meio", t:"Normal"};
  return {k:"ruim", t:"Caro"};
}
const cri = c => { for (const j of c.cjs) for (const a of j.ads) if (a.cr && (a.cr.b || a.cr.u)) return a.cr; return {b:"", u:"", c:"", t:""}; };
const legenda = c => (cri(c).b || limpa(c.nome)).replace(/\s+/g, " ").trim();
function breve(c){
  const cr = cri(c), t = legenda(c).replace(/^[^\p{L}\p{N}]+/u, "");
  const p = t.split(/(?<=[.!?])\s/)[0];
  const quem = CTA[cr.c] ? `Quem toca ${CTA[cr.c]}.` : "Quem toca vai para o seu perfil.";
  return {resumo: curto(p.length > 20 ? p : t, 110), quem};
}
const estadoTxt = c => c.arquivada ? "Arquivado" : c.noAr ? "No ar" : c.ligada ? "Ligado, mas parado" : "Pausado";
const orcDe = c => c.orc ?? c.cjs.find(j => j.orc)?.orc ?? null;
function desenhar(){ const y = scrollY; desenharInicio(); desenharFeed(); desenharResultados(); desenharAtalhos(); if (tela === "publicos") desenharPublicos(); scrollTo({top:y, behavior:"instant"}); }

/* ---------- INÍCIO ---------- */
function segPeriodo(id){
  $(id).innerHTML = [7, 14, 30].map(d => `<button data-a="periodo" data-d="${d}" aria-pressed="${periodo === d}">${d} dias</button>`).join("");
}
function desenharInicio(){
  const t = media.tot, conv = t.msgs + t.leads;
  $("ola-sub").textContent = `${CAMPS.filter(c => c.noAr).length} anúncio(s) no ar agora.`;
  const ativos = CAMPS.filter(c => c.noAr).sort((a, b) => b.spend - a.spend).slice(0, 14);
  $("stories").innerHTML = `<button class="st" data-a="criar"><span class="ring"><span class="in novo">${ic("plus", 1)}</span></span><small>Novo</small></button>` +
    ativos.map(c => `<button class="st" data-a="mais" data-id="${esc(c.id)}"><span class="ring ${veredito(c).k}"><span class="in">${esc(limpa(c.nome)[0]?.toLowerCase() || "p")}</span></span><small>${esc(curto(limpa(c.nome), 22))}</small></button>`).join("");
  const txConv = t.visitas ? conv / t.visitas : 0;
  let s;
  if (t.spend < 20) s = {k:"meio", i:"alert", t:"Poucos dados ainda", x:"Deixe os anúncios rodarem um pouco mais antes de decidir."};
  else if (txConv < .005) s = {k:"meio", i:"alert", t:"Visita barata, mas quase ninguém chama", x:`Cada visita custa ${brl(media.cpv)}, porém só ${int(conv)} pessoas mandaram mensagem em ${int(t.visitas)} visitas.`};
  else s = {k:"ok", i:"check", t:"Seus anúncios estão trazendo resultado", x:`${int(conv)} conversas em ${int(t.visitas)} visitas.`};
  $("saude").className = "saude " + s.k;
  $("saude").innerHTML = `<div class="bola">${ic(s.i, 1)}</div><div><b>${esc(s.t)}</b><span>${esc(s.x)}</span></div>`;
  segPeriodo("seg-periodo-i");
  $("kpis").innerHTML = [
    {i:"wallet", r:"Você investiu", v:brl(t.spend), d:`nos últimos ${periodo} dias`},
    {i:"eye", r:"Visitas ao perfil", v:int(t.visitas), d:`${pct(media.ctr)} de quem viu tocou`},
    {i:"coin", r:"Cada visita custou", v:brl(media.cpv), d:"quanto menor, melhor", dest:1},
    {i:"chat", r:"Conversas iniciadas", v:int(conv), d: conv ? `${brl(t.spend / conv)} por conversa` : "nenhuma no período"}
  ].map(n => `<div class="kpi${n.dest ? " dest" : ""}"><div class="r">${ic(n.i)}${esc(n.r)}</div><div class="v">${esc(n.v)}</div><div class="d">${esc(n.d)}</div></div>`).join("");
  gerarDecisoes();
  desenharPerfil();
}
function desenharSug(){
  const el = $("sug"); if (!el) return;
  const L = DEC.slice(0, 2);
  el.innerHTML = L.map((d, i) => `<div class="sug ${d.k}"><div><b>${esc(d.t)}</b></div><div class="sug-b"><button class="btn cheio peq" data-a="dec" data-i="${i}">${esc(d.b[0].l)}</button><button class="btn suave peq" data-a="manter" data-i="${i}">Agora não</button></div></div>`).join("");
  const t = media.tot, conv = t.msgs + t.leads;
  $("resumo-min").innerHTML = `<div><b>${esc(brl0(t.spend))}</b><span>gastos</span></div><div><b>${esc(int(t.visitas))}</b><span>visitas</span></div><div><b>${esc(media.cpv ? brl(media.cpv) : "–")}</b><span>por visita</span></div><div><b>${esc(int(conv))}</b><span>conversas</span></div>`;
  segPeriodo("seg-periodo-a");
}
function desenharPerfil(){
  const L = CAMPS.filter(c => !c.arquivada && (cri(c).b || cri(c).u)).sort((a, b) => (b.noAr - a.noAr) || (b.spend - a.spend)).slice(0, 9);
  const t = media.tot;
  $("perfil").innerHTML = `<div class="perfil"><div class="foto"><span>p</span></div><div><h2>Dr. Moisés Persin</h2><div class="u">@moisespersin · estética facial</div><div class="est"><div><b>${esc(int(CAMPS.filter(c => c.noAr).length))}</b>no ar</div><div><b>${esc(int(t.visitas))}</b>visitas</div><div><b>${esc(int(t.msgs + t.leads))}</b>conversas</div></div></div></div>
    <div class="grade">${L.map(c => { const v = veredito(c), cr = cri(c), im = cr.t ? `<img src="${esc(cr.t)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""; return `<button data-a="mais" data-id="${esc(c.id)}" aria-label="${esc(curto(legenda(c), 60))}">${im}<span class="no ${v.k}"></span><span class="t">${esc(curto(legenda(c), 80))}</span></button>`; }).join("") || `<div class="vazio" style="grid-column:1/-1">Sem posts para mostrar.</div>`}</div>
    <p class="dica" style="margin-top:8px">Os posts que você já turbinou. A bolinha mostra se está bom, normal ou caro. Toque para ver detalhes.</p>`;
}

/* decisões do dia */
function dispensados(){ try { return JSON.parse(localStorage.getItem("pa-dec") || "{}"); } catch { return {}; } }
function dispensar(id){ const d = dispensados(); d[id] = Date.now(); try { localStorage.setItem("pa-dec", JSON.stringify(d)); } catch {} }
function gerarDecisoes(){
  const L = [], disp = dispensados(), t = media.tot, conv = t.msgs + t.leads;
  const ativos = CAMPS.filter(c => c.noAr);
  for (const c of ativos.filter(c => veredito(c).k === "ruim" && c.spend >= 15).sort((a, b) => (b.cpv || 99) - (a.cpv || 99)).slice(0, 2))
    L.push({id:"caro:" + c.id, k:"ruim", t:`“${curto(limpa(c.nome), 40)}” está caro`, x: c.visitas ? `Cada visita sai ${brl(c.cpv)}, ${Math.round((c.cpv / media.cpv - 1) * 100)}% acima da sua média (${brl(media.cpv)}).` : `Gastou ${brl(c.spend)} e não trouxe visitas.`, b:[{l:"Pausar agora", fn:() => alternar(c)}]});
  const bom = ativos.filter(c => veredito(c).k === "ok" && orcDe(c)).sort((a, b) => a.cpv - b.cpv)[0];
  if (bom) { const o = orcDe(bom), n = Math.round(o * 1.2 / 100) * 100; L.push({id:"bom:" + bom.id, k:"ok", t:`“${curto(limpa(bom.nome), 40)}” está indo muito bem`, x:`Visita a ${brl(bom.cpv)}, abaixo da média. Subir de ${brl(o / 100)} para ${brl(n / 100)} por dia é seguro (+20%).`, b:[{l:`Subir para ${brl0(n / 100)}/dia`, fn:() => definirVerba(bom, n)}]}); }
  const fant = CAMPS.filter(c => c.ligada && !c.noAr && !c.arquivada && !c.problema);
  if (fant.length) L.push({id:"fant:" + fant.map(c => c.id).join(",").slice(0, 60), k:"meio", t:`${fant.length} anúncio${fant.length > 1 ? "s" : ""} ligado${fant.length > 1 ? "s" : ""} mas parado${fant.length > 1 ? "s" : ""}`, x:"A campanha está ligada, só que o anúncio dentro dela está pausado. Assim não aparece para ninguém.", b:[{l:"Ver quais são", fn:() => irPara("anuncios", "ligados")}]});
  const camp = CAMPS.filter(c => !c.noAr && !c.arquivada && veredito(c).k === "ok" && c.spend >= 10).sort((a, b) => a.cpv - b.cpv)[0];
  if (camp) L.push({id:"religa:" + camp.id, k:"ok", t:`Vale ligar de novo “${curto(limpa(camp.nome), 40)}”`, x:`Trouxe visitas a ${brl(camp.cpv)} (${int(camp.visitas)} visitas) e está parado.`, b:[{l:"Ligar de novo", fn:() => ligarComVerba(camp)}]});
  const fx = demoAgg(), tot = fx.reduce((a, f) => a + f.spend, 0), jov = fx.find(f => f.age === "18-24");
  if (jov && tot && jov.spend / tot > .2 && jov.msgs <= 1) L.push({id:"idade", k:"ruim", t:"18 a 24 anos gastam muito e quase não chamam", x:`Essa faixa levou ${Math.round(jov.spend / tot * 100)}% do dinheiro (${brl(jov.spend)}) e gerou ${jov.msgs} conversa. Quem mais chama tem de 25 a 44 anos.`, b:[{l:"Testar público 25 a 55", fn:() => { sel.idade = 5; sel.genero = "todos"; irPara("publicos", "montar"); }}]});
  if (t.visitas > 200 && t.visitas && conv / t.visitas < .01) L.push({id:"msg", k:"meio", t:"Muita visita, pouca mensagem", x:`${int(t.visitas)} visitas viraram só ${int(conv)} conversas. No Instagram, abra seu melhor post e toque em Impulsionar > Mensagens, com R$ 20 por dia por 7 dias.`, b:[{l:"Abrir meu Instagram", href:"https://www.instagram.com/moisespersin/"}]});
  const prob = CAMPS.filter(c => c.problema).length;
  if (prob) L.push({id:"prob", k:"meio", t:`${prob} anúncio${prob > 1 ? "s" : ""} com problema no Meta`, x:"Quase sempre é post recusado por regra de saúde e estética, ou post apagado do Instagram.", b:[{l:"Ver lista", fn:() => irPara("anuncios", "problema")}]});
  DEC = L.filter(d => !(disp[d.id] && Date.now() - disp[d.id] < 7 * 864e5)).slice(0, 6);
  const dic = id => ({caro:"alert", bom:"up", fant:"pause", religa:"repeat", idade:"users", msg:"chat", prob:"alert"})[String(id).split(":")[0]] || "spark";
  desenharSug();
  $("decisoes").innerHTML = DEC.length ? DEC.map((d, i) => `<div class="dec ${d.k}"><div class="ib">${ic(dic(d.id))}</div><div><div class="t">${esc(d.t)}</div><div class="x">${esc(d.x)}</div></div><div class="bt${d.b.length === 1 ? "" : " um"}">${
    d.b.map(b => b.href ? `<a class="btn cheio" href="${esc(b.href)}" target="_blank" rel="noopener">${esc(b.l)}</a>` : `<button class="btn cheio" data-a="dec" data-i="${i}">${esc(b.l)}</button>`).join("")
  }<button class="btn suave" data-a="manter" data-i="${i}">Manter</button></div></div>`).join("") : `<div class="vazio">Nada urgente hoje. Volte amanhã.</div>`;
}

/* ---------- ANÚNCIOS ---------- */
const FILTROS = [["ligados","Ligados"],["pausados","Pausados"],["problema","Problema"],["arquivados","Arquivados"]];
const noFiltro = (c, f) => f === "ligados" ? c.ligada && !c.arquivada : f === "pausados" ? !c.ligada && !c.arquivada : f === "problema" ? c.problema : c.arquivada;
function desenharFeed(){
  $("seg-filtro").innerHTML = FILTROS.map(([k, n]) => `<button data-a="filtro" data-f="${k}" aria-pressed="${filtro === k}">${n} <small>${CAMPS.filter(c => noFiltro(c, k)).length}</small></button>`).join("");
  let L = CAMPS.filter(c => noFiltro(c, filtro));
  if (busca) L = L.filter(c => c.nome.toLowerCase().includes(busca));
  L.sort((a, b) => (b.noAr - a.noAr) || (b.spend - a.spend) || a.nome.localeCompare(b.nome));
  const mostra = L.slice(0, limite);
  $("feed").innerHTML = mostra.length ? mostra.map(cartao).join("") + (L.length > limite ? `<button class="btn suave larga" data-a="vermais">Ver mais ${Math.min(12, L.length - limite)} de ${L.length - limite}</button>` : "") : `<div class="vazio">Nenhum anúncio aqui.</div>`;
}
let PEND = {};
function cartao(c){
  const v = veredito(c), o = orcDe(c), cr = cri(c), lig = c.noAr;
  const val = PEND[c.id] ?? o, mudou = PEND[c.id] != null && PEND[c.id] !== o;
  const meta = c.cpv ? `${brl(c.cpv)} por visita · ${int(c.visitas)} visitas` : c.spend ? "Nenhuma visita ainda" : "Ainda sem gasto";
  const aviso = c.problema ? `<div class="aviso-c ruim">O Meta barrou este anúncio.</div>` : c.ligada && !c.noAr && !c.arquivada ? `<div class="aviso-c">Campanha ligada, mas o post está parado.</div>` : "";
  return `<article class="lin ${v.k}">
    <div class="lin-t"><span class="selo ${v.k}">${esc(v.t)}</span><span class="lin-e">${esc(estadoTxt(c))}</span><button class="ico" data-a="mais" data-id="${esc(c.id)}" aria-label="Mais opções">${ic("more")}</button></div>
    <p class="lin-leg">${esc(curto(legenda(c), 130))}</p>
    <div class="lin-m">${esc(meta)}${cr.u ? ` · <a href="${esc(cr.u)}" target="_blank" rel="noopener">ver post</a>` : ""}</div>
    ${c.arquivada ? "" : `<div class="lin-a">
      <button class="liga ${lig ? "on" : ""}" role="switch" aria-checked="${lig}" data-a="alternar" data-id="${esc(c.id)}"><span class="trilho"></span><b>${lig ? "Ligado" : "Desligado"}</b></button>
      ${val ? `<div class="step"><button data-a="passo" data-id="${esc(c.id)}" data-d="-500" aria-label="Menos R$ 5">${ic("minus")}</button><div><b>${esc(brl0(val / 100))}</b><small>por dia</small></div><button data-a="passo" data-id="${esc(c.id)}" data-d="500" aria-label="Mais R$ 5">${ic("plus")}</button></div>` : ""}
    </div>
    ${mudou ? `<div class="lin-ap"><button class="btn cheio" data-a="aplicar" data-id="${esc(c.id)}">Aplicar ${esc(brl0(val / 100))} por dia</button><button class="btn suave" data-a="desfazer" data-id="${esc(c.id)}">Cancelar</button></div>` : ""}`}
    ${aviso}
    ${c.arquivada ? "" : `<button class="lin-l" data-a="publico" data-id="${esc(c.id)}">${ic("users")}Testar outro público</button>`}
  </article>`;
}
const achaC = id => CAMPS.find(c => c.id === id);

/* ligar e pausar */
function planoLigar(c){
  const p = [];
  if (!c.ligada) p.push({a:"enable_campaign", par:{campaign_id:c.id}, r:"Ligar o anúncio", ap:() => { c.status = "ACTIVE"; }});
  for (const cj of c.cjs) {
    if (cj.status === "PAUSED") p.push({a:"enable_adset", par:{adset_id:cj.id}, r:"Ligar o conjunto", ap:() => { cj.status = "ACTIVE"; }});
    for (const ad of cj.ads) if (ad.status === "PAUSED") p.push({a:"enable_ad", par:{ad_id:ad.id}, r:"Ligar o anúncio", ap:() => { ad.status = "ACTIVE"; }});
  }
  return p;
}
async function ligarTudo(c){
  const plano = planoLigar(c);
  if (!plano.length) { toast("Esse anúncio já está ligado."); return false; }
  for (let i = 0; i < plano.length; i++) {
    const r = await acao(plano[i].a, plano[i].par, plano.length > 1 ? `${plano[i].r} (passo ${i + 1} de ${plano.length})` : plano[i].r);
    if (r === null) { if (i) { recalc(c); desenhar(); } return false; }
    plano[i].ap();
  }
  c.cjs.forEach(cj => { if (cj.status === "PAUSED") cj.status = "ACTIVE"; });
  recalc(c); desenhar(); return true;
}
async function pausar(c){
  const r = await acao("pause_campaign", {campaign_id:c.id}, "Pausar o anúncio");
  if (r === null) return false;
  c.status = "PAUSED"; recalc(c); desenhar(); return true;
}
async function alternar(c){
  if (c.arquivada) return;
  const ok = c.noAr ? await pausar(c) : await ligarTudo(c);
  if (ok) { toast(c.noAr ? "Anúncio ligado. O Meta pode levar alguns minutos para começar." : "Anúncio pausado. Não vai gastar mais."); }
}

/* verba */
async function definirVerba(c, centavos){
  const alvoCj = c.orc ? null : c.cjs.find(j => j.orc);
  const r = alvoCj ? await acao("set_adset_budget", {adset_id:alvoCj.id, daily_budget:centavos}, "Mudar a verba por dia") : await acao("set_campaign_budget", {campaign_id:c.id, daily_budget:centavos}, "Mudar a verba por dia");
  if (r === null) return false;
  if (alvoCj) alvoCj.orc = centavos; else c.orc = centavos;
  desenhar(); toast(`Verba agora é ${brl0(centavos / 100)} por dia.`); return true;
}
async function escolherVerba(c, inicial){
  const atual = orcDe(c); if (!atual) { toast("Esse anúncio não tem verba por dia para mudar aqui."); return null; }
  const s = {v: inicial || atual}, cpv = c.cpv || media.cpv;
  const corpo = () => `<div class="grande" id="vb">${esc(brl0(s.v / 100))}<small>por dia · hoje é ${esc(brl0(atual / 100))}</small></div>
    <p id="vb-e" class="res" style="text-align:center;margin:0 0 6px"></p>
    <div class="passo t"><button class="btn" data-v="-500">− R$ 5</button><button class="btn" data-v="500">+ R$ 5</button><button class="btn" data-m="1.2">+ 20%</button></div>
    <div class="chips" style="margin-top:12px;justify-content:center">${[1000, 1500, 2000, 3000, 5000].map(v => `<button class="chip" data-p="${v}">R$ ${v / 100}</button>`).join("")}</div>`;
  const pinta = b => {
    b.querySelector("#vb").firstChild.textContent = brl0(s.v / 100);
    const dif = atual ? Math.abs(s.v / atual - 1) : 0;
    b.querySelector("#vb-e").textContent = (cpv ? `Estimativa: cerca de ${int(s.v / 100 / cpv)} visitas por dia (${brl(cpv)} por visita). ` : "") + (dif > .21 ? "Mudança grande: o Meta pode precisar reaprender. Se puder, mude aos poucos." : "");
  };
  const ok = await sheet({titulo:"Quanto gastar por dia?", corpo:corpo(), botoes:[{t:"Cancelar", v:null, c:"suave"}, {t:"Salvar verba", v:true, c:"cheio"}], abrir:b => {
    pinta(b);
    b.onclick = e => { const x = e.target.closest("button"); if (!x) return;
      if (x.dataset.v) s.v = Math.max(100, s.v + +x.dataset.v);
      if (x.dataset.m) s.v = Math.round(s.v * +x.dataset.m / 50) * 50;
      if (x.dataset.p) s.v = +x.dataset.p;
      pinta(b); };
  }});
  return ok ? s.v : null;
}
async function mudarVerba(c){ const v = await escolherVerba(c); if (v && v !== orcDe(c)) await definirVerba(c, v); else if (v) toast("É o mesmo valor de hoje."); }
async function ligarComVerba(c){
  const o = orcDe(c);
  if (o) { const v = await escolherVerba(c); if (!v) return; if (!(await ligarTudo(c))) return; if (v !== o) await definirVerba(c, v); else { toast("Anúncio ligado."); } }
  else if (await ligarTudo(c)) { toast("Anúncio ligado."); }
}

/* detalhes e mais opções */
async function mais(c){
  const v = veredito(c), o = orcDe(c);
  const lista = c.cjs.map(cj => `<div class="item"><div><b>${esc(curto(limpa(cj.nome), 60))}</b><small>Conjunto · ${esc(stAd(cj.status))}${cj.orc ? " · " + esc(brl0(cj.orc / 100)) + "/dia" : ""}</small></div>${cj.status === "ARCHIVED" ? "" : `<button class="btn peq" data-x="adset" data-id="${esc(cj.id)}" data-on="${cj.status === "ACTIVE" ? 0 : 1}">${cj.status === "ACTIVE" ? "Pausar" : "Ligar"}</button>`}</div>` +
    cj.ads.map(a => `<div class="item"><div><b>${esc(curto(limpa(a.nome), 60))}</b><small>Anúncio · ${esc(stAd(a.status))} · ${esc(brl(a.spend))} · ${esc(int(a.visitas))} visitas</small></div>${["ARCHIVED", "WITH_ISSUES", "DISAPPROVED"].includes(a.status) ? "" : `<button class="btn peq" data-x="ad" data-id="${esc(a.id)}" data-on="${a.status === "ACTIVE" ? 0 : 1}">${a.status === "ACTIVE" ? "Pausar" : "Ligar"}</button>`}</div>`).join("")).join("");
  const cr0 = cri(c);
  const corpo = (cr0.b ? `<div class="resumo" style="margin-bottom:12px"><span style="white-space:pre-wrap">${esc(curto(cr0.b, 400))}</span>${cr0.u ? `<a class="btn peq" style="margin-top:8px" href="${esc(cr0.u)}" target="_blank" rel="noopener">${ic("insta")}Ver post no Instagram</a>` : ""}</div>` : "") + `<p class="txt"><b style="color:var(--tinta)">${esc(v.t)}</b> · ${esc(estadoTxt(c))}${o ? ` · ${esc(brl0(o / 100))}/dia` : ""}\n${esc(brl(c.spend))} investidos, ${esc(int(c.visitas))} visitas${c.cpv ? ` (${esc(brl(c.cpv))} cada)` : ""}, ${esc(int(c.msgs + c.leads))} conversas.</p>
    <div style="margin-top:12px">
    ${c.arquivada ? "" : `<button class="op" data-x="alt"><span>${ic(c.noAr ? "pause" : "play", 1)}</span><div><b>${c.noAr ? "Pausar" : "Ligar"} este anúncio</b><span>${c.noAr ? "Para de gastar na hora." : "Volta a aparecer para as pessoas."}</span></div></button>
    ${o ? `<button class="op" data-x="verba"><span>${ic("coin", 1)}</span><div><b>Mudar verba por dia</b><span>Hoje: ${esc(brl0(o / 100))}. Com estimativa de visitas.</span></div></button>` : ""}
    <button class="op" data-x="publico"><span>${ic("users", 1)}</span><div><b>Testar com outro público</b><span>Copia este anúncio para outra idade, cidade ou interesse.</span></div></button>
    <button class="op" data-x="limite"><span>${ic("alert", 1)}</span><div><b>Parar quando gastar…</b><span>Um teto de segurança para o total gasto.</span></div></button>
    <button class="op" data-x="fim"><span>${ic("repeat", 1)}</span><div><b>Encerrar sozinho em alguns dias</b><span>Escolha 3, 7, 14 ou 30 dias.</span></div></button>
    <button class="op" data-x="nome"><span>${ic("list", 1)}</span><div><b>Mudar o nome</b><span>Só para você se organizar.</span></div></button>`}
    <details class="gl"><summary>Conjuntos e anúncios (${c.cjs.length})</summary>${lista || "<p>Nenhum.</p>"}</details>
    ${c.arquivada ? "" : `<button class="op" data-x="arquivar" style="margin-top:10px"><span style="color:var(--ruim)">${ic("alert", 1)}</span><div><b style="color:var(--ruim)">Arquivar</b><span>Tira da lista para sempre. Não dá para desfazer.</span></div></button>`}
    <a class="btn suave larga" href="${ADS_URL}" target="_blank" rel="noopener">Abrir no Gerenciador do Meta</a></div>`;
  let escolha = null;
  await sheet({titulo:curto(limpa(c.nome), 60), corpo, botoes:[{t:"Fechar", v:null, c:"suave"}], abrir:(b, fechar) => {
    b.onclick = e => { const x = e.target.closest("[data-x]"); if (!x) return; escolha = x.dataset; fechar(true); };
  }});
  if (!escolha) return;
  const k = escolha.x;
  if (k === "alt") return alternar(c);
  if (k === "verba") return mudarVerba(c);
  if (k === "publico") return testarCom(c);
  if (k === "limite") return limiteTotal(c);
  if (k === "fim") return encerrarEm(c);
  if (k === "nome") return renomear(c);
  if (k === "arquivar") return arquivar(c);
  if (k === "adset" || k === "ad") {
    const on = escolha.on === "1";
    const r = await acao(`${on ? "enable" : "pause"}_${k}`, {[k + "_id"]:escolha.id}, `${on ? "Ligar" : "Pausar"} ${k === "ad" ? "o anúncio" : "o conjunto"}`);
    if (r !== null) { toast(on ? "Ligado." : "Pausado."); setTimeout(carregar, 3000); }
  }
}
const stAd = s => ({ACTIVE:"no ar", PAUSED:"pausado", CAMPAIGN_PAUSED:"campanha pausada", ADSET_PAUSED:"conjunto pausado", ARCHIVED:"arquivado", WITH_ISSUES:"com problema", DISAPPROVED:"recusado", PENDING_REVIEW:"em análise", IN_PROCESS:"processando"})[s] || (s ? s.toLowerCase() : "—");
async function limiteTotal(c){
  const s = {v:null};
  const ok = await sheet({titulo:"Parar quando gastar…", corpo:`<p class="txt">O anúncio pausa sozinho quando o total gasto chegar nesse valor. Boa proteção para testes.</p><div class="chips" style="margin-top:14px">${[50, 100, 200, 300, 500].map(v => `<button class="chip" data-p="${v}" aria-pressed="false">R$ ${v}</button>`).join("")}</div>`,
    botoes:[{t:"Cancelar", v:null, c:"suave"}, {t:"Definir limite", v:true, c:"cheio"}], abrir:b => { b.onclick = e => { const x = e.target.closest("[data-p]"); if (!x) return; s.v = +x.dataset.p; b.querySelectorAll(".chip").forEach(y => y.setAttribute("aria-pressed", y === x)); }; }});
  if (!ok) return; if (!s.v) { toast("Escolha um valor."); return; }
  const r = await acao("update_campaign", {campaign_id:c.id, spend_cap:s.v * 100}, "Limite total de gasto");
  if (r !== null) toast(`Vai parar sozinho ao gastar ${brl0(s.v)}.`);
}
async function encerrarEm(c){
  const s = {d:null};
  const ok = await sheet({titulo:"Encerrar em quantos dias?", corpo:`<p class="txt">No último dia, às 23h59, o anúncio para sozinho.</p><div class="chips" style="margin-top:14px">${[3, 7, 14, 30].map(d => `<button class="chip" data-d="${d}" aria-pressed="false">${d} dias</button>`).join("")}</div>`,
    botoes:[{t:"Cancelar", v:null, c:"suave"}, {t:"Agendar", v:true, c:"cheio"}], abrir:b => { b.onclick = e => { const x = e.target.closest("[data-d]"); if (!x) return; s.d = +x.dataset.d; b.querySelectorAll(".chip").forEach(y => y.setAttribute("aria-pressed", y === x)); }; }});
  if (!ok) return; if (!s.d) { toast("Escolha os dias."); return; }
  const dt = new Date(); dt.setDate(dt.getDate() + s.d);
  const p2 = n => String(n).padStart(2, "0");
  const fim = `${dt.getFullYear()}-${p2(dt.getMonth() + 1)}-${p2(dt.getDate())}T23:59:00-0300`;
  let feito = 0;
  for (const cj of c.cjs.filter(j => j.status !== "ARCHIVED")) { if (await acao("update_adset", {adset_id:cj.id, end_time:fim}, "Programar o fim") !== null) feito++; }
  if (feito) toast(`Agendado para encerrar em ${s.d} dias.`);
}
async function renomear(c){
  let nome = limpa(c.nome);
  const ok = await sheet({titulo:"Mudar o nome", corpo:`<input class="campo" id="nn" type="text" maxlength="100" value="${esc(nome)}" aria-label="Novo nome">`, botoes:[{t:"Cancelar", v:null, c:"suave"}, {t:"Salvar", v:true, c:"cheio"}], abrir:b => { b.querySelector("#nn").oninput = e => { nome = e.target.value; }; }});
  if (!ok || !nome.trim()) return;
  const r = await acao("update_campaign", {campaign_id:c.id, name:nome.trim()}, "Mudar o nome");
  if (r !== null) { c.nome = nome.trim(); desenhar(); toast("Nome alterado."); }
}
async function arquivar(c){
  const ok = await sheet({titulo:"Arquivar este anúncio?", corpo:`<p class="txt">“${esc(curto(limpa(c.nome), 70))}” sai da lista e não pode mais ser ligado nem pausado. Isso não dá para desfazer.\n\nSe só quer parar de gastar, use Pausar.</p>`, botoes:[{t:"Cancelar", v:null, c:"suave"}, {t:"Arquivar para sempre", v:true, c:"perigo"}]});
  if (!ok) return;
  const r = await acao("archive_campaign", {campaign_id:c.id}, "Arquivar o anúncio");
  if (r !== null) { c.status = "ARCHIVED"; c.cjs.forEach(j => { j.status = "ARCHIVED"; j.ads.forEach(a => { a.status = "ARCHIVED"; }); }); recalc(c); desenhar(); toast("Arquivado."); }
}

/* ---------- Criar ---------- */
function criar(){
  let escolha = null;
  sheet({titulo:"O que você quer fazer?", corpo:`
    <button class="op" data-x="religar"><span>${ic("repeat", 1)}</span><div><b>Ligar de novo um anúncio que deu certo</b><span>Escolha entre os seus melhores posts parados.</span></div></button>
    <button class="op" data-x="testar"><span>${ic("users", 1)}</span><div><b>Testar um público novo</b><span>Outra idade, cidade ou interesse, com o post que já funciona.</span></div></button>
    <button class="op" data-x="pacientes"><span>${ic("heart", 1)}</span><div><b>Criar público com meus pacientes</b><span>Suba sua lista de contatos. É o público mais quente que existe.</span></div></button>
    <button class="op" data-x="parecidos"><span>${ic("users", 1)}</span><div><b>Criar público parecido com quem já me conhece</b><span>O Meta acha pessoas semelhantes.</span></div></button>
    <button class="op" data-x="novo"><span>${ic("insta", 1)}</span><div><b>Impulsionar um post novo</b><span>Abre o Instagram. Depois ele aparece aqui para você controlar.</span></div></button>`,
    botoes:[{t:"Fechar", v:null, c:"suave"}], abrir:(b, fechar) => { b.onclick = e => { const x = e.target.closest("[data-x]"); if (!x) return; escolha = x.dataset.x; fechar(true); }; }}).then(ok => {
    if (!ok) return;
    if (escolha === "religar") return religar();
    if (escolha === "testar") return irPara("publicos", "montar");
    if (escolha === "pacientes") return irPara("publicos", "pacientes");
    if (escolha === "parecidos") return irPara("publicos", "parecidos");
    if (escolha === "novo") return sheet({titulo:"Impulsionar um post novo", corpo:`<p class="txt">Por segurança, a criação de anúncios com post novo continua no próprio Instagram, onde você já está acostumado:\n\n1. Abra o post no seu perfil.\n2. Toque em Impulsionar.\n3. Escolha objetivo, público e verba.\n\nQuando ele estiver no ar, volte aqui: ele aparece em Anúncios, e você pausa, muda a verba e compara com os outros.</p>`, botoes:[{t:"Fechar", v:null, c:"suave"}, {t:"Abrir o Instagram", v:"ig", c:"cheio"}]}).then(v => { if (v === "ig") window.open("https://www.instagram.com/moisespersin/", "_blank", "noopener"); });
  });
}
async function religar(){
  const L = CAMPS.filter(c => !c.noAr && !c.arquivada && !c.problema && c.spend >= 10 && c.visitas).sort((a, b) => a.cpv - b.cpv).slice(0, 8);
  let alvo = null;
  if (!L.length) return aviso("Nenhum anúncio parado com resultado suficiente neste período.");
  await sheet({titulo:"Ligar de novo", corpo:`<p class="txt">Seus posts parados com a visita mais barata:</p>` + L.map(c => `<div class="item"><div><b>${esc(curto(limpa(c.nome), 60))}</b><small>${esc(brl(c.cpv))} por visita · ${esc(int(c.visitas))} visitas · ${esc(veredito(c).t)}</small></div><button class="btn cheio peq" data-id="${esc(c.id)}">Ligar</button></div>`).join(""),
    botoes:[{t:"Fechar", v:null, c:"suave"}], abrir:(b, fechar) => { b.onclick = e => { const x = e.target.closest("[data-id]"); if (!x) return; alvo = achaC(x.dataset.id); fechar(true); }; }});
  if (alvo) await ligarComVerba(alvo);
}

/* ---------- PÚBLICOS ---------- */
const SUBS = [["menu","Início","grid"],["meus","Meus públicos","heart"],["parecidos","Parecidos","users"],["montar","Montar e testar","spark"],["pacientes","Meus pacientes","user"]];
function descPub(a){
  const t = a.targeting || {}, p = [];
  if (a.description) p.push(String(a.description));
  const g = t.geo_locations || {}, lugares = [...(g.cities || []).map(x => x.name), ...(g.regions || []).map(x => x.name), ...(g.countries || [])].filter(Boolean);
  if ((g.custom_locations || []).length) p.push(`${g.custom_locations.length} área(s) no mapa`);
  if (lugares.length) p.push(lugares.slice(0, 3).join(", "));
  if (t.age_min || t.age_max) p.push(`${t.age_min || 18} a ${t.age_max || "65+"} anos`);
  if (t.genders?.length === 1) p.push(t.genders[0] === 1 ? "só homens" : "só mulheres");
  const ints = (t.flexible_spec || []).flatMap(f => Object.values(f).flat()).map(x => x.name).filter(Boolean);
  if (ints.length) p.push("interesse: " + ints.slice(0, 3).join(", "));
  if (!p.length) p.push(a.type === "custom" ? "Pessoas que já interagiram com você" : a.type === "lookalike" ? "Pessoas parecidas com quem já te conhece" : "");
  return p.filter(Boolean).join(" · ");
}
function tempPub(a){ if (a.type === "lookalike" || String(a.subtype).toUpperCase() === "LOOKALIKE") return "morno"; return a.type === "custom" ? "quente" : "frio"; }
function avaliar(a){
  const lo = a.approximate_count_lower_bound, hi = a.approximate_count_upper_bound, ds = a.delivery_status?.code, os = a.operation_status?.code, t = tempPub(a);
  const tam = lo > 0 ? (lo === hi ? `${int(lo)} pessoas` : `${int(lo)} a ${int(hi)} pessoas`) : "tamanho indisponível";
  if (os === 433) return {k:"ruim", tam, s:"Falhou ao ser criado", o:"Pode ignorar. Crie um novo em Parecidos."};
  if (os === 450) return {k:"meio", tam, s:"Parado (desatualizado)", o: t === "quente" ? "Use num teste para o Meta voltar a atualizar." : "Use num teste para reativar."};
  if (ds === 300) return {k:"meio", tam:"menos de 1.000 pessoas", s:"Pequeno para anunciar sozinho", o:"Junte com outros públicos ou use como base de um parecido."};
  if (t === "frio") {
    const g = a.targeting?.geo_locations || {}, local = (g.custom_locations || []).length || (g.cities || []).length;
    if (!local && lo > 2e6) return {k:"ruim", tam, s:"Grande demais para clínica", o:"Mira estados inteiros. Prefira cidade com raio de 10 a 20 km."};
    if (lo > 0 && lo < 10000) return {k:"meio", tam, s:"Pequeno", o:"Aumente o raio para o Meta ter espaço."};
    return {k:"ok", tam, s:"Bom para anunciar", o:"Tamanho saudável."};
  }
  return {k:"ok", tam, s:"Pronto para usar", o:"Use em anúncios para quem já te conhece."};
}
async function carregarPublicos(){
  if (!mcp) { AUDS = []; desenharPublicos(); return; }
  try { const d = dadosDaAcao(await chamar("execute_action", {connector:"facebook", action:"list_audiences", account:ACC, params:{}})); AUDS = (d && d.audiences) || []; }
  catch (e) { AUDS = []; toast(erroTxt(e)); }
  desenharPublicos();
}
function desenharPublicos(){
  $("sub-pub").innerHTML = SUBS.map(([k, n, i]) => `<button data-a="sub" data-k="${k}" aria-pressed="${subPub === k}">${ic(i)}${n}</button>`).join("");
  const b = $("pub-corpo");
  if (AUDS === null) { b.innerHTML = `<p class="carregando">Buscando seus públicos no Meta…</p>`; carregarPublicos(); return; }
  $("sub-pub").hidden = subPub === "menu";
  b.innerHTML = subPub === "menu" ? htmlMenuPub() : subPub === "meus" ? htmlMeus() : subPub === "parecidos" ? htmlParecidos() : subPub === "montar" ? htmlMontar() : htmlPacientes();
  if (subPub === "montar") atualizarResumo();
}
function htmlMenuPub(){
  const T = [["montar", "spark", "Testar um público novo", "Escolha cidade e idade e eu crio o teste."], ["parecidos", "users", "Público parecido", "Gente parecida com quem já te conhece."], ["pacientes", "heart", "Lista de pacientes", "Anuncie só para quem já é seu paciente."], ["meus", "grid", "Ver meus públicos", "O que você já tem criado."]];
  return `<div class="atalhos grande-a">${T.map(([k, i, t, x]) => `<button class="atalho" data-a="sub" data-k="${k}"><span class="ib">${ic(i)}</span><b>${esc(t)}</b><small>${esc(x)}</small></button>`).join("")}</div>`;
}
function htmlMeus(){
  if (!AUDS.length) return `<div class="vazio">${mcp ? "Nenhum público encontrado." : "Abra no Claude para ver seus públicos."}</div>`;
  const G = {quente:[], morno:[], frio:[]}; for (const a of AUDS) G[tempPub(a)].push(a);
  const cfg = {quente:["Quentes", "já te conhecem (visitaram seu perfil, interagiram)"], morno:["Parecidos", "pessoas semelhantes a quem te conhece"], frio:["Por região e interesse", "escolhidos por cidade, idade e gostos"]};
  return `<div class="aviso">O Meta não deixa criar por aqui o público novo de “quem visitou meu perfil”. Os seus já existem. Quando ficam “parados”, é só usar num teste que voltam a atualizar.</div>` +
    Object.entries(G).map(([k, L]) => `<div class="cartao"><h3>${cfg[k][0]} (${L.length})</h3><p class="mini">${cfg[k][1]}</p>${L.length ? L.slice(0, k === "frio" ? 8 : 20).map(a => { const v = avaliar(a); return `<div class="pub"><span class="bola ${v.k}"></span><div><b>${esc(a.name)}</b><div class="m"><span class="nota ${v.k}">${esc(v.s)}</span> ${esc(v.tam)}${a.retention_days ? " · " + esc(a.retention_days) + " dias" : ""}</div><div class="m d">${esc(descPub(a))}</div><div class="m">${esc(v.o)}</div>
      <div class="bt">${k === "quente" ? `<button class="btn peq cheio" data-a="usar" data-id="${esc(a.id)}">Usar num teste</button><button class="btn peq" data-a="parecido-de" data-id="${esc(a.id)}">Criar parecido</button>` : k === "morno" ? `<button class="btn peq cheio" data-a="usar" data-id="${esc(a.id)}">Usar num teste</button>` : `<button class="btn peq cheio" data-a="salvo" data-id="${esc(a.id)}">Usar num teste</button>`}</div></div></div>`; }).join("") + (k === "frio" && L.length > 8 ? `<p class="dica" style="margin-top:8px">+ ${L.length - 8} públicos salvos antigos.</p>` : "") : `<div class="vazio">Nenhum ainda.</div>`}</div>`).join("");
}
function htmlParecidos(){
  const bases = AUDS.filter(a => a.type === "custom"), existentes = AUDS.filter(a => a.type === "lookalike");
  return `<div class="cartao"><h3>Criar um público parecido</h3><p class="mini">O Meta procura pessoas parecidas com um público seu. Quanto menor a porcentagem, mais parecido (e menor o público).</p>
    <div class="grupo"><span class="rot">1. Parecido com quem?</span><div class="chips" id="lk-bases">${bases.length ? bases.map(a => `<button class="chip" data-a="lk-base" data-id="${esc(a.id)}" aria-pressed="${sel.lkBase === a.id}">${esc(a.name)}</button>`).join("") : `<span class="dica">Nenhum público quente encontrado.</span>`}</div></div>
    <div class="grupo"><span class="rot">2. Quão parecido?</span><div class="chips">${[1, 2, 3, 5].map(n => `<button class="chip" data-a="lk-tam" data-n="${n}" aria-pressed="${(sel.lkTam || 1) === n}">${n}%${n === 1 ? " <small>(mais parecido)</small>" : ""}</button>`).join("")}</div><span class="aj">Para clínica local, 1% a 3% funcionam bem. Depois você limita pela cidade.</span></div>
    <button class="btn cheio larga" data-a="lk-criar">Criar público parecido</button><p class="res" id="lk-res"></p></div>
    <div class="cartao"><h3>Os que você já tem (${existentes.length})</h3>${existentes.length ? existentes.map(a => { const v = avaliar(a); return `<div class="pub"><span class="bola ${v.k}"></span><div><b>${esc(a.name)}</b><div class="m"><span class="nota ${v.k}">${esc(v.s)}</span></div><div class="m d">${esc(descPub(a))}</div><div class="m">${esc(v.o)}</div></div></div>`; }).join("") : `<div class="vazio">Nenhum ainda.</div>`}</div>`;
}
function htmlMontar(){
  const usaveis = AUDS.filter(a => a.type === "custom" || a.type === "lookalike"), salvos = AUDS.filter(a => a.type === "saved");
  const bases = CAMPS.filter(c => !c.arquivada && c.cjs.length).sort((a, b) => (a.cpv || 99) - (b.cpv || 99)).slice(0, 25);
  if (!sel.base || !CAMPS.some(c => c.cjs.some(j => j.id === sel.base))) sel.base = bases[0]?.cjs[0]?.id || "";
  return `<div class="cartao"><h3>1. Onde</h3><div class="grupo"><div class="chips">${CIDADES.map((c, i) => `<button class="chip" data-a="cidade" data-i="${i}" aria-pressed="${sel.cidade === i}">${esc(c.n)}</button>`).join("")}</div></div>
      <div class="grupo"><span class="rot">Raio em volta</span><div class="chips">${[5, 10, 15, 25, 40].map(r => `<button class="chip" data-a="raio" data-r="${r}" aria-pressed="${sel.raio === r}">${r} km</button>`).join("")}</div></div></div>
    <div class="cartao"><h3>2. Quem</h3><div class="grupo"><span class="rot">Idade</span><div class="chips">${IDADES.map((x, i) => `<button class="chip" data-a="idade" data-i="${i}" aria-pressed="${sel.idade === i}">${x[0]}</button>`).join("")}</div></div>
      <div class="grupo"><span class="rot">Gênero</span><div class="chips">${[["todos", "Todos"], ["2", "Mulheres"], ["1", "Homens"]].map(([k, n]) => `<button class="chip" data-a="genero" data-g="${k}" aria-pressed="${sel.genero === k}">${n}</button>`).join("")}</div></div></div>
    <div class="cartao"><h3>3. Quem já me conhece <small style="font-weight:600;color:var(--tinta-3)">(opcional)</small></h3><p class="mini">Toque para incluir. Funciona melhor com mais de um.</p><div class="chips">${usaveis.length ? usaveis.map(a => `<button class="chip" data-a="incluir" data-id="${esc(a.id)}" aria-pressed="${sel.incluir.includes(a.id)}">${esc(a.name)}</button>`).join("") : `<span class="dica">Nenhum público quente ainda.</span>`}</div>
      ${salvos.length ? `<div class="grupo" style="margin-top:14px"><span class="rot">Ou use um público salvo seu</span><select class="campo" id="mt-salvo" aria-label="Público salvo"><option value="">Nenhum</option>${salvos.map(a => `<option value="${esc(a.id)}" ${sel.salvo?.id === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("")}</select><span class="aj">Se escolher um, ele substitui cidade, idade e gênero acima.</span></div>` : ""}</div>
    <div class="cartao"><h3>4. Interesses <small style="font-weight:600;color:var(--tinta-3)">(opcional)</small></h3><p class="mini">Toque para o Meta achar e adicionar. Sem interesse, o anúncio fica aberto na região, o que costuma funcionar bem.</p>
      <div class="chips">${SUGESTOES.map(s => `<button class="chip" data-a="interesse" data-q="${esc(s)}">+ ${esc(s)}</button>`).join("")}</div>
      <div id="mt-ints" class="chips" style="margin-top:12px">${sel.interesses.map(o => `<button class="chip" data-a="tira" data-id="${esc(o.id)}" aria-pressed="true">${esc(o.name)} ✕</button>`).join("")}</div>
      <details class="gl" style="margin-top:12px"><summary>Buscar por concorrente ou marca</summary><p>O Meta não deixa mirar nos seguidores de um perfil. Mas acha os interesses ligados a marcas e temas parecidos.</p>
        <input class="campo" id="cc-nomes" type="text" placeholder="ex.: Restylane, Juvéderm, nome de clínica" style="margin:8px 0"><div class="passo"><button class="btn" data-a="cc-buscar">Buscar no Meta</button><button class="btn" data-a="cc-ia">Sugerir com o Claude</button></div><p class="res" id="cc-res"></p><div class="chips" id="cc-chips" style="margin-top:10px">${chipsAchados()}</div></details></div>
    <div class="cartao"><h3>5. Testar</h3><div class="resumo" id="mt-resumo"></div>
      <div class="grupo"><span class="rot">Copiar o anúncio de</span><select class="campo" id="mt-base" aria-label="Anúncio base">${bases.map(c => `<option value="${esc(c.cjs[0].id)}" ${sel.base === c.cjs[0].id ? "selected" : ""}>${esc(curto(limpa(c.nome), 54))}${c.cpv ? ` · ${esc(brl(c.cpv))}/visita` : ""}</option>`).join("")}</select><span class="aj">Usa o mesmo post. Só o público muda.</span></div>
      <button class="btn cheio larga" data-a="testar">Criar teste com este público</button><p class="res" id="mt-res"></p></div>`;
}
function chipsAchados(){
  return achados.map(o => `<button class="chip" data-a="ach" data-id="${esc(o.id)}" aria-pressed="${sel.interesses.some(i => i.id === o.id)}">${esc(o.name)} <small>${esc(tipoNome(o.type))}</small></button>`).join("");
}
const tipoNome = t => ({interests:"interesse", behaviors:"comportamento", work_positions:"cargo", work_employers:"empresa", education_majors:"curso", life_events:"momento de vida"})[t] || t || "";
function targeting(){
  if (sel.salvo?.targeting) { const t = {...sel.salvo.targeting}; if (sel.incluir.length) t.custom_audiences = sel.incluir.map(id => ({id})); return t; }
  const c = CIDADES[sel.cidade], [, imin, imax] = IDADES[sel.idade];
  const t = {geo_locations:{custom_locations:[{latitude:c.lat, longitude:c.lng, radius:sel.raio, distance_unit:"kilometer"}], location_types:["home", "recent"]}, age_min:imin, age_max:imax, targeting_automation:{advantage_audience:0}};
  if (sel.genero !== "todos") t.genders = [+sel.genero];
  if (sel.interesses.length) { const g = {}; for (const i of sel.interesses) (g[i.type || "interests"] ||= []).push({id:i.id, name:i.name}); t.flexible_spec = [g]; }
  if (sel.incluir.length) t.custom_audiences = sel.incluir.map(id => ({id}));
  return t;
}
function resumoTxt(){
  const c = CIDADES[sel.cidade], i = IDADES[sel.idade], inc = (AUDS || []).filter(a => sel.incluir.includes(a.id)).map(a => a.name);
  if (sel.salvo) return [`Público salvo: ${sel.salvo.name}`, `Seus públicos: ${inc.length ? inc.join(", ") : "nenhum"}`];
  return [`Onde: ${c.n}, ${sel.raio} km`, `Quem: ${sel.genero === "todos" ? "homens e mulheres" : sel.genero === "2" ? "mulheres" : "homens"}, ${i[0].replace("–", " a ")} anos`, `Seus públicos: ${inc.length ? inc.join(", ") : "nenhum"}`, `Interesses: ${sel.interesses.length ? sel.interesses.map(x => x.name).join(", ") : "nenhum (aberto)"}`];
}
function atualizarResumo(){ const r = $("mt-resumo"); if (r) r.innerHTML = resumoTxt().map(l => { const [a, ...b] = l.split(": "); return `<span><b>${esc(a)}:</b> ${esc(b.join(": "))}</span>`; }).join(""); const ci = $("mt-ints"); if (ci) ci.innerHTML = sel.interesses.map(o => `<button class="chip" data-a="tira" data-id="${esc(o.id)}" aria-pressed="true">${esc(o.name)} ✕</button>`).join(""); const cc = $("cc-chips"); if (cc) cc.innerHTML = chipsAchados(); }
async function buscarTermo(q){
  const p = await chamar("execute_action", {connector:"facebook", action:"search_targeting", account:ACC, params:{query:q}});
  let d = dadosDaAcao(p); if (d && !Array.isArray(d)) d = d.results || d.options || d.data || [];
  return Array.isArray(d) ? d : [];
}
async function addInteresse(q, b){
  if (!mcp) { toast("Abra no Claude para buscar no Meta."); return; }
  b.disabled = true;
  try { const r = await buscarTermo(q); const o = r[0]; if (!o) { toast("O Meta não achou esse interesse."); } else if (!sel.interesses.some(i => i.id === o.id)) { sel.interesses.push({id:o.id, name:o.name, type:o.type || "interests"}); toast(`Adicionado: ${o.name}`); } }
  catch (e) { toast(erroTxt(e)); }
  b.disabled = false; atualizarResumo();
}
async function buscarTermos(termos){
  const res = $("cc-res"); if (!mcp) { toast("Abra no Claude para buscar no Meta."); return; }
  res.textContent = `Buscando ${termos.length} termo(s)…`;
  const novos = [];
  for (const q of termos) { try { for (const o of (await buscarTermo(q)).slice(0, 5)) if (o?.id && !novos.concat(achados).some(x => x.id === o.id)) novos.push(o); } catch (e) { res.textContent = erroTxt(e); } }
  achados = novos.concat(achados).slice(0, 40);
  res.textContent = achados.length ? "Toque para usar. Confira se o nome faz sentido: sem resultado, o Meta sugere temas genéricos." : "Nada encontrado. Tente o nome da marca ou um tema.";
  atualizarResumo();
}
async function criarParecido(){
  if (!sel.lkBase) { toast("Escolha o público base (passo 1)."); return; }
  const base = AUDS.find(a => a.id === sel.lkBase), n = sel.lkTam || 1, nome = `Parecido ${n}% · ${base.name}`.slice(0, 80);
  const ok = await sheet({titulo:"Criar público parecido", corpo:`<p class="txt">${esc(nome)}\nBase: ${esc(base.name)}\nPaís: Brasil, ${n}%.\n\nNão gasta nada. O Meta leva de algumas horas até 1 dia para preencher.${base.operation_status?.code === 450 ? "\n\nAtenção: esse público base está parado e pode ser pequeno. Se o Meta recusar, use ele num teste primeiro e tente de novo depois." : ""}</p>`, botoes:[{t:"Cancelar", v:null, c:"suave"}, {t:"Criar", v:true, c:"cheio"}]});
  if (!ok) return;
  $("lk-res").textContent = "Criando…";
  const r = await acao("create_lookalike_audience", {name:nome, source_audience_id:base.id, country_code:"BR", ratio:n}, "Criar público parecido");
  $("lk-res").textContent = r === null ? "" : (textoDaAcao(r) || "Criado.");
  if (r !== null) { toast("Público parecido criado."); AUDS = null; desenharPublicos(); }
}
function htmlPacientes(){
  return `<div class="cartao"><h3>Público com os meus pacientes</h3><p class="mini">O público mais quente que existe: gente que já conhece você. Cole os contatos e o Meta encontra essas pessoas no Instagram e no Facebook.</p>
    <div class="grupo"><span class="rot">Nome do público</span><input class="campo" id="pc-nome" type="text" value="Pacientes e contatos" maxlength="80"></div>
    <div class="grupo"><span class="rot">Telefones e e-mails</span><textarea class="campo" id="pc-lista" placeholder="Um por linha, ou separados por vírgula.&#10;(84) 99999-1234&#10;maria@email.com"></textarea><span class="aj" id="pc-cont">Cole ou digite. Telefones com DDD funcionam sem o +55.</span></div>
    <label class="item" style="grid-template-columns:auto minmax(0,1fr);gap:12px;border:0;cursor:pointer"><input type="checkbox" id="pc-ok" style="width:22px;height:22px"><span style="font-size:14px;color:var(--tinta-2)">Tenho autorização dessas pessoas para receber comunicação (LGPD).</span></label>
    <button class="btn cheio larga" data-a="pc-criar">Criar público de pacientes</button><p class="res" id="pc-res"></p></div>
    <div class="cartao"><h3>Como funciona</h3><p class="mini" style="margin:0">Os contatos são embaralhados no seu navegador antes de irem ao Meta (ele só recebe a versão criptografada). Em até 24 horas o Meta mostra quantas pessoas encontrou. Depois use em Montar e testar, ou crie um público parecido com ele.</p></div>`;
}
function lerContatos(txt){
  const emails = new Set(), fones = new Set();
  for (const t of String(txt).split(/[\n,;\t]+/).map(x => x.trim()).filter(Boolean)) {
    if (/@/.test(t) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) { emails.add(t.toLowerCase()); continue; }
    let d = t.replace(/\D/g, "");
    if (d.length >= 10 && d.length <= 13) { if (!d.startsWith("55") || d.length < 12) d = "55" + d.replace(/^0+/, ""); if (d.length >= 12 && d.length <= 13) fones.add("+" + d); }
  }
  return {emails:[...emails], fones:[...fones]};
}
async function criarPacientes(){
  const {emails, fones} = lerContatos($("pc-lista").value), nome = $("pc-nome").value.trim() || "Pacientes";
  const n = emails.length + fones.length;
  if (n < 20) { toast(n ? `Só ${n} contatos válidos. O Meta precisa de pelo menos 100 para funcionar bem (e 20 para aceitar).` : "Cole os contatos primeiro."); return; }
  if (!$("pc-ok").checked) { toast("Marque a autorização das pessoas (LGPD)."); return; }
  const ok = await sheet({titulo:"Enviar lista ao Meta?", corpo:`<p class="txt">${esc(int(fones.length))} telefones e ${esc(int(emails.length))} e-mails serão criptografados e enviados ao Meta para criar o público “${esc(nome)}”.\n\nO Meta leva até 24 horas para casar com as contas.</p>`, botoes:[{t:"Cancelar", v:null, c:"suave"}, {t:"Enviar", v:true, c:"cheio"}]});
  if (!ok) return;
  const res = $("pc-res"); res.textContent = "Criando o público…";
  const r1 = await acao("create_customer_list_audience", {name:nome, description:"Pacientes e contatos (lista própria)"}, "Criar público de pacientes");
  if (r1 === null) { res.textContent = ""; return; }
  const d = dadosDaAcao(r1), id = d?.audience_id || d?.id || (JSON.stringify(r1).match(/audience_id\\?["']?\s*[:=]\s*\\?["']?(\d{8,})/) || JSON.stringify(r1).match(/(\d{15,20})/) || [])[1];
  if (!id) { res.textContent = "O público foi criado, mas não consegui o número dele para enviar a lista. Tente de novo mais tarde."; return; }
  res.textContent = "Enviando a lista…";
  const membros = [...fones.map(phone => ({phone})), ...emails.map(email => ({email}))].slice(0, 10000);
  const r2 = await acao("upload_customer_list", {audience_id:String(id), members:membros, operation:"add"}, "Enviar a lista");
  res.textContent = r2 === null ? "O público foi criado vazio. Tente enviar de novo." : "Pronto! O Meta leva até 24 horas para mostrar o tamanho.";
  if (r2 !== null) { toast("Público de pacientes criado."); AUDS = null; }
}

/* testar um público: copia o conjunto e troca o público */
async function acharCopia(base, antes){
  for (let i = 0; i < 4; i++) {
    for (const extra of [{force_refresh:true}, {}]) {
      try {
        const L = await lerDados(["campaign_id", "adset_id", "adset_name", "ad_id", "ad_effective_status"], 30, {options:{include_objects_without_insights:true}, ...extra});
        const novos = [...new Set(L.filter(r => r.campaign_id === base.cid && r.adset_id && !antes.has(r.adset_id)).map(r => r.adset_id))];
        if (novos.length) return {adset:novos[0], ads:L.filter(r => r.adset_id === novos[0]).map(r => r.ad_id).filter(Boolean)};
        break;
      } catch { /* tenta sem force_refresh */ }
    }
    await sleep(4000);
  }
  return null;
}
async function testarCom(c){ sel.base = c.cjs[0]?.id || ""; irPara("publicos", "montar"); }
async function testar(){
  const base = sel.base; const c = CAMPS.find(x => x.cjs.some(j => j.id === base));
  if (!c) { toast("Escolha o anúncio para copiar."); return; }
  const cj = c.cjs.find(j => j.id === base), antes = new Set(c.cjs.map(j => j.id));
  let escolha = null;
  await sheet({titulo:"Como começar o teste?", corpo:`<div class="resumo">${resumoTxt().map(l => `<span>${esc(l)}</span>`).join("")}</div><p class="txt">Vou copiar “${esc(curto(limpa(c.nome), 50))}” com este público. A cópia divide a verba do anúncio original.</p>`,
    botoes:[{t:"Criar e ligar (junto com o original)", v:"junto", c:"cheio"}, {t:"Criar e ligar no lugar do original", v:"lugar"}, {t:"Só criar, sem ligar", v:"pausado"}, {t:"Cancelar", v:null, c:"suave"}], abrir:null}).then(v => { escolha = v; });
  if (!escolha) return;
  const res = $("mt-res"), msg = t => { if (res) res.textContent = t; };
  msg("Lendo o anúncio original…");
  let src = null;
  try {
    const L = await lerDados(["adset_id", "ad_id", "creative_id", "adset_destination_type", "adset_billing_event", "adset_bid_strategy", "adset_targeting"], 30, {options:{include_objects_without_insights:true}, filters:[["adset_id", "eq", base]]});
    const r0 = L.find(r => r.adset_id === base) || L[0];
    if (r0) { let t = {}; try { t = JSON.parse(r0.adset_targeting || "{}"); } catch {} src = {dest:r0.adset_destination_type || "", billing:r0.adset_billing_event || "IMPRESSIONS", targeting:t, criativos:[...new Set(L.map(r => r.creative_id).filter(Boolean))].slice(0, 3)}; }
  } catch (e) { await aviso(erroTxt(e)); msg("Não consegui ler o anúncio original."); return; }
  if (!src || !src.criativos.length) { msg("Não achei o post desse anúncio para copiar. Escolha outro anúncio na lista."); return; }
  msg("Criando o teste…");
  const tg = targeting(); delete tg.targeting_automation; delete tg.targeting_optimization;
  for (const k of ["publisher_platforms", "facebook_positions", "instagram_positions", "messenger_positions", "audience_network_positions", "device_platforms"]) if (src.targeting[k] && !tg[k]) tg[k] = src.targeting[k];
  const nome = `Teste · ${resumoTxt()[0].replace(/^\w+: /, "")}`.slice(0, 90);
  const metas = src.dest === "INSTAGRAM_PROFILE" ? ["VISIT_INSTAGRAM_PROFILE", "REACH"] : ["LINK_CLICKS", "LANDING_PAGE_VIEWS", "REACH"];
  const conj = {campaign_id:c.id, name:nome, billing_event:src.billing, targeting:tg, status:"paused"};
  if (src.dest) conj.destination_type = src.dest;
  if (!c.orc && cj?.orc) conj.daily_budget = cj.orc;
  let novo = null;
  for (const m of metas) {
    const r1 = await acao("create_adset", {...conj, optimization_goal:m}, "Criar o teste", true);
    if (r1 !== null) { novo = (JSON.stringify(r1).match(/(\d{15,20})/) || [])[1] || null; if (novo) break; }
    if (!/optimiza|otimiza|goal|meta de/i.test(ULT_ERRO)) break;
  }
  if (!novo) { await aviso(ULT_ERRO || "O Meta não confirmou a criação do teste."); msg("O teste não foi criado."); return; }
  let ads = [];
  for (const cr of src.criativos) {
    const r2 = await acao("create_ad", {adset_id:novo, name:nome, creative:{creative_id:cr}, status:"paused"}, "Colocar o post no teste", true);
    const idAd = r2 !== null ? (JSON.stringify(r2).match(/(\d{15,20})/) || [])[1] : null;
    if (idAd) ads.push(idAd);
  }
  if (!ads.length) { await aviso((ULT_ERRO ? ULT_ERRO + " " : "") + "O público foi criado, mas o post não entrou. Ele está pausado e não gasta."); msg("O teste ficou sem o post."); return; }
  if (escolha === "pausado") { msg("Pronto: teste criado e pausado. Ligue em Anúncios > Pausados quando quiser."); toast("Teste criado, pausado."); setTimeout(carregar, 3000); return; }
  msg("Ligando o teste…");
  if (!c.ligada && (await acao("enable_campaign", {campaign_id:c.id}, "Ligar o anúncio")) === null) { msg("O teste ficou pausado."); return; }
  if ((await acao("enable_adset", {adset_id:novo}, "Ligar o teste")) === null) { msg("O teste ficou pausado."); return; }
  for (const ad of ads) await acao("enable_ad", {ad_id:ad}, "Ligar o post do teste");
  if (escolha === "lugar") await acao("pause_adset", {adset_id:base}, "Pausar o original");
  msg("Pronto! O teste está no ar. Compare em Resultados em 3 a 5 dias."); toast("Teste ligado."); setTimeout(carregar, 4000);
}

/* ---------- RESULTADOS ---------- */
function demoAgg(){
  const fx = {};
  for (const r of DEMO) {
    if (!r.age || r.age === "Unknown") continue;
    const f = fx[r.age] ||= {age:r.age, spend:0, visitas:0, msgs:0, f:{visitas:0, msgs:0}, m:{visitas:0, msgs:0}};
    const s = num(r.spend), v = num(r.link_clicks), m = num(r.msgs);
    f.spend += s; f.visitas += v; f.msgs += m;
    const g = r.gender === "female" ? f.f : r.gender === "male" ? f.m : null; if (g) { g.visitas += v; g.msgs += m; }
  }
  return Object.values(fx).sort((a, b) => a.age.localeCompare(b.age));
}
function rank(c, ruim, i, max){ return `<div class="rk"><div class="pos">${i + 1}</div><div><div class="nm">${esc(curto(limpa(c.nome), 60))}</div><div class="in">${esc(brl(c.cpv))} por visita · ${esc(int(c.visitas))} visitas · ${esc(brl(c.spend))} · ${esc(estadoTxt(c).toLowerCase())}</div><div class="barra${ruim ? " r" : ""}"><i style="width:${Math.max(4, Math.round(c.cpv / max * 100))}%"></i></div></div></div>`; }
function desenharResultados(){
  segPeriodo("seg-periodo-r");
  $("res-sub").textContent = `Últimos ${periodo} dias`;
  const fx = demoAgg();
  const maxV = Math.max(...fx.map(f => f.f.visitas + f.m.visitas), 1);
  $("demo").innerHTML = fx.length ? fx.map(f => `<div class="dl"><span>${esc(f.age.replace("-", " a "))}${f.age === "65+" ? "" : " anos"}</span><span class="b" title="${esc(int(f.visitas))} visitas"><i style="width:${(f.f.visitas / maxV * 100).toFixed(1)}%;background:var(--tinta)"></i><i style="width:${(f.m.visitas / maxV * 100).toFixed(1)}%;background:var(--tinta-3)"></i></span><span class="n">${esc(int(f.visitas))} · <b>${esc(f.msgs)}</b></span></div>`).join("") : `<p class="carregando">Sem dados de idade.</p>`;
  const melhor = fx.slice().sort((a, b) => b.msgs - a.msgs)[0], tS = fx.reduce((a, f) => a + f.spend, 0), tM = fx.reduce((a, f) => a + f.msgs, 0);
  $("demo-leitura").textContent = melhor && melhor.msgs ? `A faixa de ${melhor.age.replace("-", " a ")} anos gerou ${melhor.msgs} de ${tM} conversas com ${Math.round(melhor.spend / tS * 100)}% do investimento. É o miolo do seu público ideal.` : "";
  const dados = CAMPS.filter(c => c.spend >= 5 && c.visitas > 0).sort((a, b) => a.cpv - b.cpv), mx = Math.max(...dados.map(c => c.cpv), .01);
  $("melhores").innerHTML = dados.slice(0, 5).map((c, i) => rank(c, false, i, mx)).join("") || `<div class="vazio">Sem dados suficientes.</div>`;
  $("piores").innerHTML = dados.slice(-5).reverse().filter(c => veredito(c).k !== "ok").map((c, i) => rank(c, true, i, mx)).join("") || `<div class="vazio">Nenhum post caro neste período.</div>`;
}
$("ia-analisar").addEventListener("click", async () => {
  if (!sample) { $("ia-txt").textContent = "O Claude não está disponível aqui. Abra a página no Claude."; return; }
  const top = CAMPS.filter(c => c.spend >= 5).sort((a, b) => b.spend - a.spend).slice(0, 15).map(c => ({post:limpa(c.nome).slice(0, 70), situacao:estadoTxt(c), gasto:+c.spend.toFixed(2), visitas:c.visitas, custo_visita:c.cpv ? +c.cpv.toFixed(3) : null, conversas:c.msgs + c.leads, verba_dia:orcDe(c) ? orcDe(c) / 100 : null}));
  const dados = {periodo_dias:periodo, total:{gasto:+media.tot.spend.toFixed(2), visitas:media.tot.visitas, conversas:media.tot.msgs + media.tot.leads, custo_visita:+media.cpv.toFixed(3)}, por_idade:demoAgg().map(f => ({idade:f.age, gasto:+f.spend.toFixed(2), visitas:f.visitas, conversas:f.msgs})), posts:top};
  $("ia-analisar").disabled = true; $("ia-txt").textContent = "Pensando…";
  try { await sample(`Você é um gestor de tráfego experiente ajudando um cirurgião-dentista de harmonização orofacial no RN (Assú, Mossoró, Natal), iniciante em Meta Ads, acostumado só com o botão Impulsionar do Instagram. Os anúncios são posts do Instagram turbinados para visitas ao perfil.\nDados reais (JSON): ${JSON.stringify(dados)}\nEscreva em português bem simples, sem jargão, no máximo 200 palavras, sem markdown, em parágrafos curtos:\n1) o que está indo bem e o que não está, com números;\n2) três ações para a próxima semana, em ordem de prioridade, com valores em reais.`, {onText:({text}) => { $("ia-txt").textContent = text; }}); }
  catch (e) { $("ia-txt").textContent = e?.code === "not_granted" ? "Permita o uso do Claude nesta página para receber a análise." : "Não foi possível falar com o Claude agora."; }
  $("ia-analisar").disabled = false;
});

/* ---------- navegação e cliques ---------- */
function irPara(t, extra){
  tela = t;
  if (t === "anuncios" && extra) { filtro = extra; limite = 12; busca = ""; $("busca").value = ""; }
  if (t === "publicos") subPub = extra || "menu";
  document.querySelectorAll(".nav [data-t]").forEach(b => b.setAttribute("aria-selected", b.dataset.t === t));
  document.querySelectorAll(".tela").forEach(s => s.classList.toggle("ativa", s.id === "t-" + t));
  if (location.hash !== "#" + t) history.replaceState(null, "", "#" + t);
  try { localStorage.setItem("pa-aba", t); } catch {}
  if (t === "anuncios") desenharFeed();
  if (t === "publicos") desenharPublicos();
  window.scrollTo({top:0});
}
document.querySelectorAll(".nav [data-t]").forEach(b => b.addEventListener("click", () => irPara(b.dataset.t)));
$("criar").addEventListener("click", criar);
$("atualizar").addEventListener("click", () => { carregar(); if (AUDS !== null) { AUDS = null; if (tela === "publicos") desenharPublicos(); } });
$("busca").addEventListener("input", e => { busca = e.target.value.trim().toLowerCase(); limite = 12; desenharFeed(); });

function tema(m){
  const r = document.documentElement; if (m === "auto") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", m);
  const escuro = m === "dark" || (m === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  $("tema").innerHTML = ic(escuro ? "sun" : "moon"); $("tema").setAttribute("aria-label", escuro ? "Usar tema claro" : "Usar tema escuro");
}

/* ---------- atalhos, ajuda e ajustes ---------- */
const ATALHOS = [
  ["pausar", "pause", "Pausar ou ligar", "Veja seus anúncios e toque em Pausar ou Ligar."],
  ["verba", "coin", "Mudar quanto gasto", "Escolha um anúncio e defina o valor por dia."],
  ["religar", "repeat", "Ligar um que deu certo", "Volte com os seus posts de melhor resultado."],
  ["publico", "users", "Criar um público", "Escolha cidade, idade e interesse. Sem complicar."],
  ["resultados", "chart", "Ver o que funciona", "Quais posts estão bons e quais estão caros."],
  ["ajuda", "help", "Preciso de ajuda", "Um passo a passo em palavras simples."]
];
function desenharAtalhos(){
  const el = $("atalhos"); if (!el) return;
  el.innerHTML = ATALHOS.map(([k, i, t, x]) => `<button class="atalho" data-a="atalho" data-k="${k}"><span class="ib">${ic(i)}</span><b>${esc(t)}</b><small>${esc(x)}</small></button>`).join("");
}
async function escolherAnuncio(titulo){
  const L = CAMPS.filter(c => c.noAr && orcDe(c)).sort((a, b) => b.spend - a.spend);
  if (!L.length) { toast("Nenhum anúncio no ar com verba para mudar."); return null; }
  let id = null;
  await sheet({titulo, corpo:`<p class="txt">Toque no anúncio que você quer mudar.</p><div style="margin-top:10px">${L.map(c => `<button class="op" data-x="${esc(c.id)}"><span>${ic("insta", 1)}</span><div><b>${esc(curto(limpa(c.nome), 60))}</b><span>${esc(brl0(orcDe(c) / 100))} por dia · ${esc(veredito(c).t)}</span></div></button>`).join("")}</div>`,
    botoes:[{t:"Fechar", v:null, c:"suave"}], abrir:(b, fechar) => { b.onclick = e => { const x = e.target.closest("[data-x]"); if (x) { id = x.dataset.x; fechar(true); } }; }});
  return id ? achaC(id) : null;
}
const AJUDAS = {
  inicio: ["Como usar o Início", ["Os quatro números de cima são o resumo do período: quanto você gastou, quantas pessoas visitaram seu perfil, quanto custou cada visita e quantas conversas começaram.", "Em “O que você quer fazer?” estão os botões das tarefas mais comuns. É só tocar.", "Em “O que fazer hoje” estão sugestões prontas. Toque no botão escuro para aplicar ou em “Manter” para esconder por 7 dias.", "Antes de gastar mais, o Meta sempre mostra uma confirmação. Nada muda sem você aceitar."]],
  anuncios: ["Como usar Anúncios", ["Cada quadro é um post seu que está sendo divulgado.", "Pausar para de gastar na hora. Ligar volta a divulgar.", "O botão com o valor muda quanto você gasta por dia.", "Público testa o mesmo post para outras pessoas. Detalhes tem mais opções, como parar quando gastar um valor.", "As abas de cima separam: ligados, pausados, com problema e arquivados."]],
  publicos: ["Como usar Públicos", ["Público é quem vai ver o seu anúncio.", "Meus públicos: o que você já tem, com uma nota e uma explicação de cada um.", "Parecidos: o Meta acha pessoas semelhantes a quem já te conhece.", "Montar e testar: você escolhe cidade, idade e interesses e o app copia um anúncio seu para testar.", "Meus pacientes: suba uma lista de contatos para anunciar só para eles."]],
  resultados: ["Como usar Resultados", ["Veja por idade quem mais visita e quem mais conversa.", "As listas mostram os posts com visita mais barata e os mais caros.", "O botão “Pedir análise” faz o Claude escrever um resumo com próximos passos."]]
};
function ajuda(){
  const [t, L] = AJUDAS[tela] || AJUDAS.inicio;
  return sheet({titulo:t, corpo:`<ol class="passos">${L.map(x => `<li>${esc(x)}</li>`).join("")}</ol><p class="dica" style="margin-top:12px">Dica: o botão de engrenagem, no topo, muda cores, tamanho do texto e formato dos botões.</p>`, botoes:[{t:"Entendi", v:true, c:"cheio"}]});
}
const CFG0 = {tema:"auto", cor:"grafite", texto:"normal", cantos:"redondo"};
let CFG = {...CFG0};
try { CFG = {...CFG0, ...JSON.parse(localStorage.getItem("pa-cfg") || "{}")}; } catch {}
function aplicarCfg(){
  const r = document.documentElement;
  r.dataset.cor = CFG.cor; r.dataset.texto = CFG.texto; r.dataset.cantos = CFG.cantos;
  tema(CFG.tema);
  try { localStorage.setItem("pa-cfg", JSON.stringify(CFG)); } catch {}
}
function ajustes(){
  const grupo = (k, t, L) => `<div class="grupo"><span class="rot">${t}</span><div class="chips">${L.map(([v, n, extra]) => `<button class="chip" data-k="${k}" data-v="${v}" aria-pressed="${CFG[k] === v}">${extra || ""}${n}</button>`).join("")}</div></div>`;
  const cor = c => `<i class="amostra" style="background:${c}"></i>`;
  return sheet({titulo:"Deixe do seu jeito", corpo:
    grupo("tema", "Tema", [["light", "Claro", ic("sun")], ["dark", "Escuro", ic("moon")], ["auto", "Automático", ic("gear")]]) +
    grupo("cor", "Cor dos botões", [["grafite", "Grafite", cor("#1F2228")], ["azul", "Azul", cor("#3B5A7A")], ["verde", "Verde", cor("#3F6A55")], ["vinho", "Vinho", cor("#7A3B4B")]]) +
    grupo("texto", "Tamanho do texto", [["normal", "Normal"], ["grande", "Grande"], ["maior", "Bem grande"]]) +
    grupo("cantos", "Formato dos quadros e botões", [["redondo", "Redondo"], ["suave", "Bem redondo"], ["reto", "Reto"]]),
    botoes:[{t:"Voltar ao padrão", v:"reset", c:"suave"}, {t:"Pronto", v:true, c:"cheio"}],
    abrir:(b) => { b.onclick = e => { const x = e.target.closest("[data-k]"); if (!x) return; CFG[x.dataset.k] = x.dataset.v; aplicarCfg(); b.querySelectorAll(`[data-k="${x.dataset.k}"]`).forEach(y => y.setAttribute("aria-pressed", y === x)); }; }
  }).then(v => { if (v === "reset") { CFG = {...CFG0}; aplicarCfg(); toast("Voltou ao padrão."); } });
}
aplicarCfg();
$("tema").addEventListener("click", () => { const r = document.documentElement.getAttribute("data-theme"), escuro = r === "dark" || (!r && matchMedia("(prefers-color-scheme: dark)").matches); CFG.tema = escuro ? "light" : "dark"; aplicarCfg(); });
$("ajuda").addEventListener("click", ajuda);
$("ajustes").addEventListener("click", ajustes);
addEventListener("unhandledrejection", e => { e.preventDefault?.(); toast("Algo deu errado: " + erroTxt(e.reason).slice(0, 140)); });
const H = {
  passo: b => { const c = achaC(b.dataset.id); if (!c) return; const base = PEND[c.id] ?? orcDe(c); PEND[c.id] = Math.max(500, base + (+b.dataset.d)); desenharFeed(); },
  aplicar: async b => { const c = achaC(b.dataset.id), v = c && PEND[c.id]; if (!c || !v) return; if (await definirVerba(c, v)) { delete PEND[c.id]; desenharFeed(); } },
  desfazer: b => { delete PEND[b.dataset.id]; desenharFeed(); },
  atalho: b => { const k = b.dataset.k;
    if (k === "pausar") irPara("anuncios", "ligados");
    else if (k === "verba") escolherAnuncio("Qual anúncio?").then(c => c && mudarVerba(c));
    else if (k === "religar") religar();
    else if (k === "publico") irPara("publicos", "montar");
    else if (k === "resultados") irPara("resultados");
    else ajuda(); },
  periodo: b => { periodo = +b.dataset.d; carregar(); },
  filtro: b => { filtro = b.dataset.f; limite = 12; desenharFeed(); },
  vermais: () => { limite += 12; desenharFeed(); },
  criar: () => criar(),
  mais: b => { const c = achaC(b.dataset.id); if (c) mais(c); },
  alternar: b => { const c = achaC(b.dataset.id); if (c) alternar(c); },
  verba: b => { const c = achaC(b.dataset.id); if (c) mudarVerba(c); },
  publico: b => { const c = achaC(b.dataset.id); if (c) testarCom(c); },
  dec: b => { const d = DEC[+b.dataset.i]; if (d) d.b[0].fn(); },
  manter: b => { const d = DEC[+b.dataset.i]; if (d) { dispensar(d.id); gerarDecisoes(); toast("Ok, escondido por 7 dias."); } },
  sub: b => { subPub = b.dataset.k; desenharPublicos(); },
  usar: b => { sel.incluir = [b.dataset.id]; sel.salvo = null; subPub = "montar"; desenharPublicos(); toast("Público escolhido. Ajuste e toque em Testar."); },
  salvo: b => { sel.salvo = AUDS.find(a => a.id === b.dataset.id) || null; subPub = "montar"; desenharPublicos(); toast("Público salvo escolhido."); },
  "parecido-de": b => { sel.lkBase = b.dataset.id; subPub = "parecidos"; desenharPublicos(); },
  "lk-base": b => { sel.lkBase = b.dataset.id; document.querySelectorAll("[data-a=lk-base]").forEach(x => x.setAttribute("aria-pressed", x === b)); },
  "lk-tam": b => { sel.lkTam = +b.dataset.n; document.querySelectorAll("[data-a=lk-tam]").forEach(x => x.setAttribute("aria-pressed", x === b)); },
  "lk-criar": () => criarParecido(),
  cidade: b => { sel.cidade = +b.dataset.i; sel.salvo = null; desenharPublicos(); },
  raio: b => { sel.raio = +b.dataset.r; desenharPublicos(); },
  idade: b => { sel.idade = +b.dataset.i; desenharPublicos(); },
  genero: b => { sel.genero = b.dataset.g; desenharPublicos(); },
  incluir: b => { const id = b.dataset.id; sel.incluir = sel.incluir.includes(id) ? sel.incluir.filter(x => x !== id) : sel.incluir.concat(id); b.setAttribute("aria-pressed", sel.incluir.includes(id)); atualizarResumo(); },
  interesse: b => addInteresse(b.dataset.q, b),
  tira: b => { sel.interesses = sel.interesses.filter(i => i.id !== b.dataset.id); atualizarResumo(); },
  ach: b => { const o = achados.find(x => x.id === b.dataset.id), i = sel.interesses.findIndex(x => x.id === o.id); if (i >= 0) sel.interesses.splice(i, 1); else sel.interesses.push({id:o.id, name:o.name, type:o.type || "interests"}); atualizarResumo(); },
  "cc-buscar": () => { const t = $("cc-nomes").value.split(",").map(s => s.trim().replace(/^@/, "")).filter(Boolean); if (!t.length) toast("Escreva pelo menos um nome."); else buscarTermos(t.slice(0, 8)); },
  "cc-ia": async () => {
    if (!sample) { toast("O Claude não está disponível aqui."); return; }
    $("cc-res").textContent = "O Claude está pensando…";
    try { const r = await sample.json(`Você ajuda um cirurgião-dentista de harmonização orofacial (preenchimento labial, rinomodelação, full face, toxina botulínica) no Rio Grande do Norte a montar públicos no Meta Ads.\nReferências que ele citou: ${$("cc-nomes").value.trim() || "nenhuma"}.\nListe 6 a 10 termos curtos para buscar na segmentação do Meta (marcas de produtos de harmonização, procedimentos, temas de beleza e autocuidado) que representem o público dos concorrentes dele.\nResponda só JSON: {"termos":["..."]}`, {modelTier:"default"});
      const t = (r?.termos || []).map(String).filter(Boolean).slice(0, 10); if (!t.length) $("cc-res").textContent = "Sem sugestões. Tente de novo."; else buscarTermos(t); }
    catch (e) { $("cc-res").textContent = e?.code === "not_granted" ? "Permita o uso do Claude nesta página." : "Não deu para falar com o Claude agora."; }
  },
  testar: () => testar(),
  "pc-criar": () => criarPacientes()
};
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b || !H[b.dataset.a]) return; const y = scrollY, a = b.dataset.a; H[a](b); if (!["sub", "usar", "salvo", "parecido-de", "atalho", "criar", "dec"].includes(a)) requestAnimationFrame(() => scrollTo({top:y, behavior:"instant"})); });
document.addEventListener("change", e => {
  if (e.target.id === "mt-base") sel.base = e.target.value;
  if (e.target.id === "mt-salvo") { sel.salvo = AUDS.find(a => a.id === e.target.value) || null; atualizarResumo(); }
});
document.addEventListener("input", e => { if (e.target.id === "pc-lista") { const {emails, fones} = lerContatos(e.target.value); $("pc-cont").textContent = `${fones.length} telefones e ${emails.length} e-mails válidos.`; } });
addEventListener("claude:export", e => e.detail.setRows("#feed", CAMPS.map(c => ({Anúncio:limpa(c.nome), Situação:estadoTxt(c), Avaliação:veredito(c).t, Investido:brl(c.spend), Visitas:c.visitas, "Custo por visita":c.cpv ? brl(c.cpv) : "", Conversas:c.msgs + c.leads, "Verba por dia":orcDe(c) ? brl(orcDe(c) / 100) : ""}))));

/* ---------- início ---------- */
(async () => {
  let ini = location.hash.slice(1);
  if (!["anuncios", "publicos", "resultados"].includes(ini)) { try { ini = localStorage.getItem("pa-aba") || "anuncios"; } catch { ini = "anuncios"; } }
  if (!["anuncios", "publicos", "resultados"].includes(ini)) ini = "anuncios";
  addEventListener("hashchange", () => { const h = location.hash.slice(1); if (["anuncios", "publicos", "resultados"].includes(h) && h !== tela) irPara(h); });
  await carregarSnapshot();
  const tem = await Promise.race([conectar(), sleep(8000).then(() => false)]);
  try { sample = await window.claude?.use?.("sample"); } catch { sample = null; }
  if (!sample) $("ia-cartao").hidden = true;
  irPara(ini);
  await carregar();
  if (!tem) conectar().then(ok => { if (ok) carregar(); });
})();
}
