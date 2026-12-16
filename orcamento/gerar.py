#!/usr/bin/env python3
"""Gera orçamento em HTML + PDF.  Uso: python3 gerar.py  (edite PACIENTES abaixo)."""
import html, subprocess, sys, os
HERE = os.path.dirname(os.path.abspath(__file__))

PACIENTES = [
  dict(nome="Fabiana Domingos da Silva", data=("11","12","2026"), validade="30 dias", itens=[
    ("Preenchimento de Mento e Pré-Jowl (3 ml)", "2.400,00"),
    ("Preenchimento Labial (1 ml)", "900,00"),
    ("Preenchimento de Mandíbula (3 ml)", "2.400,00"),
    ("Botox (3 regiões)", "900,00"),
    ("Preenchimento de Olheiras e Pré-maxila (1 ml)", "800,00")]),
  dict(nome="Ryan Bezerra", data=("25","05","2026"), validade="30 dias", itens=[
    ("Preenchimento de Mandíbula (4 ml)", "2.800,00"),
    ("Preenchimento de Olheiras (1 ml)", "700,00"),
    ("Preenchimento de Mento (1 ml)", "700,00"),
    ("Rinomodelação (1 ml)", "700,00")]),
  dict(nome="Kimberly Maxwellem da Costa Serafim", data=("16","12","2026"), validade="30 dias", itens=[
    ("Fossa piriforme e pré-maxila (1 ml)", "800,00"),
    ("Nariz e ajustes na mandíbula (2 ml)", "1.600,00"),
    ("Lábios e comissura/marionete (1 ml)", "800,00"),
    ("Contorno e mento (2 ml)", "1.600,00"),
    ("Têmporas (1 ml)", "800,00")]),
  dict(nome="Fernanda Nascimento Moura", data=("16","12","2026"), validade="30 dias", itens=[
    ("Botox (3 regiões)", "900,00"),
    ("Malar e bigode chinês (2 ml)", "1.600,00"),
    ("Lábios (1 ml)", "900,00"),
    ("Olheiras (1 ml)", "800,00")]),
]

