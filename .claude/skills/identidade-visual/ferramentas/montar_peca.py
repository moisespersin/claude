#!/usr/bin/env python3
"""Monta uma peça (feed 4:5 ou story 9:16) com foto ENQUADRADA de forma profissional.

1. Detecta o rosto (Haar) ou usa --foco x,y (frações) quando não há rosto.
2. Enquadra: recorte na proporção do formato, rosto na linha dos terços (olhos ~35% da altura), afastado do lado do texto.
3. Escolhe o canto do bloco de texto (esq/dir x baixo/topo/centro) que NÃO toca rosto/cabelo, em área calma (pouca borda) e escura.
4. Esfumado: preto, opacidade leve, só atrás do bloco e só se o contraste pedir (calculado). Nunca nas bordas.
Uso: python3 montar_peca.py --foto f.png --formato feed --titulo 'rosto não é<br><b>carimbo.</b>' --rotulo 'consulta [detalhes]' --corpo '...' --saida out.png
"""
import argparse, json, os, subprocess, sys, itertools
import numpy as np, cv2
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
RAIZ = os.path.dirname(AQUI)
TAM = {"feed": (1080, 1350), "story": (1080, 1920)}
SEGURA = {"feed": (96, 96), "story": (250, 340)}          # topo, base
M = 86

def rostos(im):
    from tratamento_cor import _rostos
    k = max(1, int(round(min(im.size) / 700)))
    sm = np.ascontiguousarray(np.asarray(im.convert("RGB"))[::k, ::k])
    bx = sorted([(int(x * k), int(y * k), int(w * k), int(h * k)) for (x, y, w, h) in _rostos(sm)], key=lambda r: -r[2] * r[3])
    if not bx: return []
    maior = bx[0][2]
    bx = [r for r in bx if r[2] >= .35 * maior]            # descarta falsos positivos pequenos (roupa, objetos)
    out = []
    for r in bx:                                            # funde caixas duplicadas/aninhadas do mesmo rosto
        a_ = (r[0], r[1], r[0] + r[2], r[1] + r[3])
        if not any(inter(a_, (o[0], o[1], o[0] + o[2], o[1] + o[3])) / (r[2] * r[3]) > .35 for o in out):
            out.append(r)
    return out

def cabeca(f):  # caixa da cabeça (cabelo, queixo, pescoço) a partir do rosto detectado
    x, y, w, h = f
    return (x - .3 * w, y - .5 * h, x + 1.3 * w, y + 1.3 * h)

def lum(a):  # luminância relativa (0-1)
    a = a / 255.0
    l = np.where(a <= .03928, a / 12.92, ((a + .055) / 1.055) ** 2.4)
    return l @ [.2126, .7152, .0722]

def enquadrar(im, formato, cab, lado_texto, foco):
    """Retorna janela de recorte (x0,y0,x1,y1) em px da imagem."""
    W, H = im.size; tw, th = TAM[formato]; ar = tw / th
    cw, ch = (W, int(W / ar)) if W / H < ar else (int(H * ar), H)   # maior janela possível
    if cab is not None:
        cx, cy = (cab[0] + cab[2]) / 2, (cab[1] + cab[3]) / 2
        alvo_y = .42 if formato == "feed" else .38              # cabeça um pouco acima do centro
        alvo_x = {"esq": .62, "dir": .38, "centro": .5}[lado_texto]
    else:
        cx, cy = foco[0] * W, foco[1] * H
        alvo_y, alvo_x = .45, {"esq": .58, "dir": .42, "centro": .5}[lado_texto]
    x0 = int(round(cx - alvo_x * cw)); y0 = int(round(cy - alvo_y * ch))
    x0 = min(max(0, x0), W - cw); y0 = min(max(0, y0), H - ch)
    if cab is not None:                                          # nunca cortar o topo da cabeça
        y0 = min(y0, int(cab[1] - 0.04 * ch)) if cab[1] - y0 < 0.04 * ch else y0
        y0 = min(max(0, y0), H - ch)
    return x0, y0, x0 + cw, y0 + ch

