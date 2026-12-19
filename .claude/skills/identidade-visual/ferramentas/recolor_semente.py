#!/usr/bin/env python3
"""Recolor de fundo por SEMENTE (estilo "varinha mágica" com borda colada na imagem).

Escolhe-se um ponto do fundo liso predominante (parede, madeira, cortina). A cor desse ponto define a faixa
de cor (matiz/croma) a recolorir. A seleção é por cor, pixel a pixel (sem blobs/retângulos) e as bordas são
ajustadas à imagem com guided filter (sem halo). Preserva luz e sombra; só muda a cor, para o cinza da paleta.

Uso (Python):  recolor(im, sementes=[(0.7,0.3)], proteger=[(x0,y0,x1,y1)], croma_fundo=0.3)
  sementes: pontos (fração x, fração y) sobre o fundo a recolorir
  proteger: retângulos (frações) onde NADA muda (evitar: cria blocos visíveis); pessoas: caixas (frações) em volta de pessoas -> GrabCut recorta a silhueta e protege; rostos detectados também são protegidos
"""
import numpy as np, cv2
from PIL import Image
from tratamento_cor import guided, _rostos, PALETA, POS


def _smooth(x, a, b):
    t = np.clip((x - a) / (b - a + 1e-6), 0, 1)
    return t * t * (3 - 2 * t)


def recortar_pessoas(im, caixas, escala=900):
    """Segmenta pessoas com GrabCut dentro das caixas (frações). Retorna máscara float 0-1 do tamanho da imagem."""
    W, H = im.size
    f = escala / max(W, H)
    sm = cv2.resize(np.asarray(im), (int(W * f), int(H * f)), interpolation=cv2.INTER_AREA)
    sm = np.ascontiguousarray(sm[..., ::-1])
    total = np.zeros(sm.shape[:2], np.float32)
    for (x0, y0, x1, y1) in caixas:
        mask = np.zeros(sm.shape[:2], np.uint8)
        rect = (int(x0 * sm.shape[1]), int(y0 * sm.shape[0]), int((x1 - x0) * sm.shape[1]), int((y1 - y0) * sm.shape[0]))
        bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
        cv2.grabCut(sm, mask, rect, bg, fg, 12, cv2.GC_INIT_WITH_RECT)
        total = np.maximum(total, ((mask == 1) | (mask == 3)).astype(np.float32))
    total = cv2.erode(total, np.ones((5, 5), np.uint8))      # encolhe um pouco: nada de contorno quente ao redor da pessoa
    return cv2.resize(total, (W, H), interpolation=cv2.INTER_LINEAR)


def _poly(shape, poly):
    H, W = shape
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.array([[int(x * W), int(y * H)] for x, y in poly], np.int32)], 1)
    return m.astype(bool)