CSS = """
@font-face{font-family:Manrope;font-weight:300;src:url(assets/Manrope-Light.otf)}
@font-face{font-family:Manrope;font-weight:400;src:url(assets/Manrope-Regular.otf)}
@font-face{font-family:Manrope;font-weight:500;src:url(assets/manrope-latin-500-normal.woff2)}
@font-face{font-family:Manrope;font-weight:600;src:url(assets/manrope-latin-600-normal.woff2)}
@font-face{font-family:Manrope;font-weight:700;src:url(assets/manrope-latin-700-normal.woff2)}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Manrope,Arial,sans-serif;color:#3a3f48;background:#d9dce0}
/* medidas em px do modelo (924 x 1306), reduzidas para A4 */
.sheet{zoom:.8589;width:924px;height:1306px;position:relative;overflow:hidden;background:#fff;page-break-after:always;margin:0 auto}
.sheet:last-child{page-break-after:auto}
header{position:absolute;left:0;top:0;width:924px;height:152px;background:#1f232c;overflow:hidden}
header .logo{position:absolute;left:63px;top:60px;color:#fff;font-size:31px;letter-spacing:.02em;line-height:1}
header .logo b{font-weight:700}header .logo span{font-weight:300}
header img{position:absolute;left:462px;top:14px;width:436px;opacity:.28}
.titulo{position:absolute;left:64px;font-weight:300;font-size:23px;letter-spacing:.42em;color:#2b2f38;line-height:1}
.lab{position:absolute;height:26px;background:#8f959f;color:#fff;font-size:15px;line-height:26px;padding:0 10px;border-radius:5px 0 0 5px;white-space:nowrap}
.lab b{font-weight:700}
.campo{position:absolute;height:26px;background:#eceff2;font-size:14px;line-height:26px;padding:0 8px;border-radius:0 5px 5px 0}
.data{position:absolute;height:24px;background:#eceff2;font-size:15px;line-height:24px;border-radius:0 5px 5px 0;display:flex;align-items:center}
.data span{width:56px;text-align:center}.data i{width:1px;height:16px;background:#aab0b8}
.nota{position:absolute;font-size:11px;line-height:1.55;color:#9aa0a9}
.nota b{font-weight:700;color:#7d838d}.nota b.v{color:#2b2f38}
.thead{position:absolute;left:62px;top:504px;width:741px;height:26px;background:#1f232c;border-radius:15px 15px 0 0;color:#fff;font-size:16px;line-height:26px}
.thead .bolt{position:absolute;left:-3px;top:-4px;width:34px;height:34px}
.thead .p{position:absolute;left:46px}.thead .pp{position:absolute;left:128px}.thead .vv{position:absolute;left:515px}.thead .ck{position:absolute;left:712px}
.row{position:absolute;left:63px;width:740px;height:25px}
.row .n{position:absolute;left:0;width:507px;height:25px;background:#eceff2;border-radius:4px;font-size:14px;line-height:25px;padding-left:14px}
.row .val{position:absolute;left:510px;width:230px;height:25px;background:#454a56;border-radius:4px;color:#fff;font-size:15px;line-height:25px;padding-left:9px;white-space:nowrap}
.row .val:before{content:"R$";color:#9aa0ab;font-size:11px;margin-right:8px}
.row .o{position:absolute;left:707px;top:0;width:26px;height:26px;border:1px solid #e3e5e8;border-radius:50%}
.row .et{position:absolute;left:45px;font-weight:700;color:#8f959f}.row .pr{position:absolute;left:127px}.row.tot .pr{left:14px}.row.conc .val:before{content:""}.row.final .n{width:740px;background:#1f232c;color:#fff;font-weight:700;letter-spacing:.04em}.linha{position:absolute;left:80px;top:1182px;width:300px;border-top:1px solid #8f959f}.row.tot .n,.row.tot .val{font-weight:700}
.t-et{position:absolute;left:63px;width:740px;height:26px;background:#8f959f;color:#fff;font-size:14px;line-height:26px;border-radius:15px 15px 0 0}
.c1{position:absolute;left:18px}.c2{position:absolute;left:92px}.c3{position:absolute;left:520px}.c4{position:absolute;left:610px}
.pl{position:absolute;left:63px;width:740px;height:25px;background:#eceff2;border-radius:4px;font-size:14px;line-height:25px}
.pl .c1{font-weight:700;color:#8f959f}
.obs{position:absolute;left:64px;width:740px;font-size:13px;line-height:1.8;color:#6c727c}
.obs li{margin-left:18px}
.assin{position:absolute;left:80px;top:1196px;color:#8f959f}
.assin b{display:block;font-size:23px;letter-spacing:.15em;font-weight:600;line-height:1.1}
.assin small{font-size:9.5px;letter-spacing:.12em;font-weight:500}
.bar{position:absolute;left:0;bottom:0;width:924px;height:24px;background:#1f232c}
[contenteditable]:hover{outline:1px dashed #8f959f}
@media print{[contenteditable]:hover{outline:none}.hint{display:none}body{background:#fff}}
.hint{position:fixed;top:6px;right:8px;background:#ffe9a8;padding:4px 8px;font:11px Arial;border-radius:4px;z-index:9}
"""
BOLT = '<svg class="bolt" viewBox="0 0 34 34"><circle cx="17" cy="17" r="15.5" fill="#454a56" stroke="#1f232c" stroke-width="2"/><path d="M19.5 7l-8 12h5.5l-2 8 8.5-12.5H18z" fill="#fff"/></svg>'
def E(s): return html.escape(s)
def head(): return '<header><div class="logo"><b>moisés</b><span>persin</span></div><img src="assets/icone-cinza.png" alt=""></header>'
def foot(): return '<div class="assin"><b>Moisés Pereira da Silva</b><small>CIRURGIÃO-DENTISTA · CRO-RN 8379</small></div><div class="bar"></div>'

def pagina(p):
    d,m,a = p["data"]; its=p["itens"]
    rows=''.join(f'<div class="row" style="top:{545+37*i}px"><div class="n"><span class="et">{i+1}</span><span class="pr" contenteditable>{E(n)}</span></div><div class="val" contenteditable>{E(v)}</div></div>' for i,(n,v) in enumerate(its))
    ytot=545+37*len(its); ynote=ytot+25+18
    p1=f'''<section class="sheet">{head()}
<div class="titulo" style="top:281px">IDENTIFICAÇÃO</div>
<div class="lab" style="left:64px;top:321px">Paciente</div><div class="campo" style="left:160px;top:321px;width:645px" contenteditable>{E(p["nome"])}</div>
<div class="lab" style="left:64px;top:359px">Data do <b>Orçamento</b></div>
<div class="data" style="left:229px;top:359px;width:174px"><span contenteditable>{d}</span><i></i><span contenteditable>{m}</span><i></i><span contenteditable>{a}</span></div>
<div class="nota" style="left:417px;top:362px">Qualquer proposta de tratamento possui validade de <b contenteditable>{E(p["validade"])}</b>.</div>
<div class="titulo" style="top:462px">PLANO DE INVESTIMENTO</div>
<div class="thead">{BOLT}<span class="p">Etapa</span><span class="pp">Procedimento</span><span class="vv">Valor</span></div>
{rows}
<div class="row tot" style="top:{ytot}px"><div class="n"><span class="pr">Investimento</span></div><div class="val total">0,00</div></div>
<div class="nota" style="left:63px;top:{ynote}px">Os valores de investimento acima citados possuem modalidades de pagamentos<br><b class="v">à vista</b> ou no <b class="v">cartão de crédito</b> em <b class="v">até 12x, com acréscimo</b> das taxas da operadora.</div>
<div class="titulo" style="top:{ynote+118}px">OBSERVAÇÕES</div>
<ul class="obs" style="top:{ynote+164}px" contenteditable><li>As etapas e os intervalos podem ser ajustados conforme a avaliação clínica e a resposta do paciente.</li><li>Procedimentos não listados neste documento não estão incluídos.</li></ul>
{foot()}</section>'''
    return f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Orçamento – {E(p["nome"])}</title><style>{CSS}</style></head><body>