def candidatos(formato, bw, bh):
    tw, th = TAM[formato]; top, base = SEGURA[formato]; out = {}
    ys = {"baixo": th - base - bh, "topo": top, "centro": (th - bh) // 2}
    for lado in ("esq", "dir"):
        x = M if lado == "esq" else tw - M - bw
        for pos, y in ys.items():
            out[(lado, pos)] = (x, y, x + bw, y + bh)
    return out

def inter(a, b):
    return max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))

def montar(a):
    im = Image.open(a.foto).convert("RGB"); W, H = im.size; tw, th = TAM[a.formato]
    fs = rostos(im)
    cabs = [cabeca(f) for f in fs]
    cab = None
    if cabs:   # enquadra pelo conjunto de todos os rostos
        cab = (min(c[0] for c in cabs), min(c[1] for c in cabs), max(c[2] for c in cabs), max(c[3] for c in cabs))
    foco = tuple(float(v) for v in a.foco.split(",")) if a.foco else (.5, .45)
    # HTML base + medida do bloco
    os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True)
    base = os.path.splitext(os.path.abspath(a.saida))[0]
    def html(foto, lado, pos, esf, rect=None):
        cls = f"bloco pos-{pos}" + (" dir" if lado == "dir" else "")
        camada = ""
        if esf > 0 and rect:   # esfumado = camada separada, maior que o bloco, suave
            cx, cy = (rect[0] + rect[2]) / 2, (rect[1] + rect[3]) / 2
            ew, eh = (rect[2] - rect[0]) * 1.9, (rect[3] - rect[1]) * 2.1
            camada = f'<div class="esfumado" style="left:{cx-ew/2:.0f}px;top:{cy-eh/2:.0f}px;width:{ew:.0f}px;height:{eh:.0f}px;--esf:{esf:.2f}"></div>'
        rel = f'<div class="rel">{a.rel}</div>' if a.rel else ""
        rot = f'<div class="rotulo">{a.rotulo}</div>' if a.rotulo else ""
        cor = f'<div class="corpo">{a.corpo}</div>' if a.corpo else ""
        ass = '<div class="assinatura"><b>@</b>moises<b>persin</b></div>' if a.assinatura else ""
        largura = "width:fit-content;max-width:%dpx" % (860 if a.rel else a.largura)
        return f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><link rel="stylesheet" href="file://{RAIZ}/modelos/base.css"></head><body>