def definir_regiao(im, dentro, fora=(), pessoas=(), escala=1400, iters=10, tol_matiz=30, todo_fundo=False):
    """LIMITE da região, colado nas bordas reais da foto (moldura, rodapé, silhueta).

    dentro: polígonos (frações) com CERTEZA dentro da região (ex.: faixas de madeira longe das bordas)
    fora:   polígonos (frações) com CERTEZA fora (ex.: interior do espelho, piso) — desenhar com folga da borda
    pessoas: caixas -> silhueta por GrabCut, sempre fora
    todo_fundo=True: a região é TODO o fundo (qualquer cor), menos as pessoas/áreas 'fora' — para fotos sem uma
    parede lisa única (close-ups com fundo desfocado, ambientes mistos).
    Entre os marcadores, a fronteira é decidida pelo GrabCut (cor + bordas), então ela encosta na borda real
    em vez de seguir a forma desenhada. Retorna máscara 0-1 do tamanho da imagem, borda nítida (sem degradê largo).
    """
    im = im.convert("RGB")
    W, H = im.size
    f = escala / max(W, H)
    sm = cv2.resize(np.asarray(im), (int(W * f), int(H * f)), interpolation=cv2.INTER_AREA)
    h, w = sm.shape[:2]
    lab = cv2.cvtColor(sm.astype(np.float32) / 255, cv2.COLOR_RGB2Lab)
    dentro_m = np.zeros((h, w), bool)
    for p in dentro:
        dentro_m |= _poly((h, w), p)
    # cor de referência = média do que está marcado como dentro
    a0, b0 = lab[..., 1][dentro_m].mean(), lab[..., 2][dentro_m].mean()
    hue = np.degrees(np.arctan2(lab[..., 2], lab[..., 1]))
    dh = np.abs((hue - np.degrees(np.arctan2(b0, a0)) + 180) % 360 - 180)
    parecido = (dh < tol_matiz) & (np.hypot(lab[..., 1], lab[..., 2]) > 0.35 * np.hypot(a0, b0))

    mask = np.where(parecido | todo_fundo, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
    for p in fora:
        mask[_poly((h, w), p)] = cv2.GC_BGD
    if pessoas:
        pm = cv2.resize(recortar_pessoas(im, pessoas), (w, h)) > 0.5
        mask[cv2.erode(pm.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = cv2.GC_BGD
    mask[dentro_m] = cv2.GC_FGD
    bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    bgr = np.ascontiguousarray(sm[..., ::-1])
    cv2.grabCut(bgr, mask, None, bg, fg, iters, cv2.GC_INIT_WITH_MASK)
    reg = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.uint8)
    # só componentes ligados ao "dentro" (descarta ilhas soltas) e fecha furinhos pequenos
    n, lb = cv2.connectedComponents(reg)
    keep = np.unique(lb[dentro_m & (reg > 0)])
    reg = np.isin(lb, keep[keep > 0]).astype(np.uint8)
    inv = 1 - reg
    n, lb, st, _ = cv2.connectedComponentsWithStats(inv)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 0.0008 * h * w:
            reg[lb == i] = 1
    # sobe para a resolução cheia com borda colada à imagem (raio pequeno = sem halo)
    full = np.asarray(im).astype(np.float32) / 255
    gray = cv2.cvtColor(full, cv2.COLOR_RGB2GRAY)
    R = cv2.resize(reg.astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR)
    R = np.clip(guided(gray, R, max(2, int(min(W, H) / 500)), 1e-4), 0, 1)
    return _smooth(R, 0.25, 0.75)


def recolor(im, sementes, proteger=(), pessoas=(), croma_fundo=0.30, tol_matiz=22, raio=0.012, harmonizar=0.0, excluir_elipses=(), excluir_poligonos=(), rampa_croma=(0.55, 0.8), regiao=None, paleta=0.15, todas_cores=False):
    """regiao: máscara de definir_regiao(). Quando dada, ELA é o limite: dentro dela o tratamento é uniforme
    (faixa de cor folgada), fora dela nada muda.
    paleta: peso do mapa para os cinzas da paleta (0.15 sutil; 0.30 = cinzas mais marcantes, padrão atual)
    todas_cores: trata qualquer cor dentro da região (não só a faixa da semente)"""
    if regiao is not None:
        tol_matiz, rampa_croma = max(tol_matiz, 35), (0.15, 0.35)
    im = im.convert("RGB")
    W, H = im.size
    full = np.asarray(im).astype(np.float32) / 255
    lab = cv2.cvtColor(full, cv2.COLOR_RGB2Lab)
    Lf, Af, Bf = lab[..., 0], lab[..., 1], lab[..., 2]
    chroma = np.hypot(Af, Bf)
    hue = np.degrees(np.arctan2(Bf, Af))

    # faixa de cor a partir das sementes
    cs, hs = [], []
    r = max(6, int(min(W, H) * raio))
    for fx, fy in sementes:
        x, y = int(fx * W), int(fy * H)
        p = lab[max(0, y - r):y + r, max(0, x - r):x + r].reshape(-1, 3)
        cs.append(np.hypot(p[:, 1], p[:, 2]).mean())
        hs.append(np.degrees(np.arctan2(p[:, 2].mean(), p[:, 1].mean())))
    c0, h0 = float(np.mean(cs)), float(np.mean(hs))
    dh = np.abs((hue - h0 + 180) % 360 - 180)
    w = _smooth(-dh, -tol_matiz * 1.5, -tol_matiz) * _smooth(chroma, c0 * rampa_croma[0], c0 * rampa_croma[1])   # 1 dentro da faixa, cai suave
    if todas_cores:
        w = np.ones_like(w)

    # proteções: retângulos + rostos
    prot = np.zeros((H, W), np.float32)
    for (x0, y0, x1, y1) in proteger:
        prot[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = 1
    k = max(1, int(round(min(W, H) / 700)))
    sm = np.ascontiguousarray(np.asarray(im)[::k, ::k])
    yy, xx = np.mgrid[0:H, 0:W]
    for (x, y, ww, hh) in ([] if (pessoas or regiao is not None) else _rostos(sm)):   # com limite definido, a elipse só atrapalha   # com silhueta (pessoas) não usa elipse: elipse cria halo
        x, y, ww, hh = x * k, y * k, ww * k, hh * k
        prot[((xx - (x + ww / 2)) / (0.7 * ww)) ** 2 + ((yy - (y + hh * 0.55)) / (0.8 * hh)) ** 2 <= 1] = 1
    if pessoas:
        pm = recortar_pessoas(im, pessoas)
        gray0 = cv2.cvtColor(full, cv2.COLOR_RGB2GRAY)
        pm = np.clip(guided(gray0, pm.astype(np.float32), max(3, int(min(W, H) / 250)), 1e-4), 0, 1)
        prot = np.maximum(prot, pm)
    prot = cv2.GaussianBlur(prot, (0, 0), 1.0)
    w = w * (1 - prot)

    # LIMITE da região: áreas explicitamente excluídas (ex.: interior de espelho, piso). Aplicado ANTES do guided
    # filter para que a borda do limite encoste nas bordas reais da imagem (sem corte no meio de áreas lisas).
    exc = np.zeros((H, W), np.uint8)
    for (cx, cy, rx, ry) in excluir_elipses:
        cv2.ellipse(exc, (int(cx * W), int(cy * H)), (int(rx * W), int(ry * H)), 0, 0, 360, 1, -1)
    for poly in excluir_poligonos:
        cv2.fillPoly(exc, [np.array([[int(x * W), int(y * H)] for x, y in poly], np.int32)], 1)
    w = w * (1 - cv2.GaussianBlur(exc.astype(np.float32), (0, 0), 1.2))

    # borda colada nos objetos
    gray = cv2.cvtColor(full, cv2.COLOR_RGB2GRAY)
    rr = max(3, int(min(W, H) / 200))
    M = np.clip(guided(gray, w.astype(np.float32), rr, 1e-4), 0, 1)
    if regiao is not None:
        M = M * regiao          # o limite manda: nada vaza para fora dele
    M = (M * (1 - prot))[..., None]

    # recolor: mantém luminância; croma reduzido e inclinado ao cinza frio da paleta
    t = np.clip(Lf / 100, 0, 1)
    pt = 0.5 + 0.5 * (1 - t)
    A2 = Af * croma_fundo + (-0.8) * pt * (1 - croma_fundo) * 1.2
    B2 = Bf * croma_fundo + (-3.5) * pt * (1 - croma_fundo) * 1.2
    rec = cv2.cvtColor(np.stack([Lf, A2, B2], -1).astype(np.float32), cv2.COLOR_Lab2RGB)
    lum = (rec * [0.299, 0.587, 0.114]).sum(-1)
    gm = np.stack([np.interp(lum, POS, PALETA[:, c]) for c in range(3)], -1)
    rec = rec * (1 - paleta) + gm * paleta
    out = full * (1 - M) + rec * M
    if harmonizar > 0:
        # transição suave entre a área recolorida e o resto da imagem: tudo fora das pessoas recebe um leve
        # esfriamento (reduz croma e inclina para a paleta) -> sem "corte" entre zonas tratadas e não tratadas
        lab2 = cv2.cvtColor(out.astype(np.float32), cv2.COLOR_RGB2Lab)
        k_ = 1 - harmonizar * 0.5
        a_ = lab2[..., 1] * k_ + (-0.8) * harmonizar * 0.3
        b_ = lab2[..., 2] * k_ + (-3.5) * harmonizar * 0.3
        sua = cv2.cvtColor(np.stack([lab2[..., 0], a_, b_], -1).astype(np.float32), cv2.COLOR_Lab2RGB)
        livre = (1 - prot)[..., None] * (1 - M)
        out = out * (1 - livre * harmonizar) + sua * (livre * harmonizar)
    return Image.fromarray((out.clip(0, 1) * 255).astype("uint8")), Image.fromarray((M[..., 0] * 255).astype("uint8"))


def prever_limite(im, mascara, cor=(255, 60, 90)):
    """Desenha o LIMITE da região escolhida (contorno + leve preenchimento) sobre a foto original, para o usuário aprovar antes de aplicar."""
    a = np.asarray(im.convert("RGB")).copy()
    m = np.asarray(mascara.convert("L")).astype(np.float32) / 255
    a = (a * (1 - 0.30 * m[..., None]) + np.array(cor) * 0.30 * m[..., None]).astype(np.uint8)
    bin_ = (m > 0.5).astype(np.uint8)
    cs, _ = cv2.findContours(bin_, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    cs = [c for c in cs if cv2.contourArea(c) > 0.002 * m.size]
    cv2.drawContours(a, cs, -1, cor, max(2, int(min(m.shape) / 400)))
    return Image.fromarray(a)