<div class="hint">Clique nos textos para editar · o total é somado sozinho</div>
{p1}
<script>
const n=s=>parseFloat(s.replace(/\\./g,'').replace(',','.'))||0;
function calc(){{let t=0;document.querySelectorAll('.row:not(.tot) .val').forEach(c=>t+=n(c.textContent));
document.querySelector('.total').textContent=t.toLocaleString('pt-BR',{{minimumFractionDigits:2}})}}
document.addEventListener('input',calc);calc();
</script></body></html>'''


def prescricao(p):
    d,m,a=p["data"]; its=p["itens"]
    rows=''.join(f'<div class="row conc" style="top:{545+37*i}px"><div class="n"><span class="et">{i+1}</span><span class="pr" contenteditable>{E(n)}</span></div><div class="val" contenteditable>{E(v)}</div></div>' for i,(n,v) in enumerate(its))
    rows+=f'<div class="row final" style="top:{545+37*len(its)+8}px"><div class="n" contenteditable>{E(p["final"])}</div></div>'
    y=545+37*len(its)+8+25+16
    if p["uso"]:
        uso_html=f'<div class="titulo" style="top:{y+70}px">MODO DE USO</div><ul class="obs" style="top:{y+116}px" contenteditable>'+"".join(f"<li>{E(x)}</li>" for x in p["uso"])+'</ul>'; ynota=y+260
    else: uso_html=""; ynota=y+60
    return f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Prescrição – {E(p["nome"])}</title><style>{CSS}</style></head><body>
<div class="hint">Clique nos textos para editar</div>
<section class="sheet">{head()}
<div class="titulo" style="top:281px">IDENTIFICAÇÃO</div>
<div class="lab" style="left:64px;top:321px">Paciente</div><div class="campo" style="left:160px;top:321px;width:645px" contenteditable>{E(p["nome"])}</div>
<div class="lab" style="left:64px;top:359px">Data da <b>Prescrição</b></div>
<div class="data" style="left:247px;top:359px;width:174px"><span contenteditable>{d}</span><i></i><span contenteditable>{m}</span><i></i><span contenteditable>{a}</span></div>
<div class="titulo" style="top:462px">PRESCRIÇÃO COSMÉTICA</div>
<div class="thead">{BOLT}<span class="p">Nº</span><span class="pp">Componente</span><span class="vv">Concentração</span></div>
{rows}
{uso_html}
<div class="nota" style="left:64px;top:{ynota}px">Fórmula para manipulação em farmácia. Apresente este documento ao farmacêutico responsável.</div>
<div class="linha"></div>{foot()}</section></body></html>'''

def slug(s): return s.replace(" ","-")
if __name__=="__main__":
    js="const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();for(const [h,pdf] of JSON.parse(process.argv[2])){const p=await b.newPage();await p.goto('file://'+h);await p.pdf({path:pdf,format:'A4',printBackground:true});}await b.close()})()"
    jobs=[]
    for p in PACIENTES:
        base=os.path.join(HERE,"orcamento-"+slug(p["nome"].split()[0]+"-"+p["nome"].split()[-1]))
        open(base+".html","w").write(pagina(p)); jobs.append([base+".html",base+".pdf"])
    PRESCRICOES=[dict(nome="Maria Tereza de Abreu Bezerra Oliveira",data=("12","12","2026"),itens=[("Niacinamida","10%"),("Alfa-arbutin","2%"),("Ácido Azelaico","8%"),("Ácido Tranexâmico","4%"),("Nanovitamina E","2%"),("Nanovitamina C","2%")],final="Sérum QSP 30 ml",uso=[])]
    for q in PRESCRICOES:
        base=os.path.join(HERE,"prescricao-"+slug(q["nome"].split()[0]+"-"+q["nome"].split()[-1])); open(base+".html","w").write(prescricao(q)); jobs.append([base+".html",base+".pdf"])
    import json
    open("/tmp/_pdf.js","w").write(js)
    subprocess.run(["node","/tmp/_pdf.js",json.dumps(jobs)],check=True)
    print(jobs)