<div class="peca {a.formato} escuro{' com-rel' if a.rel else ''}{' tudo-bold' if a.estilo == 'bold' else ''}"><div class="foto" style="background-image:url(file://{foto})"></div>{camada}
<div class="{cls}" style="{largura}">{rot}{rel}<div class="titulo">{a.titulo}</div>{cor}{ass}</div></div></body></html>'''
    tmp = base + "_medida.html"; open(tmp, "w").write(html(os.path.abspath(a.foto), "esq", "baixo", 0))
    d = json.loads(subprocess.check_output(["node", f"{AQUI}/medir.js", tmp])); bw, bh = int(d["w"]), int(d["h"]); estouro = d.get("estouro", False)
    os.remove(tmp)
    melhor = None
    for lado_txt in (["esq", "dir"] if a.lado == "auto" else [a.lado]):
        x0, y0, x1, y1 = enquadrar(im, a.formato, cab, lado_txt, foco)
        crop = im.crop((x0, y0, x1, y1)).resize((tw, th), Image.LANCZOS)
        arr = np.asarray(crop).astype(np.float32)
        gray = cv2.cvtColor(arr.astype(np.uint8), cv2.COLOR_RGB2GRAY)
        borda = cv2.GaussianBlur(np.hypot(cv2.Sobel(gray, cv2.CV_32F, 1, 0), cv2.Sobel(gray, cv2.CV_32F, 0, 1)), (0, 0), 3)
        Y = lum(arr)
        sx, sy = tw / (x1 - x0), th / (y1 - y0)
        cabsc = [((c[0] - x0) * sx, (c[1] - y0) * sy, (c[2] - x0) * sx, (c[3] - y0) * sy) for c in cabs]
        # corpo = faixa abaixo de cada cabeça, ~2,2x a largura da cabeça, até o fim da imagem
        corpos = []
        for c in cabsc:
            hw = c[2] - c[0]; corpos.append((c[0] - .6 * hw, c[3] - .15 * (c[3] - c[1]), c[2] + .6 * hw, th))
        for (lado, pos), r in candidatos(a.formato, bw, bh).items():
            if lado != lado_txt or (a.pos != "auto" and pos != a.pos): continue
            pad = (r[0] - 24, r[1] - 24, r[2] + 24, r[3] + 24)
            toca = max([inter(pad, c) / max(1, (c[2] - c[0]) * (c[3] - c[1])) for c in cabsc] or [0])
            area = max(1, (r[2] - r[0]) * (r[3] - r[1]))
            corpo = sum(inter(r, c) for c in corpos) / area
            reg = (slice(max(0, r[1]), min(th, r[3])), slice(max(0, r[0]), min(tw, r[2])))
            calma = float(borda[reg].mean()) / 100; p85 = float(np.percentile(Y[reg], 95))
            score = toca * 100 + corpo * 3.2 + calma + p85 * 1.3     # sem preferência de canto: o texto vai onde a foto pede
            if melhor is None or score < melhor[0]:
                melhor = (score, lado, pos, (x0, y0, x1, y1), crop, toca, p85, corpo, r)
    _, lado, pos, janela, crop, toca, p85, corpo, rect = melhor
    # esfumado leve: contraste alvo 4.5:1 do texto claro (L=0.87) sobre o pior caso (p85)
    esf = 0.0
    if p85 > 0.154:
        esf = round(min(0.40, (1 - 0.154 / p85) * 1.15), 2)   # teto: esfumado sempre LEVE
    aviso = []
    if toca > 0.02: aviso.append("texto encosta no rosto: sem canto livre; use outra foto/enquadramento")
    if corpo > 0.25: aviso.append(f"texto cobre {int(corpo*100)}% de corpo/roupa da pessoa; avaliar outra foto ou enquadramento")
    if p85 > 0.154 and 1 - 0.154 / p85 > 0.40: aviso.append("foto clara atrás do texto: o esfumado leve (máx. 40%) não basta; escolher outro canto/foto ou texto grafite")
    if estouro: aviso.append("uma linha do título é mais larga que o bloco: quebre com <br> em linhas curtas")
    if (janela[2] - janela[0]) < tw * 0.9: aviso.append("foto de baixa resolução para este formato (vai ficar mole)")
    fotoc = base + "_foto.jpg"; crop.save(fotoc, quality=93)
    hf = base + ".html"; open(hf, "w").write(html(fotoc, lado, pos, esf, rect))
    subprocess.check_call(["node", f"{AQUI}/renderizar.js", hf, os.path.abspath(a.saida)])
    print(json.dumps({"lado": lado, "posicao": pos, "esfumado": esf, "janela": janela, "rosto_detectado": bool(fs), "avisos": aviso}, ensure_ascii=False))

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--foto", required=True); p.add_argument("--formato", choices=["feed", "story"], default="feed")
    p.add_argument("--titulo", required=True); p.add_argument("--rotulo", default=""); p.add_argument("--corpo", default="")
    p.add_argument("--rel", default=""); p.add_argument("--saida", required=True)
    p.add_argument("--lado", choices=["auto", "esq", "dir"], default="auto"); p.add_argument("--foco", default="")
    p.add_argument("--pos", choices=["auto", "topo", "centro", "baixo"], default="auto", help="altura do bloco; auto = melhor lugar. Variar de lâmina para lâmina")
    p.add_argument("--estilo", choices=["regular-bold", "bold"], default="regular-bold", help="regular-bold: Regular com palavra-chave Bold; bold: tudo Bold (alguns carrosséis)")
    p.add_argument("--largura", type=int, default=700); p.add_argument("--assinatura", action="store_true", help="incluir @moisespersin (SÓ na capa e no fechamento do carrossel)")
    montar(p.parse_args())
